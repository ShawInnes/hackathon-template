"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"

export async function signInAction() {
  const result = await auth.api.signInSocial({
    headers: await headers(),
    body: { provider: "oidc", callbackURL: "/", errorCallbackURL: "/signin?error=sso" },
  })
  if (!result.url) throw new Error("The identity provider did not return a sign-in URL")
  redirect(result.url)
}
