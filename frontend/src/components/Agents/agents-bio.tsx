import { AgentBioProps, WikipediaSummary } from "@/types";

export default async function AgentBio({ externalUrls }: AgentBioProps) {
  const urls = externalUrls ?? [];

  const wikipediaUrl = urls
    .map((value) => {
      try {
        return new URL(value);
      } catch {
        return null;
      }
    })
    .find(
      (url) =>
        url !== null &&
        /^([a-z-]+\.)?wikipedia\.org$/i.test(url.hostname) &&
        url.pathname.startsWith("/wiki/"),
    );

  if (!wikipediaUrl) {
    return <p>Bio unavailable.</p>;
  }

  const language = wikipediaUrl.hostname.split(".")[0];

  if (!language || language === "www") {
    return <p>Wikipedia article couldn't be found.</p>;
  }

  const articleTitle = decodeURIComponent(
    wikipediaUrl.pathname.slice("/wiki/".length),
  );

  try {
    const apiUrl = new URL(
      `/api/rest_v1/page/summary/${encodeURIComponent(articleTitle)}`,
      `https://${language}.wikipedia.org`,
    );

    const response = await fetch(apiUrl, {
      headers: { Accept: "application/json" },
      next: { revalidate: 86400 },
    });

    if (!response.ok) {
      return (
        <p>
          Bio could not be loaded.{" "}
          <a href={wikipediaUrl.href}>Check Wikipedia</a>
        </p>
      );
    }

    const bio: WikipediaSummary = await response.json();

    return (
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Biografy: {bio.title}</h2>

        {bio.thumbnail?.source && (
          <img
            src={bio.thumbnail.source}
            alt={bio.title ?? "Agent image"}
            className="float-left mr-4 mb-2 w-32 rounded-md"
          />
        )}

        <p>{bio.extract ?? "No summary is available."}</p>

        <a
          href={bio.content_urls?.desktop?.page ?? wikipediaUrl.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 underline"
        >
          Read the full biography on Wikipedia
        </a>
      </section>
    );
  } catch {
    return <p>The biography could not be loaded..</p>;
  }
}
