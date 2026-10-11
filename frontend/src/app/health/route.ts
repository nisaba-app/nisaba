// Static liveness route used by the container healthcheck.
//
// HEAD is exported because `wget --spider` (used by the healthcheck) issues a
// HEAD request; without this Next falls back to running GET.
export function HEAD(): Response {
  return new Response(null, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}

export function GET(): Response {
  return Response.json(
    { success: true, data: { message: "Service is healthy!" } },
    { headers: { "Cache-Control": "no-store" } },
  );
}
