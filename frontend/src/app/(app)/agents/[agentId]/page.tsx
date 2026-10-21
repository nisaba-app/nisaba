import { fetchAgent } from "@/lib/fetch";

import { Suspense } from "react"; //El Suspense mantiene el texto de carga gestionado por React.

import AuthorImage, {
  ImagePlaceholder,
} from "@/components/Agents/author-image";
import AgentsBooksTable from "@/components/Agents/agents-books";
import AgentBio from "@/components/Agents/agents-bio";
import ErrorMessage from "@/components/Error/error-message";

export default async function AgentPage({
  params,
}: {
  params: Promise<{ agentId: string }>;
}) {
  const { agentId } = await params;

  const { data, error } = await fetchAgent(agentId);

  if (error) return <ErrorMessage message={error.message} />;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col items-center">
        <h1> {data.name} </h1>
      </div>
      <div className="flex gap-8">
        {data.name && (
          <Suspense
            fallback={<ImagePlaceholder text="Searching agent's image..." />}
          >
            <AuthorImage image={data.image} />
          </Suspense>
        )}
        <div className="flex flex-col gap-12">
          <div>
            {"Bio"}: <AgentBio externalUrls={data.externalUrls} />
          </div>
          <ul>
            {"Aliases"}:
            {data.aliases && data.aliases.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
          <div>
            {"Birth date"}: {data.birthDate}
          </div>
          <div>
            {"Death date"}: {data.deathDate}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap 12">
        <AgentsBooksTable agent={data} />
      </div>
    </section>
  );
}
