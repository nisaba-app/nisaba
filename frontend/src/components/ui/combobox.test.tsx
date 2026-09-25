import * as React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Combobox } from "./combobox";

describe("Combobox overflow clipping", () => {
  it("renders dropdown outside overflow-hidden parent via portal", () => {
    render(
      <div
        data-testid="overflow-parent"
        style={{ overflow: "hidden", position: "relative", height: 60 }}
      >
        <Combobox
          options={["Apple", "Banana", "Cherry"]}
          value={[]}
          onValueChange={() => {}}
          placeholder="Select..."
        />
      </div>,
    );

    // Open the dropdown
    const input = screen.getByPlaceholderText("Select...");
    fireEvent.click(input);

    // The dropdown should be visible (not clipped by parent overflow-hidden)
    // Before fix: dropdown is nested inside overflow-hidden parent and clipped
    // After fix: dropdown is rendered via portal outside the parent
    const appleButton = screen.getByText("Apple");
    expect(appleButton).toBeInTheDocument();

    // Verify dropdown is NOT clipped inside the overflow-hidden parent
    // If it's inside the parent, it would be clipped; we assert it's outside
    const overflowParent = screen.getByTestId("overflow-parent");
    const dropdownContainer = appleButton.closest("div");
    expect(dropdownContainer).toBeInTheDocument();

    // The dropdown container should not be a descendant of the overflow-hidden parent
    // (portal renders it at document body level, escaping overflow-hidden)
    expect(overflowParent.contains(dropdownContainer)).toBe(false);
  });
});
