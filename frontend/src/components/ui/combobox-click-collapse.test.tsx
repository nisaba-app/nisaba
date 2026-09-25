import * as React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import "@testing-library/jest-dom";
import { Combobox } from "./combobox";

describe("Combobox click collapse", () => {
  it("does not collapse dropdown when selecting an option", () => {
    const onValueChange = vi.fn();
    render(
      <Combobox
        options={["Apple", "Banana", "Cherry"]}
        value={[]}
        onValueChange={onValueChange}
        placeholder="Select..."
      />,
    );

    // Open dropdown
    const input = screen.getByPlaceholderText("Select...");
    fireEvent.click(input);

    // Click an option (simulating real mouse interaction)
    const appleButton = screen.getByText("Apple");
    fireEvent.mouseDown(appleButton);
    fireEvent.mouseUp(appleButton);
    fireEvent.click(appleButton);

    // The dropdown should still be open (not collapsed by click-outside)
    // Native dropdown is inside container, so click is not treated as outside
    expect(screen.getByText("Apple")).toBeInTheDocument();
    expect(screen.getByText("Banana")).toBeInTheDocument();

    // The option should be selected
    expect(onValueChange).toHaveBeenCalledWith(["Apple"]);
  });
});
