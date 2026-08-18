# User Management

Small production-quality user management app: ASP.NET Core 10 Minimal API + EF Core 10 / Neon PostgreSQL, React 19 + TanStack + shadcn/ui, deployed as a single Docker service on Render.

> Status: **Phase 1 — scaffold**. Sections marked _TODO_ are filled in as later phases land.

## Architecture (summary)
- `src/Api` — Minimal APIs grouped by feature (`/api/auth`, `/api/users`), JWT bearer auth, per-request user status middleware, transactional outbox + `BackgroundService` for Brevo email. Serves the built SPA from `wwwroot`.
- `src/Client` — Vite + React + TypeScript, Tailwind v4, shadcn/ui, TanStack Router/Query/Table, react-hook-form + zod.
- `Dockerfile` — multi-stage: builds the client, copies `dist` into `wwwroot`, publishes the API.

## Environment variables
| Variable | Purpose |
|---|---|
| `ConnectionStrings__Default` | Neon **pooled** connection string (`SSL Mode=Require;Trust Server Certificate=true`) |
| `Jwt__Secret` | ≥ 32 random bytes |
| `Jwt__Issuer`, `Jwt__Audience` | Token issuer/audience |
| `Brevo__ApiKey`, `Brevo__SenderEmail`, `Brevo__SenderName` | Transactional email |
| `App__BaseUrl` | Public URL, used to build verification links |

## Local run
```bash
# API (https://localhost:7001)
cd src/Api
dotnet user-secrets set "ConnectionStrings:Default" "<neon pooled cs>"
dotnet user-secrets set "Jwt:Secret" "<random 32+ bytes>"
dotnet run

# Client (http://localhost:5173, proxies /api → API)
cd src/Client
npm install
npm run dev
```

## Notes on scaffolding
- shadcn/ui components under `src/Client/src/components/ui` were authored from the canonical `new-york` sources (the registry was unreachable in the scaffolding environment). `npx shadcn@latest add <component>` regenerates any of them.
- `npm run build` runs `vite build` first so the TanStack Router plugin emits `routeTree.gen.ts` before type-checking.

## Unique email index — migration proof
_TODO (Phase 2)_

## Requirements → implementation map
_TODO (Phase 8)_

## Known trade-offs
See master prompt §10. _Expanded in Phase 8._
