import { testDatabase } from "./database.test";
import { testUsers } from "../users/users.test";
import { testAgents } from "../agents/agents.test";
import { testBooks } from "../books/books.test";
import { testDiscussions } from "../discussions/discussions.test";
import { testComments } from "../comments/comments.test";
import { testDomains } from "../domains/domains.test";
import { testTopics } from "../topics/topics.test";
import { testDeleteCascade } from "./cascade.test";
import { seed } from "../../database/seed";
import {
  printTitle,
  printCounters,
  printTableSize,
  resetDatabase,
} from "./helpers";


const tests = {
  database: testDatabase,
  users: testUsers,
  agents: testAgents,
  books: testBooks,
  discussions: testDiscussions,
  comments: testComments,
  domains: testDomains,
  topics: testTopics,
  deleteCascade: testDeleteCascade,
};


async function main(...args: string[]) {

  printTitle("DRIZZLE DATABASE TEST SUITE");
  
  //await resetDatabase();
  //await seed();

  // Bucle que recorre los argumentso uno a uno mientras existan.
  for(const arg of args){
    const test = tests[arg as keyof typeof tests]; //Esta línea recoge el argumento y lo chequea con todas las variables que tenemos en los test de arriba. Si encuentra alguna devuelve el valor (el test que corresponda)

    if(test){
      await test();
    }
  }


  printTitle("Todos los tests finalizaron correctamente");
}

main(...process.argv.slice(2)).catch((error) => {
  console.error(error);
  process.exit(1);
});
