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
//   LOCAL_ARCHIVE        - path to a local rdf-files.tar.bz2 archive to use instead of downloading from remote. When set, the parser uses the local archive file as a positional argument rather than downloading from a mirror.
//   INCLUDE_LICENSED     - "true" to include non-public-domain ebooks
//   CONTINUE_ON_ERROR    - "true" to continue after a failed chunk
//   USE_WIKI_IMAGES      - "true" to pass --wiki-images to parser
//
// Invoked by: make seed (delegated from `make up seeder`), which removes the
// container and its image once this run finishes.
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

function getEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`❌ Missing critical environment variable: ${key}`);
  }
  return value;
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

interface ParserOptions {
  maxResults: number | null;
  mirror: string;
  localArchive: string | null;
  includeLicensed: boolean;
  useWikiImages: boolean;
}

async function runParser(
  outputDir: string,
  chunkSize: number,
  options: ParserOptions,
): Promise<void> {
  const args: string[] = [];
  // When localArchive is set, use the local tar.bz2 file as positional argument
  // instead of downloading from a remote mirror
  if (options.localArchive) {
    args.push(options.localArchive);
    // Pass output and chunk size for local archive parsing
    args.push("-o");
    args.push(join(outputDir, "chunk.json"));
    args.push("-c");
    args.push(String(chunkSize));
    args.push("--bridge");
    // Optionally pass mirror even with local archive (for link mapping)
    if (options.mirror && options.mirror !== "gutenberg") {
      args.push("--mirror", options.mirror);
    }
  } else {
    // Default behavior: download from mirror
    args.push("--download");
    args.push("-o");
    args.push(join(outputDir, "chunk.json"));
    args.push("-c");
    args.push(String(chunkSize));
    args.push("--bridge");
    args.push("--mirror");
    args.push(options.mirror);
  }
  if (options.maxResults)
    args.push("--max-results", String(options.maxResults));
  if (options.includeLicensed) args.push("--include-licensed");
  if (options.useWikiImages) args.push("--wiki-images");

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

  async function clean(filePath: string) {
    try {
      await rm(filePath);
    } catch {}
    if (!continueOnError) process.exit(1);
  }

  for (const [index, file] of files.entries()) {
    const filePath = join(outputDir, file);
    const content = await readFile(filePath, "utf-8");
    let books: unknown;
    try {
      books = JSON.parse(content);
    } catch (e) {
      console.error(`[seeder] ${file}: invalid JSON`);
      await clean(filePath);
      continue;
    }

    if (!Array.isArray(books)) {
      console.error(`[seeder] ${file}: not a JSON array`);
      await clean(filePath);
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
        await clean(filePath);
        continue;
      }

      const result = (await response.json()) as ImportResponse;

      if (!result.success) {
        console.error(
          `[seeder] ${file}: import failed: ${result.error?.message ?? "unknown"}`,
        );
        await clean(filePath);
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
      await clean(filePath);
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
  const backendUrl = getEnv("BACKEND_CONTAINER_URL");
  const apiKey = readApiKey();
  const chunkSize = getEnvInt("CHUNK_SIZE", 500);
  const maxResults = process.env.MAX_RESULTS
    ? getEnvInt("MAX_RESULTS", 0)
    : null;
  const mirror = getEnv("MIRROR");
  const localArchive = process.env.LOCAL_ARCHIVE || null;
  const includeLicensed = getEnvBool("INCLUDE_LICENSED", false);
  const continueOnError = getEnvBool("CONTINUE_ON_ERROR", false);
  const useWikiImages = getEnvBool("USE_WIKI_IMAGES", false);

  if (!apiKey) {
    console.error("[seeder] SEED_API_KEY_FILE is required");
    process.exit(1);
  }

  const tmpDir = await mkdtemp(join(tmpdir(), "gutenberg-seed-"));
  console.log(`[seeder] working directory: ${tmpDir}`);
  console.log(`[seeder] chunk size: ${chunkSize}`);

  try {
    await runParser(tmpDir, chunkSize, {
      maxResults,
      mirror,
      localArchive,
      includeLicensed,
      useWikiImages,
    });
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
