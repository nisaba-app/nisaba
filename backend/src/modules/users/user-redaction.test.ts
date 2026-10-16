// -----------------------------------------------------------------------------
// User Redaction Tests
//
// The policy every user row passes through on its way out of a bulk endpoint.
// -----------------------------------------------------------------------------
import { describe, expect, it } from "vitest";
import { SENSITIVE_FIELDS, stripSensitiveFields } from "./user-redaction";

describe("stripSensitiveFields", () => {
  it("removes every sensitive field", () => {
    const row = {
      id: "u1",
      fullName: "Ada Lovelace",
      email: "ada@example.com",
      emailVerified: true,
      banned: false,
      banReason: null,
      banExpires: null,
    };
    const stripped = stripSensitiveFields(row);

    for (const field of SENSITIVE_FIELDS) {
      expect(stripped).not.toHaveProperty(field);
    }
  });

  it("keeps the fields a profile legitimately exposes", () => {
    const row = {
      id: "u1",
      name: "ada",
      fullName: "Ada Lovelace",
      role: "user",
      image: "https://example.com/a.png",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    expect(stripSensitiveFields(row)).toEqual(row);
  });

  it("does not mutate the input row", () => {
    const row = { id: "u1", email: "ada@example.com" };
    stripSensitiveFields(row);
    expect(row.email).toBe("ada@example.com");
  });

  it("handles a row that is entirely sensitive", () => {
    expect(
      stripSensitiveFields({
        email: "a@b.c",
        emailVerified: false,
        banned: true,
        banReason: "spam",
        banExpires: null,
      }),
    ).toEqual({});
  });

  it("returns an empty object unchanged", () => {
    expect(stripSensitiveFields({})).toEqual({});
  });

  it("preserves null-valued non-sensitive fields", () => {
    const row = { id: "u1", image: null, banReason: null };
    const stripped = stripSensitiveFields(row);
    expect(stripped).toHaveProperty("image", null);
    expect(stripped).not.toHaveProperty("banReason");
  });

  it("keeps falsy values that are not sensitive", () => {
    const row = { id: "u1", banned: false, image: "", role: "" };
    const stripped = stripSensitiveFields(row);
    expect(stripped).toHaveProperty("image", "");
    expect(stripped).toHaveProperty("role", "");
    expect(stripped).not.toHaveProperty("banned");
  });
});
