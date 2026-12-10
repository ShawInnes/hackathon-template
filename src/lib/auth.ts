import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { genericOAuth } from "better-auth/plugins"
import { nextCookies } from "better-auth/next-js"
import { prisma } from "@/lib/prisma"
import { env } from "@/lib/env"
import { z } from "zod"

const OidcProfileSchema = z.object({
  email: z.email(),
  name: z.string().nullish(),
  preferred_username: z.string().nullish(),
  picture: z.string().nullish(),
  image: z.string().nullish(),
})

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  session: { expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24 },
  account: { accountLinking: { enabled: false } },
  plugins: [
    genericOAuth({
      config: [
        {
          providerId: "oidc",
          clientId: env.AUTH_OIDC_ID,
          discoveryUrl: `${env.AUTH_OIDC_ISSUER.replace(/\/$/, "")}/.well-known/openid-configuration`,
          tokenEndpointAuth: { method: "none" },
          pkce: true,
          requireIdTokenVerification: true,
          scopes: ["openid", "email", "profile"],
          overrideUserInfo: true,
          disableProviderLogout: true,
          mapProfileToUser(profile) {
            const claims = OidcProfileSchema.parse(profile)
            return {
              name: claims.name ?? claims.preferred_username ?? claims.email,
              image: claims.picture ?? claims.image ?? undefined,
            }
          },
        },
      ],
    }),
    // Must remain last: forwards auth cookies from Server Actions to the browser.
    nextCookies(),
  ],
})

export type Session = typeof auth.$Infer.Session
