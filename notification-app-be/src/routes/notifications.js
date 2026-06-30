/**
 * Notification Routes
 * Defines all REST API endpoints for the notification platform.
 */
import { Router } from "express";
import {
  getNotifications,
  getNotificationById,
  createNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount,
  sseStream,
} from "../controllers/notificationController.js";

const router = Router();

// Real-time SSE stream — must be before /:id to avoid conflict
router.get("/stream", sseStream);

// Unread count — must be before /:id to avoid conflict
router.get("/unread-count", getUnreadCount);

// Mark all read — must be before /:id to avoid conflict
router.patch("/read-all", markAllAsRead);

// Standard CRUD
router.get("/", getNotifications);
router.get("/:id", getNotificationById);
router.post("/", createNotification);
router.patch("/:id/read", markAsRead);
router.delete("/:id", deleteNotification);

export default router;
