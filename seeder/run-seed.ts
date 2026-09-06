// -----------------------------------------------------------------------------
// Seeder runner: invokes gutenberg_parser, uploads chunk files to the backend
// bulk-import endpoint after parser completes.
//
// Env vars:
//   BACKEND_URL          - backend base URL (default: http://backend:3001)
//   SEED_API_KEY_FILE    - Docker secret file path for seed API key (required)
//   CHUNK_SIZE           - books per chunk file (default: 500)
//   MAX_RESULTS          - optional limit on total books parsed
//   MIRROR               - predefined mirror key or custom URL (default: gutenberg)
//   INCLUDE_LICENSED     - "true" to include non-public-domain ebooks
//   CONTINUE_ON_ERROR    - "true" to continue after a failed chunk
//
// Invoked by: docker compose --profile seed run --rm seeder
// -----------------------------------------------------------------------------

import { readdir, readFile, rm, mkdtemp } from "node:fs/promises";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

import { spawn } from "node:child_process";

interface ImportResponse {
  success: boolean;
  data: {
    chunkIndex: number | null;
    totalChunks: number | null;
    processed: number;
    failed: { pg_id: number; error: string }[];
  };
  error: { message: string; code: string } | null;
}

function getEnv(name: string, fallback: string): string {
  return process.env[name] ?? fallback;
}

function getEnvBool(name: string, fallback: boolean): boolean {
  const v = process.env[name];
  if (v === undefined) return fallback;
  return v === "true" || v === "1";
}

function getEnvInt(name: string, fallback: number): number {
  const v = process.env[name];
  if (v === undefined) return fallback;
  const n = Number.parseInt(v, 10);
  return Number.isNaN(n) ? fallback : n;
}

async function runParser(
  outputDir: string,
  chunkSize: number,
  maxResults: number | null,
  mirror: string,
  includeLicensed: boolean,
): Promise<void> {
  const args = [
    "--download",
    "-o",
    join(outputDir, "chunk.json"),
    "-c",
    String(chunkSize),
    "--bridge",
    "--mirror",
    mirror,
  ];
  if (maxResults) args.push("--max-results", String(maxResults));
  if (includeLicensed) args.push("--include-licensed");

  console.log(`[seeder] launching gutenberg_parser ${args.join(" ")}`);

  return new Promise((resolve, reject) => {
    const child = spawn("gutenberg_parser", args, { stdio: "inherit" });
    child.on("error", (err) =>
      reject(new Error(`failed to spawn parser: ${err.message}`)),
    );
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`parser exited with code ${code}`));
    });
  });
}

