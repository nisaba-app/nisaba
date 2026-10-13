import { fetchAgent } from "@/lib/fetch";

import { Suspense } from "react";            //El Suspense mantiene el texto de carga gestionado por React.

import AuthorImage, { ImagePlaceholder } from "@/components/Agents/AuthorImage";

export default async function AgentPage({
  params,
}: {
  params: Promise<{ agentId: string }>;
}) {
  const { agentId } = await params;

  const { data, error } = await fetchAgent(agentId);

  if (error) return <p>{error.message}</p>;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-center">
        <h1> {data.name} </h1>
      </div>
      <div className="flex gap-8">
        {data.name && (
          <Suspense
            fallback={<ImagePlaceholder text="Searching agent's image..." />}>
            <AuthorImage name={data.name} />
          </Suspense>
        )}
      </div>
    </div>
  );
}
