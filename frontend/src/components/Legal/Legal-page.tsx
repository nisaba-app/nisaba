import { ReactNode } from "react";
import { H1 } from "@/components/Headings/headings";

export type LegalSectionData = {
  id: string;
  title: string;
  paragraphs?: ReactNode[];
  list?: string[];
};

type LegalPageProps = {
  title: string;
  intro?: string;
  lastUpdated?: string;
  sections: LegalSectionData[];
  children?: ReactNode;
};

export default function LegalPage({
  title,
  intro,
  lastUpdated,
  sections,
  children,
}: LegalPageProps) {
  return (
    <article className="mx-auto max-w-3xl pb-10">
      <header className="mb-8 border-b border-border pb-6">
        <p className="mb-1 text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Community policies
        </p>
        <H1 variant="serif" size="4xl" className="mb-2 text-balance">
          {title}
        </H1>
        {intro && (
          <p className="text-base leading-7 text-muted-foreground">{intro}</p>
        )}
        {lastUpdated && (
          <p className="mt-3 text-xs text-muted-foreground">
            Last updated: {lastUpdated}
          </p>
        )}
      </header>

      <div className="flex flex-col gap-4">
        {sections.map(({ id, title, paragraphs, list }) => (
          <section
            key={id}
            aria-labelledby={id}
            className="overflow-hidden rounded-md border border-border bg-card"
          >
            <header className="border-b border-border bg-muted/30 px-4 py-4 sm:px-6">
              <h2
                id={id}
                className="m-0 font-eb-garamond text-2xl font-medium leading-snug tracking-normal text-foreground scroll-mt-[calc(var(--header-height)+1rem)]"
              >
                {title}
              </h2>
            </header>
            <div className="px-4 py-5 sm:px-6">
              <div className="space-y-4 text-[0.9375rem] leading-7 text-foreground">
                {paragraphs?.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
                {list && (
                  <ul className="ml-5 list-disc space-y-2 marker:text-muted-foreground">
                    {list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>
        ))}

        {children}
      </div>
    </article>
  );
}
