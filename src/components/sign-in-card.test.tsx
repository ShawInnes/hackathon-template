import { render, screen } from "@testing-library/react"
import { SignInCard } from "./sign-in-card"

vi.mock("@/lib/actions/sign-in", () => ({
  signInAction: vi.fn(),
}))

describe("SignInCard", () => {
  it("renders the sign-in heading", () => {
    render(<SignInCard />)
    expect(screen.getByRole("heading")).toBeInTheDocument()
  })

  it("renders the SSO sign-in action", () => {
    render(<SignInCard />)
    expect(screen.getByRole("button", { name: /sign in with sso/i })).toBeInTheDocument()
  })

  it("shows a retry message when SSO returns an error", () => {
    render(<SignInCard hasError />)
    expect(screen.getByRole("alert")).toHaveTextContent(/sign-in failed/i)
    expect(screen.getByRole("button", { name: /sign in with sso/i })).toBeEnabled()
  })
})
