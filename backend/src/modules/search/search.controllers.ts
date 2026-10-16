// -----------------------------------------------------------------------------
// Search Controller
//
// Validates the query, dispatches to the service and shapes the envelope.
// Public: no session middleware is mounted, so the route is reachable
// anonymously. Bulk user rows are redacted in the service regardless.
// -----------------------------------------------------------------------------
import type { ApiMetaResponse } from "@ft/shared";
import type { Request, Response } from "express";
import { executeSearch, normalizeSearchParams } from "./search.service";
import { SearchQueryParamsSchema } from "./search.validation-schema";

export const SEARCH_DEPRECATION_WINDOW_DAYS = 30;

/**
 * Params the old per-entity endpoints understood. Links built before
 * `/api/search` existed still carry these, so they are honoured and then
 * flagged. The window closes once this stops logging traffic.
 */
function applyDeprecationHeaders(res: Response, legacyUsed: string[]): void {
  if (legacyUsed.length === 0) return;

  const params = [...new Set(legacyUsed)].sort().join(", ");
  console.log(`[search] deprecated params used: ${params}`);

  res.setHeader("Deprecation", "true");
  res.setHeader("Link", '</api/search>; rel="successor-version"');
  res.setHeader(
    "Warning",
    `299 - "deprecated params: ${params}; use the /api/search vocabulary"`,
  );
}

async function getSearch(req: Request, res: Response) {
  const parsed = SearchQueryParamsSchema.safeParse(req.query);
  if (!parsed.success) {
    return res.sendError({ code: "INVALID_QUERY_PARAMS" });
  }

  const { request, legacyUsed } = normalizeSearchParams(parsed.data);
  applyDeprecationHeaders(res, legacyUsed);

  const envelope = await executeSearch(request);
  return res.sendSuccess({
    data: envelope.data,
    // `sendSuccess` is typed for the single-entity meta; this envelope's meta
    // is a map of one meta per bucket, all of them `ApiMetaResponse` values.
    meta: envelope.meta as unknown as ApiMetaResponse,
  });
}

export default { getSearch };
