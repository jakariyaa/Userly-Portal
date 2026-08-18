# Verification runbook

Run these in order on your machine. Replace `$API` with `https://localhost:7001` locally or `https://<service>.onrender.com` after deploy.

## Phase 1 — Scaffold
```bash
dotnet build UserManagement.sln          # expect: Build succeeded
(cd src/Client && npm ci && npm run build) # expect: dist/ created, tsc clean
docker build -t user-management .         # expect: image builds
```

## Phase 2 — Data layer
```bash
cd src/Api && dotnet run                 # migrations apply on boot; watch for "Applying migration '20260820000000_InitialCreate' and '20260821000000_AddProfileAndActivity'"
```
In `psql` / Neon SQL editor:
```sql
\d users          -- expect: "pk_users" PRIMARY KEY (id) and "ix_users_email" UNIQUE, btree (email); email is citext
\d email_verification_tokens   -- FK ... ON DELETE CASCADE
\d outbox_messages             -- ix_outbox_unprocessed ... WHERE (processed_at IS NULL)
INSERT INTO users (name,email,password_hash,status) VALUES ('a','a@x.com','h',0);
INSERT INTO users (name,email,password_hash,status) VALUES ('b','A@X.COM','h',0);   -- expect ERROR 23505
DELETE FROM users WHERE email = 'a@x.com';
```
Optional CLI regeneration to double-check the hand-written migration matches the model:
```bash
dotnet tool install -g dotnet-ef
cd src/Api && dotnet ef migrations add Check --no-build && cat Data/Migrations/*_Check.cs
# expect Up()/Down() to be empty → model and snapshot agree. Then: dotnet ef migrations remove
```

## Phase 3 — Auth + JWT + middleware
```bash
curl -sk -X POST $API/api/auth/register -H 'content-type: application/json' -d '{"name":"Alice","email":"alice@example.com","password":"x"}'   # 201 {token,user}
curl -sk -X POST $API/api/auth/register -H 'content-type: application/json' -d '{"name":"A2","email":"ALICE@EXAMPLE.COM","password":"x"}' -i | head -1   # 409
curl -sk -X POST $API/api/auth/register -H 'content-type: application/json' -d '{"name":"","email":"bad","password":""}'   # 400 with errors{name,email,password}
TOKEN=$(curl -sk -X POST $API/api/auth/login -H 'content-type: application/json' -d '{"email":"alice@example.com","password":"x"}' | jq -r .token)
curl -sk $API/api/users/me -H "authorization: Bearer $TOKEN"          # 200
curl -sk $API/api/users/me -i | head -1                                # 401 (no token)
```
Activity throttle: call `/api/users/me` three times within a minute, then `SELECT last_activity_at FROM users;` — it changed once.
Block in SQL (`UPDATE users SET status=2 WHERE email='alice@example.com'`) → `/api/users/me` now 401 `"Your session is no longer valid."`; login → 403 `"Your account is blocked."`. Reset with `status=1`.

## Phase 4 — Users endpoints
```bash
curl -sk $API/api/users -H "authorization: Bearer $TOKEN" | jq '.[].lastLoginAt'        # desc, nulls last
ME=$(curl -sk $API/api/users/me -H "authorization: Bearer $TOKEN" | jq -r .id)
curl -sk -X POST $API/api/users/delete -H "authorization: Bearer $TOKEN" -H 'content-type: application/json' -d "{\"ids\":[\"$ME\"]}"   # {affected:1,selfAffected:true}
curl -sk $API/api/users/me -H "authorization: Bearer $TOKEN" -i | head -1                # 401
curl -sk -X POST $API/api/auth/register -H 'content-type: application/json' -d '{"name":"Alice","email":"alice@example.com","password":"x"}' -i | head -1  # 201 again
```

## Phase 5 — Outbox + Brevo
1. Brevo: create account → Senders & IP → add and verify your sender address → SMTP & API → create an API v3 key. Put `Brevo:ApiKey`, `Brevo:SenderEmail` in user-secrets.
2. Register with a real address → email arrives within ~10 s (`SELECT processed_at, attempts, last_error FROM outbox_messages;`).
3. Click the link → `/verify` shows "Email confirmed"; `SELECT status FROM users` = 1. Click again → "invalid or has expired".
4. Block a user in SQL, then click their (fresh) link → status stays 2, page says "Account blocked".
5. Failure path: set a wrong API key, register → after ~5 s `attempts = 1`, `last_error` contains Brevo's response; processing stops at 5 attempts.

