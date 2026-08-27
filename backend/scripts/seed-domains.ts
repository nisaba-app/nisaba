import { db } from "../src/database/db";
import { domains } from "../src/database/schema";

const DOMAIN_NAMES = [
  "Agriculture",
  "Americas History",
  "Bibliography & Library Science",
  "Education",
  "Fine Arts",
  "Geography & Anthropology",
  "General Works",
  "History",
  "Language & Literature",
  "Latin American History",
  "Law & Jurisprudence",
  "Medicine",
  "Military science",
  "Music",
  "Naval science",
  "North American History",
  "Philosophy & Religion",
  "Political science",
  "Science",
  "Social sciences",
  "Technology",
  "US Local History",
  "West Indies History",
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
