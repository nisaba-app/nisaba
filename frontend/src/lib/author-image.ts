const DAY = 60 * 60 * 24;

export function toOpenLibraryName(name: string): string {
  const parts = name.split(",").map((p) => p.trim());

  if (parts.length < 2) return parts[0] ?? name.trim;

  const [last, first, ...suffix] = parts;
  return [first, last, ...suffix].join(" ");
}

// normalize("NFD") : descompone los componentes en sus valores UNICODE, por ejemplo la letra de sus acentos y puntuaciones para después quitarlos
// replace(/[\u0300-\u036f]/g, "") : quita los acentos al normalizar.
// replace(/[^a-z0-9]+/g, " ")     : quita la puntuación al normalizar.
function normalize(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export async function getAuthorImage(rawName: string): Promise<string | null> {
  const name = toOpenLibraryName(rawName);
  const target = normalize(name);
  try {
    const params = new URLSearchParams({
      q: name,
      limit: "5",
      fields: "key,name",
    });

    const res = await fetch(
      `https://openlibrary.org/search/authors.json?${params}`,
      { next: { revalidate: DAY } },
    );

    if (!res.ok) return null;

    const data = await res.json();

    const author = data.docs?.find(
      (item: { name: string }) => normalize(item.name) === target,
    );

    const olid = author?.key?.split("/").pop();
    if (!olid) return null;

    const url = `https://covers.openlibrary.org/a/olid/${olid}-M.jpg?default=false`;

    const check = await fetch(url, {
      method: "HEAD",
      next: { revalidate: DAY },
    });

    return check.ok ? url : null;
  } catch {
    return null; // Tenemos que meter Try and Catch para evitar que en caso de que la API se caiga no te tire el servicio
  }
}