## Phase 6 — Client auth pages (`npm run dev`, http://localhost:5173)
- Empty submit → inline "Email is required"/"Enter a valid email address." etc.
- Register duplicate → form-level error + red toast "An account with this email already exists."
- Successful register → green toast with the address, lands on `/` logged in.
- `/verify?token=<bad>` → failure card with "Go to login"; `/verify?token=<good>` → success card.
- Visiting `/login` while logged in → redirected to `/`. Visiting `/` logged out → `/login`.

## Phase 7 — Client users page
- Header checkbox: no label; click one row → header shows indeterminate; click header → all selected; again → none.
- Rows contain only checkboxes (no buttons). Toolbar always visible; Block/Unblock/Delete disabled at 0 selected; Delete-unverified always enabled; tooltips on all three icons (also when disabled).
- Column headers re-sort client-side; initial order is last login desc.
- Delete → in-page modal "This permanently deletes N user(s)…"; Cancel closes; Delete shows green toast and refreshes.
- Select yourself → Block → immediately on `/login` with "You have blocked your own account." (and logging in gives 403).
- In a second browser, user B is blocked by user A → B's next click lands on `/login` with "Your session has ended. Please log in again."
- DevTools device toolbar at 360 px → table scrolls horizontally inside its border; no page-level overflow.

(The SPA was additionally smoke-tested headlessly against a stub of the API contract: 40/40 checks pass, including indeterminate select-all, modal delete, self-block logout, 401 redirect, verify success/failure, and no CSS transitions.)

## UI rewrite checks
- Login/register: split layout on ≥1024 px, single column below; label-in-border inputs; eye toggles password; "Remember me" puts the token in `localStorage` (survives a new tab) — without it, a new tab asks you to sign in again.
- Header: logo, "Users" nav, your name/email, logout icon (tooltip "Log out").
- Table: Name + subtitle ("N/A" when no title/company), Email, Status, Last seen ("5 minutes ago", hover → exact date). Make a few requests as a user and reload: today's sparkline bar grows (`SELECT * FROM user_activity_days;`). The page refetches every 30 s.
- Blocked rows: grey text, struck-through name, muted sparkline. Filter box narrows by name/email.

## Phase 8 — Deploy
1. Push to GitHub. Render → New → Web Service → connect repo → Runtime: Docker (root `Dockerfile` is auto-detected; or use `render.yaml` as a Blueprint).
2. Set env vars from README. `App__BaseUrl` = the Render URL. Neon: copy the **pooled** connection string.
3. Deploy → logs show `Applying migration` and `Outbox processor started`. `GET /health` → `Healthy`.
4. Smoke test on the public URL with two browsers (A blocks B → B bounced to login). Send yourself a real verification email.

## Final acceptance checklist (§9)
- [ ] `ix_users_email` UNIQUE index exists (`\d users`)
- [ ] Primary key `id` exists separately from the unique index
- [ ] Concurrent duplicate registrations: second returns 409 (run the two register curls in parallel with `&`)
- [ ] Table sorted by last login desc on load
- [ ] Header and row checkboxes, no labels, select-all with indeterminate
- [ ] Toolbar: Block (text), Unblock/Delete/Delete-unverified (icons, tooltips), always visible
- [ ] Zero buttons inside data rows
- [ ] Per-request existence/blocked check; blocked or deleted user bounced to login
- [ ] Self-block / self-delete logs out immediately
- [ ] Deleted users physically removed; same email can re-register
- [ ] Any non-empty password accepted; unverified users can log in and act
- [ ] Verification email async via outbox; link flips Unverified → Active only
- [ ] Blocked users cannot log in
- [ ] No browser alerts, no animations, no background images
- [ ] Error/success/status messages via toasts and inline form errors
- [ ] Responsive at mobile and desktop widths
- [ ] `getUniqIdValue` present and used
- [ ] Deployed and reachable on Render
