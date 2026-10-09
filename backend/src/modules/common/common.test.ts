// -----------------------------------------------------------------------------
// Common Schema Unit Tests
//
// Module: backend/src/modules/common
// Description: Unit-test suite for shared Zod validation schemas.
// Covers QueryParamsSchema and IdParamSchema parsing and validation.
// -----------------------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { QueryParamsSchema, IdParamSchema } from "./zod-schemas";

describe("QueryParamsSchema", () => {
  it("accepts valid pagination parameters", () => {
    const result = QueryParamsSchema.parse({
      page: 1,
      pageSize: 10,
      by: "id",
      dir: "asc",
    });
    expect(result).toMatchObject({
      page: 1,
      pageSize: 10,
      by: "id",
      dir: "asc",
    });
  });

  it("accepts empty object", () => {
    const result = QueryParamsSchema.parse({});
    expect(result).toEqual({});
  });

  it("rejects page below minimum", () => {
    expect(() => QueryParamsSchema.parse({ page: 0 })).toThrow();
  });

  it("rejects pageSize above maximum", () => {
    expect(() => QueryParamsSchema.parse({ pageSize: 100 })).toThrow();
  });

  it("rejects pageSize below minimum", () => {
    expect(() => QueryParamsSchema.parse({ pageSize: 0 })).toThrow();
  });
});

describe("IdParamSchema", () => {
  it("accepts a valid numeric id", () => {
    const result = IdParamSchema.parse({ id: 42 });
    expect(result).toMatchObject({ id: 42 });
  });

  it("accepts zero", () => {
    const result = IdParamSchema.parse({ id: 0 });
    expect(result).toMatchObject({ id: 0 });
  });

  it("rejects negative id", () => {
    expect(() => IdParamSchema.parse({ id: -1 })).toThrow();
  });

  it("rejects non-numeric id", () => {
    expect(() => IdParamSchema.parse({ id: "abc" })).toThrow();
  });
});
