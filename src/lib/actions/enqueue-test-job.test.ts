import { enqueueTestJobAction } from "./enqueue-test-job"

const mocks = vi.hoisted(() => ({
  requireSession: vi.fn(),
  enqueue: vi.fn(),
  revalidate: vi.fn(),
}))

vi.mock("@/lib/session", () => ({ requireSession: mocks.requireSession }))
vi.mock("@/lib/jobs/enqueue", () => ({ enqueueLogMessage: mocks.enqueue }))
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidate }))

beforeEach(() => {
  vi.resetAllMocks()
  mocks.requireSession.mockResolvedValue({ user: { id: "user-1" } })
})

function input(message: string) {
  const form = new FormData()
  form.set("message", message)
  return form
}

describe("enqueueTestJobAction", () => {
  it("rejects unauthenticated direct calls before enqueuing or revalidating", async () => {
    mocks.requireSession.mockRejectedValue(new Error("redirect:/signin"))

    await expect(enqueueTestJobAction(input("Test message"))).rejects.toThrow("redirect:/signin")
    expect(mocks.enqueue).not.toHaveBeenCalled()
    expect(mocks.revalidate).not.toHaveBeenCalled()
  })

  it("enqueues a validated message for an authenticated caller", async () => {
    await enqueueTestJobAction(input("Test message"))

    expect(mocks.requireSession).toHaveBeenCalledOnce()
    expect(mocks.enqueue).toHaveBeenCalledWith({ message: "Test message" })
    expect(mocks.revalidate).toHaveBeenCalledWith("/worker")
  })

  it("does not enqueue invalid input even when authenticated", async () => {
    await enqueueTestJobAction(input(""))

    expect(mocks.requireSession).toHaveBeenCalledOnce()
    expect(mocks.enqueue).not.toHaveBeenCalled()
    expect(mocks.revalidate).not.toHaveBeenCalled()
  })
})
