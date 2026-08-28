import { db } from "../src/database/db";
import { domains } from "../src/database/schema";

const DOMAIN_NAMES = [
  "General Works",
  "Philosophy & Religion",
  "History",
  "Geography & Anthropology",
  "Social sciences",
  "Political science",
  "Law & Jurisprudence",
  "Education",
  "Music",
  "Fine Arts",
  "Language & Literature",
  "Science",
  "Medicine",
  "Agriculture",
  "Technology",
  "Military science",
  "Naval science",
  "Bibliography & Library Science",
];

export async function main() {
  const inserted = await db
    .insert(domains)
    .values(DOMAIN_NAMES.map((name) => ({ name })))
    .onConflictDoNothing()
    .returning({ id: domains.id, name: domains.name });

  if (inserted.length === 0) {
    console.log("Domains already present, nothing to seed.");
  } else {
    console.log(`Seeded ${inserted.length} domains.`);
  }
}
