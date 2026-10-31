// -----------------------------------------------------------------------------
// Shared Package Entry Point
//
// The barrel consumed as `@ft/shared`. It deliberately re-exports only the
// three surfaces both applications need.
//
// IMPORTANT: consumers must use `import type` for anything coming from
// `./schema`. Those imports are erased at build time; a value import would
// pull `drizzle-orm` into the frontend's browser bundle.
// -----------------------------------------------------------------------------

export * from "./config/access-control.ts";
export * from "./config/index.ts";
export * from "./database-schemas/index.ts";
export * from "./types/index.ts";
export * from "./validation-schemas/index.ts";
//export type * from "./database/schema/index.ts"; ?????????????????
