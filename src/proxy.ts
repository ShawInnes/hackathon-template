import { getSessionCookie } from "better-auth/cookies"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getLogger } from "@logtape/logtape"

// Add paths that require authentication here.
// Cookie presence check below is optimistic — no signature verification.
// Every protected page MUST also call requireSession() server-side.
// Note: "/" is a public landing page — do not add it here.
const PROTECTED_PATHS = ["/profile", "/worker"]

export function proxy(request: NextRequest) {
  getLogger(["app", "request"]).info("{method} {path}", {
    method: request.method,
    path: request.nextUrl.pathname,
  })

  const isProtected = PROTECTED_PATHS.some(
    (path) => request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(`${path}/`),
  )

  if (!isProtected) return

  // Optimistic check only. Protected pages/actions validate against the database.
  const sessionCookie = getSessionCookie(request)

  if (!sessionCookie) {
    return NextResponse.redirect(new URL("/signin", request.url))
  }
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
