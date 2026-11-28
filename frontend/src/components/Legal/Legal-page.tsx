import { ReactNode } from "react";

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
    <main>
      <header className="mb-12 flex min-h-[200px] w-full flex-col items-center justify-center gap-4 bg-muted py-10 text-center text-foreground">
        <h1 className="uppercase font-serif text-4xl font-bold">{title}</h1>
        {intro && <p className="font-serif text-lg leading-relaxed">{intro}</p>}
        {lastUpdated && (
          <p className="font-serif text-sm">Last updated: {lastUpdated}</p>
        )}
      </header>

      <div className="flex flex-col gap-10 mb-20">
        {sections.map(({ id, title, paragraphs, list }) => (
          <section key={id} aria-labelledby={id}>
            <h2 id={id} className="font-serif text-2xl font-bold">
              {title}
            </h2>

            {paragraphs?.map((paragraph, i) => (
              <p key={i} className="mt-3 font-serif leading-relaxed">
                {paragraph}
              </p>
            ))}

            {list && (
              <ul className="mt-4 flex list-disc flex-col gap-3 pl-6 font-serif leading-relaxed">
                {list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {children}
      </div>
    </main>
  );
}
