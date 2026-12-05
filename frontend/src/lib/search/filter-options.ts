import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/fetch";
import type { FacetGroup } from "./request-params";

export interface FilterOption {
  value: string;
  label: string;
  /** Secondary context shown alongside the label (e.g. a topic's parent). */
  parentLabel?: string;
}

export function useFilterOptions(type: FacetGroup, q?: string) {
  const [options, setOptions] = useState<FilterOption[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function fetchOptions() {
      setLoading(true);
      const query = new URLSearchParams();
      if (q) query.set("q", q);
      const res = await apiFetch<FilterOption[]>(`books/filters/${type}`, {
        query,
        options: { signal: controller.signal },
      });
      if (!active || controller.signal.aborted) return;
      setLoading(false);
      if (res.success && Array.isArray(res.data)) {
        setOptions(res.data);
      } else {
        setOptions([]);
      }
    }
    fetchOptions();

    return () => {
      active = false;
      controller.abort();
    };
  }, [type, q]);

  return { options, loading };
}

const NO_LABELS: FilterOption[] = [];

// Resolves labels for selected values absent from loaded options
// (e.g., URL IDs); empty `ids` disables fetching.
export function useFilterOptionLabels(type: FacetGroup, ids: string[]) {
  const [labels, setLabels] = useState<FilterOption[]>([]);
  const [loading, setLoading] = useState(false);
  const idsKey = ids.join(",");

  useEffect(() => {
    if (idsKey === "") return;

    const controller = new AbortController();

    async function fetchLabels() {
      setLoading(true);
      const query = new URLSearchParams();
      idsKey.split(",").forEach((id) => query.append("ids", id));
      const res = await apiFetch<FilterOption[]>(`books/filters/${type}`, {
        query,
        options: { signal: controller.signal },
      });
      if (controller.signal.aborted) return;
      setLabels(res.success && Array.isArray(res.data) ? res.data : []);
      setLoading(false);
    }
    fetchLabels();

    return () => controller.abort();
  }, [type, idsKey]);

  if (idsKey === "") return { labels: NO_LABELS, loading: false };
  return { labels, loading };
}
