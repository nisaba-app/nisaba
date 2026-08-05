import { testDatabase } from "./database.test";
import { testUsers } from "./users.test";
import { testAgents } from "./agents.test";
import { testBooks } from "./books.test";
import { testDiscussions } from "./discussions.test";
import { testComments } from "./comments.test";
import { testDomains } from "./domains.test";
import { testTopics } from "./topics.test";
import { testDeleteCascade } from "./cascade.test";
import { seed } from "../seed"
import {
    printTitle,
    printCounters,
    printTableSize,
    resetDatabase,
} from "./helpers";

async function main() {

    console.clear();

    printTitle("DRIZZLE DATABASE TEST SUITE");

    await resetDatabase();

    await seed();

    await testDatabase();

    await testUsers();

    await testAgents();

    await testBooks();

    await testDiscussions();

    await testComments();

    await testDomains();

    await testTopics();

    await testDeleteCascade();
    
    await testDatabase();

    await printCounters();

    await printTableSize();

    printTitle("Todos los tests finalizaron correctamente");
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});