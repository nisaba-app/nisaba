import * as React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import "@testing-library/jest-dom";
import { Combobox } from "./combobox";

describe("Combobox native dropdown", () => {
  it("renders dropdown natively inside container with overflow visible", () => {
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

    const input = screen.getByPlaceholderText("Select...");
    fireEvent.click(input);

    const appleButton = screen.getByText("Apple");
    expect(appleButton).toBeInTheDocument();

    const overflowParent = screen.getByTestId("overflow-parent");
    const dropdownContainer = appleButton.closest("div");
    expect(dropdownContainer).toBeInTheDocument();

    // Native dropdown is a descendant of the overflow-hidden parent
    expect(overflowParent.contains(dropdownContainer)).toBe(true);
  });

  it("click on option selects it", () => {
    const onValueChange = vi.fn();
    render(
      <Combobox
        options={["Apple", "Banana", "Cherry"]}
        value={[]}
        onValueChange={onValueChange}
        placeholder="Select..."
      />,
    );

    const input = screen.getByPlaceholderText("Select...");
    fireEvent.click(input);

    const appleButton = screen.getByText("Apple");
    fireEvent.click(appleButton);

    expect(onValueChange).toHaveBeenCalledWith(["Apple"]);
  });

  it("keyboard ArrowDown highlights and Enter selects", () => {
    const onValueChange = vi.fn();
    render(
      <Combobox
        options={["Apple", "Banana", "Cherry"]}
        value={[]}
        onValueChange={onValueChange}
        placeholder="Select..."
      />,
    );

    const input = screen.getByPlaceholderText("Select...");
    fireEvent.click(input);

    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onValueChange).toHaveBeenCalledWith(["Banana"]);
  });

  it("keyboard ArrowUp navigates and Escape closes", () => {
    const onValueChange = vi.fn();
    render(
      <Combobox
        options={["Apple", "Banana", "Cherry"]}
        value={[]}
        onValueChange={onValueChange}
        placeholder="Select..."
      />,
    );

    const input = screen.getByPlaceholderText("Select...");
    fireEvent.click(input);

    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowUp" });
    fireEvent.keyDown(input, { key: "Escape" });

    expect(screen.queryByText("Apple")).not.toBeInTheDocument();
  });
});
