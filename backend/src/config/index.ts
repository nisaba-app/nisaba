// -----------------------------------------------------------------------------
// Backend Config Facade
//
// Re-exports the shared config surface plus the backend-only pieces, so that
// `import { ... } from "@/config"` keeps resolving inside the backend.
// -----------------------------------------------------------------------------

export * from "@ft/shared/config";
export * from "./cors-options";
