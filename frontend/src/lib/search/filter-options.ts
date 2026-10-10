import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/fetch";
import type { FacetGroup } from "./request-params";

export function useFilterOptions(type: FacetGroup, q?: string) {
  const [options, setOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchOptions() {
      setLoading(true);
      const query = new URLSearchParams();
      if (q) query.set("q", q);
      const res = await apiFetch<string[]>(`books/filters/${type}`, {
        query,
      });
      setLoading(false);
      if (res.success && Array.isArray(res.data)) {
        setOptions(res.data);
      } else {
        setOptions([]);
      }
    }
    fetchOptions();
  }, [type, q]);

  return { options, loading };
}
