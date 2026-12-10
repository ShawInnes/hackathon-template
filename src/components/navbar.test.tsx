import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { signInAction } from "@/lib/actions/sign-in"
import { Navbar } from "./navbar"

vi.mock("@/lib/auth", () => ({
  auth: vi.fn(),
}))

vi.mock("@/lib/actions/sign-in", () => ({
  signInAction: vi.fn(),
}))

vi.mock("@/lib/actions/sign-out", () => ({
  signOutAction: vi.fn(),
}))

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}))

vi.mock("@/components/theme-toggle", () => ({
  ThemeToggle: () => null,
}))

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

describe("Navbar", () => {
  it("starts OIDC directly when an unauthenticated user clicks sign in", async () => {
    render(<Navbar user={null} />)
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }))
    await waitFor(() => expect(signInAction).toHaveBeenCalledOnce())
  })

  it("renders user name when authenticated", () => {
    render(<Navbar user={{ name: "Ada Lovelace", email: "ada@example.com", image: null }} />)
    expect(screen.getByRole("button", { name: /Ada Lovelace/ })).toBeInTheDocument()
  })

  it("does not show sign-in button when authenticated", () => {
    render(<Navbar user={{ name: "Ada Lovelace", email: "ada@example.com", image: null }} />)
    expect(screen.queryByText(/sign in/i)).not.toBeInTheDocument()
  })

  it("shows the Profile menu item when authenticated, regardless of auth mode", () => {
    render(<Navbar user={{ name: "Ada Lovelace", email: "ada@example.com", image: null }} />)
    expect(screen.getByText("Profile")).toBeInTheDocument()
  })

  it("hides the Worker Status menu item when workerEnabled is not set", () => {
    render(<Navbar user={{ name: "Ada Lovelace", email: "ada@example.com", image: null }} />)
    expect(screen.queryByText("Worker Status")).not.toBeInTheDocument()
  })

  it("shows the Worker Status menu item when workerEnabled is true", () => {
    render(
      <Navbar
        user={{ name: "Ada Lovelace", email: "ada@example.com", image: null }}
        workerEnabled
      />,
    )
    expect(screen.getByText("Worker Status")).toBeInTheDocument()
  })
})
