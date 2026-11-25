import { ExternalLink } from "lucide-react";
import { Suspense, type ReactNode } from "react";
import type { WikipediaSummary } from "@/types";
import { cn } from "@/lib/utils";
import { BiographyDescription } from "./biography-description";

const biographyProseClassName =
  "w-full min-w-0 text-balance first-letter:float-left first-letter:mr-1 first-letter:font-serif first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.75]";

const WIKIPEDIA_FETCH_TIMEOUT_MS = 2_000;

function parseExternalUrl(value: string) {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

export function parseExternalUrls(externalUrls: string[] | null) {
  return (externalUrls ?? []).flatMap((value) => {
    const url = parseExternalUrl(value);
    return url ? [url] : [];
  });
}

function findWikipediaUrl(externalUrls: string[] | null) {
  return parseExternalUrls(externalUrls).find(
    (url) =>
      /^([a-z-]+\.)?wikipedia\.org$/i.test(url.hostname) &&
      url.pathname.startsWith("/wiki/"),
  );
}

function externalLinkLabel(url: URL) {
  return url.hostname.replace(/^www\./i, "");
}

function externalLinkFavicon(url: URL) {
  return `https://www.google.com/s2/favicons?sz=32&domain=${encodeURIComponent(externalLinkLabel(url))}`;
}

async function fetchWikipediaSummary(url: URL) {
  const language = url.hostname.split(".")[0];

  if (!language || language === "www") {
    return null;
  }

  const articleTitle = decodeURIComponent(url.pathname.slice("/wiki/".length));

  const apiUrl = new URL(
    `/api/rest_v1/page/summary/${encodeURIComponent(articleTitle)}`,
    `https://${language}.wikipedia.org`,
  );

  const response = await fetch(apiUrl, {
    headers: { Accept: "application/json" },
    next: { revalidate: 86400 },
    signal: AbortSignal.timeout(WIKIPEDIA_FETCH_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`Wikipedia responded with ${response.status}`);
  }

  return (await response.json()) as WikipediaSummary;
}

function WikipediaLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
    >
      Read on Wikipedia
      <ExternalLink className="size-3.5" aria-hidden />
    </a>
  );
}

async function BiographyText({
  bio,
  wikipediaUrl,
}: {
  bio?: string | null;
  wikipediaUrl: URL | null;
}) {
  const prose = bio?.trim();

  if (prose) {
    return (
      <>
        <p className={biographyProseClassName}>{prose}</p>
        {wikipediaUrl && <WikipediaLink href={wikipediaUrl.href} />}
      </>
    );
  }

  if (!wikipediaUrl) {
    return <p className="text-muted-foreground">Bio unavailable.</p>;
  }

  let summary: WikipediaSummary | null;

  try {
    summary = await fetchWikipediaSummary(wikipediaUrl);
  } catch {
    return (
      <p className="text-muted-foreground">
        Bio could not be loaded.{" "}
        <a
          href={wikipediaUrl.href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-primary underline underline-offset-4"
        >
          Check Wikipedia
        </a>
      </p>
    );
  }

  if (!summary) {
    return (
      <p className="text-muted-foreground">
        Wikipedia article couldn&apos;t be found.
      </p>
    );
  }

  return (
    <>
      <p className={biographyProseClassName}>
        {summary.extract ?? "No summary is available."}
      </p>
      <WikipediaLink
        href={summary.content_urls?.desktop?.page ?? wikipediaUrl.href}
      />
    </>
  );
}

/**
 * The biography block, without a card of its own.
 *
 * `AgentDetail` owns the global container and the section borders, so this
 * renders only the prose. The agent's stored bio wins; Wikipedia fills in when
 * it is missing.
 */
export async function AgentBiography({
  externalUrls,
  bio,
}: {
  externalUrls: string[] | null;
  bio?: string | null;
}) {
  const wikipediaUrl = findWikipediaUrl(externalUrls) ?? null;

  return (
    <BiographyDescription>
      <Suspense fallback={<p>Loading…</p>}>
        <BiographyText bio={bio} wikipediaUrl={wikipediaUrl} />
      </Suspense>
    </BiographyDescription>
  );
}

/** External links list, without padding; the parent section provides it. */
export function ExternalLinks({ urls }: { urls: URL[] }) {
  if (urls.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <h2 className="font-sans text-sm text-muted-foreground">
        External links
      </h2>
      <ul className="flex flex-wrap gap-1.5">
        {urls.map((url) => (
          <li key={url.href} className="min-w-0">
            <a
              href={url.href}
              target="_blank"
              rel="noopener noreferrer"
              title={url.href}
              className="inline-flex h-7 max-w-full items-center gap-1.5 rounded-full border border-border bg-background px-2.5 text-xs leading-normal font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <img
                src={externalLinkFavicon(url)}
                alt=""
                className="size-4 shrink-0"
                aria-hidden
              />
              <span className="truncate">{externalLinkLabel(url)}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One cell of the muted metadata strip, mirroring the book detail footer. */
export function AgentLifeDate({
  label,
  value,
  className,
}: {
  label: string;
  value: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col items-start gap-2 bg-muted/30 p-4",
        className,
      )}
    >
      <p className="font-sans text-sm text-muted-foreground">{label}</p>
      <p className="min-w-0 text-base font-semibold tracking-tight text-foreground">
        {value ?? "Unknown"}
      </p>
    </div>
  );
}
