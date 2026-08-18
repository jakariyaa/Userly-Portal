# User Management

Small production-quality user management app: **ASP.NET Core 10 Minimal API + EF Core 10 / Neon PostgreSQL** on the back end, **React 19 + TanStack (Router/Query/Table) + shadcn/ui** on the front end, deployed as a **single Docker service on Render** (the API serves the built SPA).

## Architecture

```
Browser ──► /            SPA (wwwroot, TanStack Router)
        ──► /api/auth/*  register · login · verify           (anonymous)
        ──► /api/users/* list · block · unblock · delete · delete-unverified · me  (JWT + per-request DB check)
                                  │
                    UserStatusMiddleware: SELECT id,status FROM users → 401 if missing/blocked,
                                          throttled UPDATE last_activity_at (≤ 1/min)
                                  │
                    Register (1 tx): users + email_verification_tokens + outbox_messages
                                  │
                    OutboxProcessor (BackgroundService, 5 s, FOR UPDATE SKIP LOCKED) ──► Brevo HTTP API
```

- `src/Api` — `Features/{Auth,Users,Email}`, `Common/{Auth,Middleware,Errors}`, `Data` (DbContext, configurations, migrations), `Domain`.
- `src/Client` — `features/{auth,users}`, `routes/` (file-based), `lib/{api,auth,queryClient,utils}`, `components/ui` (shadcn).
- `Dockerfile` — multi-stage: `npm run build` → copy `dist` into `wwwroot` → `dotnet publish`.

## Environment variables

| Variable | Purpose |
|---|---|
| `ConnectionStrings__Default` | Neon **pooled** connection string, e.g. `Host=ep-xxx-pooler.region.aws.neon.tech;Database=neondb;Username=...;Password=...;SSL Mode=Require;Trust Server Certificate=true` |
| `Jwt__Secret` | ≥ 32 random characters (`openssl rand -base64 48`) |
| `Jwt__Issuer`, `Jwt__Audience` | Token issuer / audience (defaults `UserManagement`) |
| `Brevo__ApiKey` | Brevo v3 API key |
| `Brevo__SenderEmail`, `Brevo__SenderName` | A sender address verified in Brevo (no custom domain needed) |
| `App__BaseUrl` | Public URL used in verification links (`https://<service>.onrender.com`; `http://localhost:5173` locally) |

All options are validated on startup (`ValidateDataAnnotations().ValidateOnStart()`), so a missing secret fails fast.

## Local run

```bash
# 1. API secrets (never committed)
cd src/Api
dotnet user-secrets set "ConnectionStrings:Default" "<neon pooled connection string>"
dotnet user-secrets set "Jwt:Secret" "$(openssl rand -base64 48)"
dotnet user-secrets set "Brevo:ApiKey" "<brevo api key>"
dotnet user-secrets set "Brevo:SenderEmail" "<verified sender>"
dotnet user-secrets set "App:BaseUrl" "http://localhost:5173"

# 2. API — migrations run automatically on startup
dotnet run            # https://localhost:7001  (see Properties/launchSettings.json)

# 3. Client — proxies /api → https://localhost:7001
cd ../Client
npm install
npm run dev           # http://localhost:5173
```

Optional: `dotnet tool install -g dotnet-ef` if you want to regenerate migrations (see below).

## Unique email index — proof

The `email` column is `citext` and carries a **unique index** created by the migration, so uniqueness is enforced by the database regardless of casing and regardless of which code path writes the row. From `src/Api/Data/Migrations/20260820000000_InitialCreate.cs`:

```csharp
migrationBuilder.AlterDatabase()
    .Annotation("Npgsql:PostgresExtension:citext", ",,");
...
email = table.Column<string>(type: "citext", nullable: false),
...
migrationBuilder.CreateIndex(
    name: "ix_users_email",
    table: "users",
    column: "email",
    unique: true);
```

Verify in the database (`psql` or Neon SQL editor):

```
\d users
    "pk_users" PRIMARY KEY, btree (id)
    "ix_users_email" UNIQUE, btree (email)

INSERT INTO users (name,email,password_hash,status) VALUES ('a','a@x.com','h',0);
INSERT INTO users (name,email,password_hash,status) VALUES ('b','A@X.COM','h',0);
-- ERROR:  duplicate key value violates unique constraint "ix_users_email"  (SQLSTATE 23505)
```

The API catches `PostgresException.SqlState == "23505"` and returns `409 "An account with this email already exists."` — it never pre-checks and never replaces the index.

> The migration and model snapshot were authored by hand to match EF's output. To regenerate with the CLI:
> `cd src/Api && rm -r Data/Migrations && dotnet ef migrations add InitialCreate -o Data/Migrations` — then confirm the `CreateIndex(... "ix_users_email" ... unique: true)` lines are present.

## Requirements → implementation map