async function uploadChunks(
  outputDir: string,
  baseUrl: string,
  apiKey: string,
  continueOnError: boolean,
): Promise<void> {
  const files = (await readdir(outputDir))
    .filter((f) => /^chunk_\d+\.json$/.test(f))
    .sort((a, b) => {
      const na = Number.parseInt(a.match(/_(\d+)\.json$/)?.[1] ?? "0", 10);
      const nb = Number.parseInt(b.match(/_(\d+)\.json$/)?.[1] ?? "0", 10);
      return na - nb;
    });

  if (files.length === 0) {
    console.error("[seeder] no chunk files produced");
    process.exit(1);
  }

  const totalChunks = files.length;
  let cumulativeProcessed = 0;
  let cumulativeFailed = 0;

  for (const [index, file] of files.entries()) {
    const filePath = join(outputDir, file);
    const content = await readFile(filePath, "utf-8");
    let books: unknown;
    try {
      books = JSON.parse(content);
    } catch (e) {
      console.error(`[seeder] ${file}: invalid JSON`);
      // Clean up invalid chunk file
      try {
        await rm(filePath);
      } catch {}
      if (!continueOnError) process.exit(1);
      continue;
    }

    if (!Array.isArray(books)) {
      console.error(`[seeder] ${file}: not a JSON array`);
      // Clean up invalid chunk file
      try {
        await rm(filePath);
      } catch {}
      if (!continueOnError) process.exit(1);
      continue;
    }

    const url = `${baseUrl}/api/books/import`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-import-key": apiKey,
        },
        body: JSON.stringify({ chunkIndex: index, totalChunks, books }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!response.ok) {
        const text = await response.text();
        console.error(`[seeder] ${file}: HTTP ${response.status} from ${url}`);
        console.error(text.slice(0, 2000));
        // Clean up failed chunk file
        try {
          await rm(filePath);
        } catch {}
        if (!continueOnError) process.exit(1);
        continue;
      }

      const result = (await response.json()) as ImportResponse;

      if (!result.success) {
        console.error(
          `[seeder] ${file}: import failed: ${result.error?.message ?? "unknown"}`,
        );
        // Clean up failed chunk file
        try {
          await rm(filePath);
        } catch {}
        if (!continueOnError) process.exit(1);
        continue;
      }

      cumulativeProcessed += result.data.processed;
      cumulativeFailed += result.data.failed.length;

      console.log(
        `[seeder] ${file}: ${books.length} books → ${result.data.processed} processed, ${result.data.failed.length} failed (cumulative: ${cumulativeProcessed} processed, ${cumulativeFailed} failed)`,
      );

      for (const failedBook of result.data.failed) {
        console.error(`    pg_id ${failedBook.pg_id}: ${failedBook.error}`);
      }

      // Delete chunk file on success
      await rm(filePath);
    } catch (e) {
      clearTimeout(timeout);
      if (e instanceof Error && e.name === "AbortError") {
        console.error(`[seeder] ${file}: upload timeout (60s)`);
      } else {
        console.error(
          `[seeder] ${file}: upload failed: ${e instanceof Error ? e.message : String(e)}`,
        );
      }
      // Clean up chunk file on any error
      try {
        await rm(filePath);
      } catch {}
      if (!continueOnError) process.exit(1);
    }
  }

  console.log(
    `[seeder] Done: ${cumulativeProcessed} processed, ${cumulativeFailed} failed across ${totalChunks} chunks.`,
  );
  if (cumulativeFailed > 0) process.exitCode = 1;
}

function readApiKey(): string {
  const filePath = process.env.SEED_API_KEY_FILE || "/run/secrets/seed_api_key";
  if (existsSync(filePath)) {
    try {
      return readFileSync(filePath, "utf-8").trim();
    } catch {
      return "";
    }
  }
  return "";
}

async function main() {
  const backendUrl = getEnv("BACKEND_URL", "http://backend:3001");
  const apiKey = readApiKey();
  const chunkSize = getEnvInt("CHUNK_SIZE", 500);
  const maxResults = process.env.MAX_RESULTS
    ? getEnvInt("MAX_RESULTS", 0)
    : null;
  const mirror = getEnv("MIRROR", "gutenberg");
  const includeLicensed = getEnvBool("INCLUDE_LICENSED", false);
  const continueOnError = getEnvBool("CONTINUE_ON_ERROR", false);

  if (!apiKey) {
    console.error("[seeder] SEED_API_KEY_FILE is required");
    process.exit(1);
  }

  const tmpDir = await mkdtemp(join(tmpdir(), "gutenberg-seed-"));
  console.log(`[seeder] working directory: ${tmpDir}`);
  console.log(`[seeder] chunk size: ${chunkSize}`);

  try {
    await runParser(tmpDir, chunkSize, maxResults, mirror, includeLicensed);
    await uploadChunks(tmpDir, backendUrl, apiKey, continueOnError);
  } catch (err) {
    console.error(
      "[seeder] fatal:",
      err instanceof Error ? err.message : String(err),
    );
    process.exit(1);
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }
}

try {
  await main();
} catch (err) {
  console.error(
    "[seeder] fatal:",
    err instanceof Error ? err.message : String(err),
  );
  process.exit(1);
}
