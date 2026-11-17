// -----------------------------------------------------------------------------
// Environment & secret access
//
// Single home for reading configuration from the environment. Secrets prefer
// the `<NAME>_FILE` convention (Docker/Kubernetes secrets) over a plain env
// variable; non-secret settings use the plain helpers below.
// -----------------------------------------------------------------------------

const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";
const BUILD_PHASE_FALLBACK = "placeholder-secret-at-least-32-chars";

function readSecretFile(filePath: string): string {
  // Avoid a static node:fs import so browser bundles can import getEnv/optionalEnv.
  // getSecret is server-only.
  const g = globalThis as unknown as {
    process?: { getBuiltinModule?: (m: string) => any };
  };
  const fsBuiltin = g.process?.getBuiltinModule?.("node:fs");
  if (fsBuiltin) return fsBuiltin.readFileSync(filePath, "utf8").trim();

  try {
    const req = new Function(
      "return typeof require !== 'undefined' ? require : undefined",
    )() as ((m: string) => any) | undefined;
    if (req) return req("node:fs").readFileSync(filePath, "utf8").trim();
  } catch {
    // fall through
  }

  throw new Error(
    "getSecret is only available in a Node.js server environment",
  );
}

// Required environment variable, throws if missing.
export function getEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`❌ Missing critical environment variable: ${key}`);
  }
  return value;
}

// Optional, non-secret environment variable with fallback.
export function optionalEnv(key: string, fallback: string): string {
  return process.env[key] || fallback;
}

// Optional comma-separated environment variable as a trimmed, non-empty list.
export function getEnvList(key: string): string[] {
  const value = process.env[key];
  if (!value) return [];
  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

// Every origin allowed to call the API/auth endpoints comes from the environment.
// APP_URL and BETTER_AUTH_URL are always included; APP_ALLOWED_ORIGINS can add
// extra hosts without a code change or rebuild.
export function getAllowedOrigins(): string[] {
  return [
    ...new Set(
      [
        getEnv("APP_URL"),
        optionalEnv("BETTER_AUTH_URL", ""),
        ...getEnvList("APP_ALLOWED_ORIGINS"),
      ].filter(Boolean),
    ),
  ];
}

// Required secret, read from a file. Throws if the file is missing or empty.
export function getSecret(
  envVariable: string,
  fallback = BUILD_PHASE_FALLBACK,
): string {
  if (isBuildPhase) return fallback;

  const filePath = getEnv(`${envVariable}_FILE`);
  if (!filePath) {
    throw new Error(`Missing ${envVariable}_FILE.`);
  }

  const value = readSecretFile(filePath);
  if (!value) {
    throw new Error(`Empty ${envVariable}_FILE.`);
  }

  return value;
}
