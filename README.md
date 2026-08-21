# User Management

User Management is a web application for account registration, authentication, email verification, and user administration.

The application is delivered as a single Docker service. The ASP.NET Core API serves the built React application and uses PostgreSQL for persistent storage.

## Features

- User registration, login, and email verification
- JWT-based authentication
- User search and sorting
- Block, unblock, delete, and delete-unverified actions
- User activity and last-seen information
- Responsive interface for desktop and mobile screens
- Asynchronous verification email delivery through Brevo

## Technology Stack

- Backend: ASP.NET Core 10 Minimal API
- Data access: Entity Framework Core 10 and PostgreSQL
- Frontend: React 19, TypeScript, Vite, TanStack Router, Query, and Table
- UI: shadcn/ui and Tailwind CSS
- Deployment: Docker and Render

## Project Structure

```text
src/Api/       ASP.NET Core API, domain models, database, and migrations
src/Client/    React application and UI components
Dockerfile     Multi-stage production build
render.yaml    Render service configuration
```

## Configuration

Configure the following environment variables for the API:

| Variable | Description |
|---|---|
| `ConnectionStrings__Default` | PostgreSQL connection string |
| `Jwt__Secret` | JWT signing secret with at least 32 characters |
| `Jwt__Issuer` | JWT issuer; defaults to `UserManagement` |
| `Jwt__Audience` | JWT audience; defaults to `UserManagement` |
| `Brevo__ApiKey` | Brevo API key |
| `Brevo__SenderEmail` | Verified Brevo sender email address |
| `Brevo__SenderName` | Sender display name |
| `App__BaseUrl` | Public application URL used in verification links |

Application settings are validated at startup. Do not commit secrets to the repository.

## Local Development

### Prerequisites

- .NET SDK 10
- Node.js and npm
- PostgreSQL database
- Brevo account and verified sender address

### API

Set local secrets from `src/Api`:

```bash
cd src/Api
dotnet user-secrets set "ConnectionStrings:Default" "<postgresql-connection-string>"
dotnet user-secrets set "Jwt:Secret" "<random-secret>"
dotnet user-secrets set "Brevo:ApiKey" "<brevo-api-key>"
dotnet user-secrets set "Brevo:SenderEmail" "<verified-sender-email>"
dotnet user-secrets set "App:BaseUrl" "http://localhost:5173"
dotnet run
```

Database migrations are applied automatically when the API starts.

### Client

In a separate terminal:

```bash
cd src/Client
npm install
npm run dev
```

The client runs at `http://localhost:5173` and proxies API requests to the local backend.

## Production Build

Build the client and API together with Docker:

```bash
docker build -t user-management .
docker run --env-file .env -p 8080:8080 user-management
```

The application exposes the health endpoint at `/health`.

## Deployment

The repository includes `render.yaml` for deployment on Render. Configure the required database, JWT, Brevo, and application URL values in the Render environment settings. Render builds the Docker image and serves the application through the configured web service.
