// -----------------------------------------------------------------------------
// User Redaction
//
// Removes fields that must never leave the server in bulk. Applied to every
// user row returned by a search or list endpoint, for every caller.
//
// There is deliberately no admin exemption: `getUsers` once branched on
// `req.session.user.role`, but no route mounted session middleware, so the
// branch could never run. Keeping it would imply an exception that does not
// exist. Admins who need the full record read it from the auth store.
// -----------------------------------------------------------------------------

export const SENSITIVE_FIELDS = [
  "email",
  "emailVerified",
  "banned",
  "banReason",
  "banExpires",
] as const;

const SENSITIVE_FIELD_SET: ReadonlySet<string> = new Set(SENSITIVE_FIELDS);

export function stripSensitiveFields(
  item: Record<string, unknown>,
): Record<string, unknown> {
  const stripped: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(item)) {
    if (!SENSITIVE_FIELD_SET.has(key)) {
      stripped[key] = value;
    }
  }
  return stripped;
}
