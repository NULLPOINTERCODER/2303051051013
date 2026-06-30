/**
 * In-memory database for notifications.
 * Simulates a real relational database using a Map for O(1) lookups.
 * Schema mirrors what would be a `notifications` table in PostgreSQL.
 */
import { v4 as uuidv4 } from "uuid";
import { Log } from "./logger.js";

// Primary store: Map<id, notification>
const store = new Map();

// SSE clients store: Map<clientId, response>
export const sseClients = new Map();

/**
 * Notification shape:
 * {
 *   id: string (uuid),
 *   studentId: string,
 *   title: string,
 *   message: string,
 *   type: "Placement" | "Event" | "Result",
 *   isRead: boolean,
 *   createdAt: string (ISO)
 * }
 */

export const db = {
  /**
   * Create a new notification
   */
  async create(data) {
    await Log("debug", "db", `Creating notification for student ${data.studentId}`);
    const notification = {
      id: uuidv4(),
      studentId: String(data.studentId),
      title: String(data.title),
      message: String(data.message),
      type: data.type, // "Placement" | "Event" | "Result"
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    store.set(notification.id, notification);
    await Log("info", "db", `Notification created: ${notification.id}`);
    return notification;
  },

  /**
   * Get all notifications with optional filters + pagination
   */
  async findAll({ studentId, type, isRead, page = 1, limit = 10 } = {}) {
    await Log("debug", "db", `Querying notifications: studentId=${studentId}, type=${type}, isRead=${isRead}, page=${page}`);
    let results = Array.from(store.values());

    if (studentId !== undefined) {
      results = results.filter((n) => n.studentId === String(studentId));
    }
    if (type !== undefined && type !== "All") {
      results = results.filter((n) => n.type === type);
    }
    if (isRead !== undefined) {
      const readBool = isRead === "true" || isRead === true;
      results = results.filter((n) => n.isRead === readBool);
    }

    // Sort by createdAt descending (newest first)
    results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const total = results.length;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const totalPages = Math.ceil(total / limitNum);
    const paginated = results.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    await Log("info", "db", `Found ${total} notifications, returning page ${pageNum}/${totalPages}`);
    return { notifications: paginated, total, page: pageNum, totalPages, limit: limitNum };
  },

  /**
   * Get a single notification by ID
   */
  async findById(id) {
    await Log("debug", "db", `Looking up notification: ${id}`);
    const notification = store.get(id);
    if (!notification) {
      await Log("warn", "db", `Notification not found: ${id}`);
    }
    return notification || null;
  },

  /**
   * Mark a single notification as read
   */
  async markRead(id) {
    await Log("debug", "db", `Marking notification as read: ${id}`);
    const notification = store.get(id);
    if (!notification) {
      await Log("warn", "db", `Cannot mark read — notification not found: ${id}`);
      return null;
    }
    notification.isRead = true;
    store.set(id, notification);
    await Log("info", "db", `Notification marked as read: ${id}`);
    return notification;
  },

  /**
   * Mark all notifications as read for a studentId
   */
  async markAllRead(studentId) {
    await Log("debug", "db", `Marking all notifications read for student: ${studentId}`);
    let count = 0;
    for (const [id, notification] of store.entries()) {
      if (!studentId || notification.studentId === String(studentId)) {
        notification.isRead = true;
        store.set(id, notification);
        count++;
      }
    }
    await Log("info", "db", `Marked ${count} notifications as read for student: ${studentId}`);
    return count;
  },

  /**
   * Delete a notification by ID
   */
  async delete(id) {
    await Log("debug", "db", `Deleting notification: ${id}`);
    const existed = store.has(id);
    store.delete(id);
    if (existed) {
      await Log("info", "db", `Notification deleted: ${id}`);
    } else {
      await Log("warn", "db", `Delete failed — notification not found: ${id}`);
    }
    return existed;
  },

  /**
   * Count unread notifications for a student
   */
  async countUnread(studentId) {
    const count = Array.from(store.values()).filter(
      (n) => n.studentId === String(studentId) && !n.isRead
    ).length;
    await Log("debug", "db", `Unread count for student ${studentId}: ${count}`);
    return count;
  },
};

export default db;
