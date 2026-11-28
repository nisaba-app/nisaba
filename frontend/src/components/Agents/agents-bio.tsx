import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { BiographyDescription } from "./biography-description";

const biographyProseClassName =
  "w-full min-w-0 text-balance first-letter:float-left first-letter:mr-1 first-letter:font-serif first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.75]";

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

function externalLinkLabel(url: URL) {
  return url.hostname.replace(/^www\./i, "");
}

function externalLinkFavicon(url: URL) {
  return `https://www.google.com/s2/favicons?sz=32&domain=${encodeURIComponent(externalLinkLabel(url))}`;
}

/** The biography stored on the agent, with no runtime Wikipedia lookups. */
export function AgentBiography({ bio }: { bio?: string | null }) {
  const prose = bio?.trim();

  return (
    <BiographyDescription>
      {prose ? (
        <p className={biographyProseClassName}>{prose}</p>
      ) : (
        <p className="text-muted-foreground">Bio unavailable.</p>
      )}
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
