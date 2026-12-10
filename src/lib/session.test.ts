import { getSession, requireSession } from "./session"

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  headers: vi.fn(),
  redirect: vi.fn((path: string): never => {
    throw new Error(`redirect:${path}`)
  }),
}))

vi.mock("@/lib/auth", () => ({ auth: { api: { getSession: mocks.getSession } } }))
vi.mock("next/headers", () => ({ headers: mocks.headers }))
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }))

beforeEach(() => vi.clearAllMocks())

describe("session validation", () => {
  it("passes request headers to Better Auth for database session validation", async () => {
    const headers = new Headers({ cookie: "better-auth.session_token=example" })
    const session = { user: { id: "user-1" }, session: { id: "session-1" } }
    mocks.headers.mockResolvedValue(headers)
    mocks.getSession.mockResolvedValue(session)

    await expect(getSession()).resolves.toEqual(session)
    expect(mocks.getSession).toHaveBeenCalledWith({ headers })
  })

  it("redirects missing, expired or invalid sessions rejected by Better Auth", async () => {
    mocks.getSession.mockResolvedValue(null)

    await expect(requireSession()).rejects.toThrow("redirect:/signin")
    expect(mocks.redirect).toHaveBeenCalledWith("/signin")
  })

  it("returns a validated session to protected callers", async () => {
    const session = { user: { id: "user-1" }, session: { id: "session-1" } }
    mocks.getSession.mockResolvedValue(session)

    await expect(requireSession()).resolves.toEqual(session)
    expect(mocks.redirect).not.toHaveBeenCalled()
  })
})
