/**
 * Server Entry Point
 * Starts the Express server and seeds initial data.
 */
import "dotenv/config";
import { configure } from "../../logging-middleware/index.js";

// Configure logging FIRST before any other imports that use it
configure(process.env.ACCESS_TOKEN || "");

import app from "./app.js";
import { Log } from "./logger.js";
import { seedNotifications } from "../seed.js";

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  await Log("info", "server", `Backend started on port ${PORT}`);
  console.log(`\n🚀 Server running at http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
  console.log(`🔔 Notifications: http://localhost:${PORT}/api/notifications\n`);

  // Seed the in-memory DB with sample data
  await seedNotifications();
});
