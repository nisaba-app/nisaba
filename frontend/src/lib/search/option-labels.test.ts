import { describe, expect, it } from "vitest";
import type { FilterOption } from "./filter-options";
import { resolveOptionLabels } from "./option-labels";

const labels: FilterOption[] = [
  { value: "22", label: "History" },
  { value: "843", label: "Chess", parentLabel: "Games" },
];

describe("resolveOptionLabels", () => {
  it("resolves known IDs to labels in order, keeping unknown values raw", () => {
    expect(resolveOptionLabels(["843", "22", "legacy-name"], labels)).toEqual([
      "Chess (Games)",
      "History",
      "legacy-name",
    ]);
  });
});
