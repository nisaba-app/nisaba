// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import LoginForm from "./form-login";
import { authClient } from "@/lib/auth-client";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    signIn: {
      email: vi.fn(),
      social: vi.fn(),
    },
  },
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  window.history.pushState({}, "", "/");
});

describe("LoginForm provider buttons", () => {
  it("keeps the spinner and stays disabled on success until navigation", async () => {
    vi.mocked(authClient.signIn.social).mockResolvedValue({
      data: { url: "https://api.intra.42.fr/oauth/authorize" },
      error: null,
    } as never);
    window.history.pushState(
      {},
      "",
      "/books/42?tab=reviews&error=account_not_linked#discussion-1",
    );
    const user = userEvent.setup();
    render(<LoginForm onSubmitSuccessful={vi.fn()} />);

    const button = screen.getByRole("button", { name: "Continue with 42" });
    await user.click(button);

    expect(authClient.signIn.social).toHaveBeenCalledWith({
      provider: "42",
      callbackURL: `${window.location.origin}/books/42?tab=reviews#discussion-1`,
    });
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("clears the spinner and shows the error when social sign-in fails", async () => {
    vi.mocked(authClient.signIn.social).mockResolvedValue({
      data: null,
      error: { message: "OAuth failed" },
    } as never);
    const user = userEvent.setup();
    render(<LoginForm onSubmitSuccessful={vi.fn()} />);

    const button = screen.getByRole("button", { name: "Continue with 42" });
    await user.click(button);

    expect(await screen.findByText("OAuth failed")).toBeInTheDocument();
    expect(
      screen.queryByRole("status", { name: "Loading" }),
    ).not.toBeInTheDocument();
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "false");
  });
});
