/**
 * Express Application Setup
 */
import express from "express";
import cors from "cors";
import "dotenv/config";
import notificationRoutes from "./routes/notifications.js";
import { Log } from "./logger.js";

const app = express();

// Middleware
app.use(cors({ origin: "*" }));
app.use(express.json());

// Request logging middleware
app.use(async (req, res, next) => {
  await Log("debug", "routes", `${req.method} ${req.path}`);
  next();
});

// Health check
app.get("/health", async (req, res) => {
  await Log("info", "routes", "Health check called");
  res.json({ success: true, status: "ok", timestamp: new Date().toISOString() });
});

// API routes
app.use("/api/notifications", notificationRoutes);

// 404 handler
app.use(async (req, res) => {
  await Log("warn", "routes", `404 — Route not found: ${req.method} ${req.path}`);
  res.status(404).json({ success: false, error: "Route not found" });
});

// Global error handler
app.use(async (err, req, res, next) => {
  await Log("fatal", "routes", `Unhandled error: ${err.message}`);
  res.status(500).json({ success: false, error: "Internal server error" });
});

export default app;
