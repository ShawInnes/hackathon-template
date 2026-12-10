# Hackathon Template

A Next.js starter with OIDC sign-in, PostgreSQL and optional background jobs.

- **Next.js 16 + TypeScript** — App Router and Turbopack.
- **Better Auth** — database sessions and public-client OIDC with PKCE.
- **Prisma + PostgreSQL** — application data and generated Zod schemas.
- **Astryx + Interior** — UI components and copyable interaction patterns, with Motion included.
- **Graphile Worker** — a separate process for Postgres-backed jobs.
- **LogTape** — structured application, request and worker logging.
- **Docker, Helm and TeamCity** — local services and deployment configuration.

## Quick start

Use **Node.js 24** and a running Docker engine. Fork or clone the repository, then:

```bash
cp .env.example .env
npm ci
openssl rand -base64 32
```

Paste the generated value into `BETTER_AUTH_SECRET` in `.env`. The other defaults
are ready for local development.

```bash
npm run prisma:generate
npm run dev
```

Open [localhost:3000](http://localhost:3000) and select **Sign in**. The button goes
directly to the mock OIDC login screen. Enter an email address such as
`developer@example.com` as the username/subject; it becomes your email and display name.

`npm run dev` checks or starts PostgreSQL, checks or starts the local mock issuer,
and applies pending Prisma migrations. The worker runs separately.

## Architecture

The web app and worker run on your host during development. Docker Compose runs
PostgreSQL and the mock identity provider.

```mermaid
flowchart LR
    browser[Browser] -->|Pages and server actions|app[Next.js app + Better Auth]
    subgraph compose[Docker Compose]
        oidc[Mock OIDC provider]
        db[(PostgreSQL)]
    end
    browser <-->|OIDC login with PKCE|oidc
    app <-->|Discovery, tokens and profile|oidc
    app -->|Prisma: users, sessions and app data|db
    app -->|Enqueue jobs|db
    worker[Graphile Worker process] -->|Claim and run jobs|db
```

Authentication is always enabled. Local development uses the same OIDC flow as
production, with the mock provider replacing the real identity provider. Sign-out
clears the application session; it does not end the provider's SSO session.

## Configuration

See [.env.example](.env.example) for the complete local configuration.

| Variable | Default / purpose |
| --- | --- |
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/postgres` |
| `BETTER_AUTH_SECRET` | Required; generate a secret of at least 32 characters |
| `BETTER_AUTH_URL` | `http://localhost:3000` |
| `AUTH_OIDC_ID` | `hackathon-template`; public client, no client secret |
| `AUTH_OIDC_ISSUER` | `http://localhost:8080/default` |
| `ENABLE_WORKER` | `false`; set to `true` to expose `/worker` and its menu item |
| `LOG_LEVEL` | Optional; defaults to `debug` in development and `info` in production |

### Local services and ports

| Service | Default port | Start command |
| --- | --- | --- |
| Next.js | 3000 | `npm run dev` |
| PostgreSQL | 5432 | Started by `npm run dev`, or `docker compose up -d` |
| Mock OIDC provider | 8080 | Started by `npm run dev`, or `docker compose up -d` |
| Prisma Studio | 51212 | `npm run prisma:studio` |

If ports are already in use, set `POSTGRES_PORT` and `MOCK_OAUTH2_PORT` in `.env`.
Update `DATABASE_URL` and `AUTH_OIDC_ISSUER` to match. For example, use PostgreSQL
on 5433 and OIDC at `http://localhost:8081/default`.

The mock provider reads [docker/mock-oauth2-server.json](docker/mock-oauth2-server.json).
PostgreSQL data persists in the Compose volume between restarts.

### Real SSO

Replace `AUTH_OIDC_ID` and `AUTH_OIDC_ISSUER` with your provider's values, and set
`BETTER_AUTH_URL` to the application's public URL. Register this redirect URI on
a public OIDC client with PKCE enabled:

```text
<application URL>/api/auth/callback/oidc
```

The provider must supply an email address. Both the browser and Next.js must be
able to reach the issuer URL. For a private certificate authority, add its PEM
certificate to Node's trust store with `NODE_EXTRA_CA_CERTS=/path/to/ca.pem`.
The mock provider is for local development only.

## Developing features

### Pages and actions

Use `getSession()` from [src/lib/session.ts](src/lib/session.ts) for optional
authentication, or `requireSession()` for protected pages and server actions:

```typescript
import { requireSession } from "@/lib/session"

const session = await requireSession()
// Access protected data using session.user.id.
```

Add protected page paths to `PROTECTED_PATHS` in [src/proxy.ts](src/proxy.ts) for
an early redirect. The proxy only checks cookie presence; every protected page
and action must still validate its session. Sign-in controls should call the
shared `signInAction` directly; `/signin` handles authentication prompts and errors.

### Database changes

Edit [prisma/schema.prisma](prisma/schema.prisma), then run:

```bash
npm run prisma:migrate
npm run prisma:generate
npm run prisma:seed
```

Prisma generates the client and Zod schemas under `src/generated/`.
Use `npm run prisma:studio` to browse the database.

### UI

Start with Astryx discovery and component documentation:

```bash
npx astryx build "<idea>"
npx astryx component Button
```

Use Astryx for components, layout and design tokens. For interaction patterns,
adapt [Interior](https://www.interior.dev/docs/) source into
`src/components/interior/`, using `motion/react` when animation is needed.
See [AGENTS.md](AGENTS.md) for the full UI and accessibility conventions.

### Background jobs

1. Define task names and payload types in [src/lib/jobs/tasks.ts](src/lib/jobs/tasks.ts).
2. Add an enqueue helper in [src/lib/jobs/enqueue.ts](src/lib/jobs/enqueue.ts).
3. Register its handler in [worker/index.ts](worker/index.ts).

Start the worker in another terminal:

```bash
npm run worker:dev   # Watch mode
# Or: npm run worker
```

The worker initializes its own `graphile_worker` database schema. Start it before
using Worker Status, then set `ENABLE_WORKER="true"` and restart the web app to
expose `/worker`. The page shows queue counts, a test-job form and recent jobs;
completed jobs are deleted by Graphile Worker.

## Checks and useful commands

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Check TypeScript |
| `npm run lint` | Check application code |
| `npm test` | Run Vitest tests |
| `npm run format:check` | Check formatting |
| `npm run lint:prisma` | Check the Prisma schema |
| `npm run lint:secrets` | Scan Git history for secrets |
| `npm run prisma:deploy` | Apply committed migrations |
| `npm run build` / `npm start` | Build and serve the production app |

## Deployment

The Helm chart deploys the web app and, by default, a CloudNativePG database.
Staging and production use separate releases, namespaces and databases, while
application secrets come from a shared SSM path through External Secrets.

```mermaid
flowchart LR
    push[Push to default branch] --> build[Build and publish amd64 image]
    build -->|Commit SHA|staging[Automatic staging deployment]
    staging -->|Manual TeamCity promotion|production[Production: same image, version tag]
```

TeamCity creates the version from the package major/minor and build counter, tags
the commit, and publishes the image. Production promotion selects a staging build
and deploys its version without rebuilding; pushing a Git tag does not trigger it.
App names are derived from the Git remote's basename, with a leading `t1-` removed.

Before deploying, configure ingress hosts and real OIDC settings in
[deploy/chart/](deploy/chart/), and seed `better-auth-secret` through Granted's
`assume` workflow. Follow [deploy/WORKFLOW.md](deploy/WORKFLOW.md) for the pipeline
prerequisites, secret seeding, deployment commands and validation.

The image also supports `npm run worker`, but the chart currently deploys only
the web process. Add a separate worker deployment if your application needs jobs.

## Upgrading an older Auth.js copy

The Better Auth refactor replaced the Prisma migration baseline. Existing Auth.js
users and sessions are not migrated; existing template databases must be reset or
recreated before deploying the new app. Fresh databases need no extra steps.

For a disposable local database, stop the app, verify `DATABASE_URL` points to the
intended database, then run:

```bash
docker compose up -d
npx prisma migrate reset --force
npm run prisma:generate
npm run dev
```

This deletes all data in the configured database. `AUTH_ENABLED` and the development
session bypass have been removed; use `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL`
in place of `AUTH_SECRET` and `AUTH_URL`.
