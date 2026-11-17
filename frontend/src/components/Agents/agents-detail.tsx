import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDateUTC } from "@/lib/utils";
import type { Agent } from "@/types";
import AuthorImage from "./author-image";
import {
  AgentBiography,
  AgentLifeDate,
  ExternalLinks,
  parseExternalUrls,
} from "./agents-bio";

// The agent page's main card.

export function AgentDetail({ agent }: { agent: Agent }) {
  const aliases = (agent.aliases ?? []).filter(Boolean);
  const externalUrls = parseExternalUrls(agent.externalUrls);

  return (
    <Card className="flex flex-col gap-0 overflow-hidden rounded-sm border border-border bg-card p-0 shadow-none ring-0 sm:flex-row">
      {/* Portrait rail */}
      <div className="flex w-full min-w-40 max-w-56 flex-col items-center gap-3 self-center p-4 sm:self-start">
        <div className="aspect-square w-full overflow-hidden rounded-full border border-border/60 bg-muted">
          <AuthorImage image={agent.image} name={agent.name} />
        </div>
      </div>

      {/* Details */}
      <div className="min-w-0 flex-1 sm:border-l">
        <header className="flex flex-col gap-3 border-b px-4 py-5">
          <p className="font-sans text-xs text-foreground/80">
            Last edited: {formatDateUTC(agent.updatedAt)}
          </p>
          <h1 className="w-full min-w-0 font-eb-garamond text-5xl leading-14 font-medium tracking-normal wrap-break-words text-foreground">
            {agent.name}
          </h1>
          {aliases.length > 0 && (
            <div className="flex flex-col gap-2 pt-1">
              <p className="text-sm text-muted-foreground">Also known as</p>
              <ul className="flex flex-wrap items-center gap-1.5">
                {aliases.map((alias, index) => (
                  <li key={`${alias}-${index}`}>
                    <Badge
                      variant="secondary"
                      className="h-6 bg-muted text-foreground"
                    >
                      {alias}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </header>

        <section className="border-b px-4 py-5">
          <AgentBiography externalUrls={agent.externalUrls} bio={agent.bio} />
        </section>

        {externalUrls.length > 0 && (
          <section className="border-b px-4 py-5">
            <ExternalLinks urls={externalUrls} />
          </section>
        )}

        {/* Metadata — the same muted strip as the book detail footer */}
        <div className="flex flex-col sm:flex-row">
          <AgentLifeDate
            label="Birth date"
            value={agent.birthDate ?? "Unknown"}
          />
          <AgentLifeDate
            label="Death date"
            value={agent.deathDate ?? "Unknown"}
            className="border-t sm:border-l sm:border-t-0"
          />
          <AgentLifeDate
            label="Number of books"
            value={agent.booksCover.length}
            className="border-t sm:border-l sm:border-t-0"
          />
        </div>
      </div>
    </Card>
  );
}
