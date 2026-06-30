/**
 * Notification Controller
 * Handles all REST API logic for notifications.
 * Every action is logged via the logging middleware.
 */
import db, { sseClients } from "../db.js";
import { Log } from "../logger.js";

const VALID_TYPES = ["Placement", "Event", "Result"];

/**
 * GET /api/notifications
 * Query params: studentId, type, isRead, page, limit
 */
export async function getNotifications(req, res) {
  await Log("info", "controller", `GET /api/notifications — query: ${JSON.stringify(req.query)}`);
  try {
    const { studentId, type, isRead, page = 1, limit = 10 } = req.query;
    const result = await db.findAll({ studentId, type, isRead, page, limit });
    res.json({ success: true, ...result });
  } catch (err) {
    await Log("error", "controller", `getNotifications failed: ${err.message}`);
    res.status(500).json({ success: false, error: "Failed to fetch notifications" });
  }
}

/**
 * GET /api/notifications/:id
 */
export async function getNotificationById(req, res) {
  const { id } = req.params;
  await Log("info", "controller", `GET /api/notifications/${id}`);
  try {
    const notification = await db.findById(id);
    if (!notification) {
      await Log("warn", "controller", `Notification not found: ${id}`);
      return res.status(404).json({ success: false, error: "Notification not found" });
    }
    res.json({ success: true, notification });
  } catch (err) {
    await Log("error", "controller", `getNotificationById failed: ${err.message}`);
    res.status(500).json({ success: false, error: "Failed to fetch notification" });
  }
}

/**
 * POST /api/notifications
 * Body: { studentId, title, message, type }
 */
export async function createNotification(req, res) {
  await Log("info", "controller", `POST /api/notifications — body: ${JSON.stringify(req.body)}`);
  try {
    const { studentId, title, message, type } = req.body;

    if (!studentId || !title || !message || !type) {
      await Log("warn", "controller", "createNotification — missing required fields");
      return res.status(400).json({
        success: false,
        error: "Missing required fields: studentId, title, message, type",
      });
    }

    if (!VALID_TYPES.includes(type)) {
      await Log("warn", "controller", `createNotification — invalid type: ${type}`);
      return res.status(400).json({
        success: false,
        error: `Invalid type. Must be one of: ${VALID_TYPES.join(", ")}`,
      });
    }

    const notification = await db.create({ studentId, title, message, type });

    // Push real-time SSE event to all connected clients for this student
    broadcastSSE(String(studentId), { event: "new_notification", data: notification });

    await Log("info", "controller", `Notification created and broadcasted: ${notification.id}`);
    res.status(201).json({ success: true, notification });
  } catch (err) {
    await Log("error", "controller", `createNotification failed: ${err.message}`);
    res.status(500).json({ success: false, error: "Failed to create notification" });
  }
}

/**
 * PATCH /api/notifications/:id/read
 * Mark a single notification as read
 */
export async function markAsRead(req, res) {
  const { id } = req.params;
  await Log("info", "controller", `PATCH /api/notifications/${id}/read`);
  try {
    const notification = await db.markRead(id);
    if (!notification) {
      return res.status(404).json({ success: false, error: "Notification not found" });
    }
    res.json({ success: true, notification });
  } catch (err) {
    await Log("error", "controller", `markAsRead failed: ${err.message}`);
    res.status(500).json({ success: false, error: "Failed to mark as read" });
  }
}

/**
 * PATCH /api/notifications/read-all
 * Mark all notifications as read for a studentId
 * Query param: studentId
 */
export async function markAllAsRead(req, res) {
  const { studentId } = req.query;
  await Log("info", "controller", `PATCH /api/notifications/read-all — studentId: ${studentId}`);
  try {
    const count = await db.markAllRead(studentId);
    res.json({ success: true, message: `${count} notifications marked as read` });
  } catch (err) {
    await Log("error", "controller", `markAllAsRead failed: ${err.message}`);
    res.status(500).json({ success: false, error: "Failed to mark all as read" });
  }
}

/**
 * DELETE /api/notifications/:id
 */
export async function deleteNotification(req, res) {
  const { id } = req.params;
  await Log("info", "controller", `DELETE /api/notifications/${id}`);
  try {
    const existed = await db.delete(id);
    if (!existed) {
      return res.status(404).json({ success: false, error: "Notification not found" });
    }
    res.json({ success: true, message: "Notification deleted" });
  } catch (err) {
    await Log("error", "controller", `deleteNotification failed: ${err.message}`);
    res.status(500).json({ success: false, error: "Failed to delete notification" });
  }
}

/**
 * GET /api/notifications/unread-count?studentId=
 */
export async function getUnreadCount(req, res) {
  const { studentId } = req.query;
  await Log("info", "controller", `GET /api/notifications/unread-count — studentId: ${studentId}`);
  try {
    if (!studentId) {
      return res.status(400).json({ success: false, error: "studentId is required" });
    }
    const count = await db.countUnread(studentId);
    res.json({ success: true, unreadCount: count });
  } catch (err) {
    await Log("error", "controller", `getUnreadCount failed: ${err.message}`);
    res.status(500).json({ success: false, error: "Failed to get unread count" });
  }
}

/**
 * GET /api/notifications/stream?studentId=
 * Server-Sent Events endpoint for real-time notifications
 */
export async function sseStream(req, res) {
  const { studentId } = req.query;
  const clientId = `${studentId}-${Date.now()}`;
  await Log("info", "controller", `SSE client connected: ${clientId}`);

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.flushHeaders();

  // Send initial connection confirmation
  res.write(`data: ${JSON.stringify({ event: "connected", clientId })}\n\n`);

  // Register this client
  sseClients.set(clientId, { res, studentId: String(studentId) });

  // Heartbeat every 30s to keep connection alive
  const heartbeat = setInterval(() => {
    res.write(`: heartbeat\n\n`);
  }, 30000);

  // Cleanup on disconnect
  req.on("close", async () => {
    clearInterval(heartbeat);
    sseClients.delete(clientId);
    await Log("info", "controller", `SSE client disconnected: ${clientId}`);
  });
}

/**
 * Broadcast an SSE event to a specific student's connected clients
 */
function broadcastSSE(studentId, payload) {
  for (const [, client] of sseClients.entries()) {
    if (client.studentId === studentId) {
      client.res.write(`data: ${JSON.stringify(payload)}\n\n`);
    }
  }
}
