import type { FilterOption } from "./filter-options";

export function formatOptionLabel(
  option: Pick<FilterOption, "label" | "parentLabel">,
): string {
  return option.parentLabel
    ? `${option.label} (${option.parentLabel})`
    : option.label;
}

/**
 * Resolves facet values to display labels, keeping the raw value when the
 * lookup has no label for it.
 */
export function resolveOptionLabels(
  values: string[],
  labels: FilterOption[],
): string[] {
  if (labels.length === 0) return values;
  const labelByValue = new Map(labels.map((option) => [option.value, option]));
  return values.map((value) => {
    const option = labelByValue.get(value);
    return option ? formatOptionLabel(option) : value;
  });
}
