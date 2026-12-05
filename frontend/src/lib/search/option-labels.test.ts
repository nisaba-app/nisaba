import { describe, expect, it } from "vitest";
import type { FilterOption } from "./filter-options";
import { resolveOptionLabels } from "./option-labels";

const labels: FilterOption[] = [
  { value: "22", label: "History" },
  { value: "843", label: "Chess", parentLabel: "Games" },
];

describe("resolveOptionLabels", () => {
  it("resolves known IDs to labels in order", () => {
    expect(resolveOptionLabels(["843", "22"], labels)).toEqual([
      "Chess (Games)",
      "History",
    ]);
  });

  it("falls back to the raw value when no label is known", () => {
    expect(resolveOptionLabels(["22", "legacy-name"], labels)).toEqual([
      "History",
      "legacy-name",
    ]);
  });

  it("returns values unchanged when no labels are loaded", () => {
    expect(resolveOptionLabels(["History", "War"], [])).toEqual([
      "History",
      "War",
    ]);
  });
});
