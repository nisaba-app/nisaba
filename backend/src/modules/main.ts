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

const PORT = process.env.PORT || 3001;

app
  .listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  })
  .on("error", (err) => {
    console.error("Server failed to start:", err.message);
    process.exit(1);
  });
