// -----------------------------------------------------------------------------
// Server Entry Point
//
// Starts the HTTP server by importing the configured Express app and listening
// on the port defined by the PORT environment variable (defaults to 3001).
//
// This is the file run by:
//   npm run dev    → tsx watch ./src/modules/main.ts
//   npm start      → tsx ./src/modules/main.ts
//
// The process exits with code 1 if the server fails to start (e.g., port
// already in use).
// -----------------------------------------------------------------------------

import app from "./app";
import { main as seedAdmin } from "../../scripts/seed-admin";
import { main as seedUsers } from "../../scripts/seed-users";
import { main as seedDomains } from "../../scripts/seed-domains";

const PORT = process.env.PORT || 3001;

app
  .listen(PORT, async () => {
    console.log(`Server listening on port ${PORT}`);
    try {
      await seedDomains();
    } catch (err) {
      console.error("Domain seed error:", err);
    }

    try {
      await seedAdmin();
    } catch (err) {
      console.error("Admin seed error:", err);
    }

    if (process.env.NODE_ENV === "development") {
      try {
        await seedUsers();
      } catch (err) {
        console.error("User seed error:", err);
      }
    }
  })
  .on("error", (err) => {
    console.error("Server failed to start:", err.message);
    process.exit(1);
  });
