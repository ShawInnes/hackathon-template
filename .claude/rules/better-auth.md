---
description: Better Auth conventions for sessions, OIDC and protected actions
globs: ["src/lib/auth.ts", "src/lib/session.ts", "src/lib/actions/**", "src/app/api/auth/**"]
---

# Better Auth

- Authentication is always enabled. Local development uses the Compose mock OIDC issuer; there is no development session bypass.
- Use `getSession()` from `@/lib/session` for optional authentication, and `requireSession()` for protected pages and Server Actions. Proxy cookie checks are optimistic only.
- The Better Auth instance lives in `src/lib/auth.ts`; its session type is inferred. Keep `nextCookies()` last in the plugins list for Server Action cookies.
- OIDC uses a public client with PKCE and token endpoint auth `none`. Keep provider ID `oidc`, callback `/api/auth/callback/oidc`, and scopes `openid email profile`.
- Keep profile mapping and `overrideUserInfo` in the provider configuration. Sign-out clears the application session only.
- Use Prisma migrations for schema changes. Better Auth CLI schema generation does not apply Prisma migrations.
- Keep the mock issuer's config in `docker/mock-oauth2-server.json`, outside Compose interpolation so `${clientId}` and `${subject}` remain literal.
