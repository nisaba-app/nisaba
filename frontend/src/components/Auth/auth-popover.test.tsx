// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import AuthPopover from "./auth-popover";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    signIn: {
      email: vi.fn(),
      social: vi.fn(),
    },
    signUp: { email: vi.fn() },
  },
}));

afterEach(cleanup);

describe("AuthPopover", () => {
  it("opens an anchored dialog from the trigger with a Close button and mode switch", async () => {
    const user = userEvent.setup();
    render(
      <AuthPopover
        onSubmitSuccessful={vi.fn()}
        trigger={<button type="button">Log in</button>}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Log in" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    // Base UI names the popup from PopoverTitle/Description.
    const popup = await screen.findByRole("dialog", {
      name: /Sign in to/,
    });
    expect(popup).toBeInTheDocument();
    // Close inside the popup enables Base UI's modal="trap-focus" trapping.
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Create account" }),
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Email")).toBeInTheDocument();
  });
});