| Requirement | Where |
|---|---|
| Unauthenticated access only to `/login`, `/register`, `/verify` | `Client/src/routes/_auth.tsx` (`beforeLoad` redirect), `login.tsx`/`register.tsx` redirect to `/` when a token exists |
| Every API request re-checks existence/blocked → 401 | `Api/Common/Middleware/UserStatusMiddleware.cs`; client side `lib/api.ts` → `handleSessionEnded()` |
| Unverified users can log in and act | No status check on login except `Blocked`; middleware only rejects `Blocked`/missing |
| Blocked users cannot log in | `AuthEndpoints.Login` → 403 |
| Deleted users can re-register | Physical delete (`ExecuteDeleteAsync`), tokens cascade |
| Any non-empty password | `Validators.cs` / `schemas.ts` (`min(1)`) |
| Register inserts immediately as `Unverified`, returns JWT | `AuthEndpoints.Register` → 201 `{ token, user }` |
| Confirmation email async via outbox | `Register` inserts `outbox_messages` in the same transaction; `OutboxProcessor` sends via `BrevoEmailSender` |
| Verify: single-use, expiring, Unverified→Active only | `AuthEndpoints.Verify` (SHA-256 token hash, 24 h, token row deleted on use) |
| Table columns/order, default sort last login desc | `UserEndpoints.GetAll` (server order), `columns.tsx`, `UsersPage.tsx` (`initial sorting`) |
| Header checkbox select-all with indeterminate, unlabeled | `columns.tsx` (`aria-label` only) |
| Toolbar: Block text, Unblock/Delete/Delete-unverified icons with tooltips, always rendered | `UsersToolbar.tsx` |
| No per-row buttons | `columns.tsx` (checkbox only) |
| In-page confirm modal | `UsersToolbar.tsx` (`AlertDialog`) |
| Self block/delete logs out immediately | `useUserMutations.ts` (`selfAffected` branch in `onSuccess`) |
| Toast for every operation | `useUserMutations.ts`, `LoginPage/RegisterPage`, `lib/api.ts` |
| Alignment: text left, dates right, status & checkbox centered | `columns.tsx` `meta.align` + `UsersTable.tsx` |
| Works at any width (horizontal scroll) | `UsersTable.tsx` (`overflow-x-auto`) |
| ProblemDetails errors | `Program.cs` (`AddProblemDetails`), `Common/Errors` |
| `getUniqIdValue()` | `Client/src/lib/utils.ts` (used for checkbox ids and toast ids) |
| App header with nav + logout, current user | `Client/src/components/app/AppShell.tsx` (`GET /users/me`) |
| Activity sparklines with real data | `user_activity_days` table (one row per user per UTC day); `ActivityRecorder` bumps it from the status middleware (throttled) and on login; `GET /users` returns `activity[8]`; `components/app/Sparkline.tsx` |
| "Last seen" relative time with exact-date tooltip | `columns.tsx` (`date-fns`), sorted by last activity (fallback last login) |
| Name subtitle (title, company) | optional `title`/`company` columns + optional register fields |
| Filter box | TanStack global filter over name/email (client-side) |
| Remember me | token in `localStorage` instead of `sessionStorage` (`lib/auth.ts`) |
| Deployed on Render | `Dockerfile`, `render.yaml`, health check `/health` |

## Verification runbook

See [`VERIFICATION.md`](VERIFICATION.md) for the per-phase checks (curl, psql, browser) and the final acceptance checklist.

## UI

Blue theme, split-panel auth pages (the geometric panel is generated SVG — no image assets), app header with the logo, "Users" nav, current user and logout. The users table follows the reference: toolbar (Block · Unblock · Delete · Delete unverified · Filter), Name with subtitle, Email, Status, Last seen with an 8-day activity sparkline. Blocked rows are greyed with the name struck through. "Forgot password" was not implemented (no reset flow in the spec) so no dead link is shown.

## Known trade-offs

- **JWT + DB check per request** is not stateless, but the spec mandates the check. JWT keeps the SPA simple (no cookies/CSRF) and revocation is effectively instant because the middleware rejects blocked/deleted users on their next call.
- **Startup migrations** (`MigrateAsync` in `Program.cs`) are safe for a single Render instance. For multiple instances, move to a release-phase command.
- **Outbox poll interval 5 s** trades a few seconds of email latency for simplicity; `FOR UPDATE SKIP LOCKED` makes multiple workers safe.
- **`citext`** instead of app-side lowercasing: uniqueness holds no matter who writes the row.
- **Unblock sets `Active`**, even for users who were `Unverified` before being blocked — the spec doesn't define a separate "blocked-but-unverified" state, so the conventional choice was made.
- shadcn components were authored from the canonical `new-york` sources (registry unreachable during scaffolding); `npx shadcn@latest add <name>` regenerates any of them. `@tanstack/react-table` is pinned to v8 (the API the spec and shadcn's data table use; v9 is a different API).
