/**
 * Notifications API Client
 * All HTTP calls to the backend notification API.
 */
import { Log } from "../logger.js";

const BASE_URL = "http://localhost:3000/api/notifications";

/**
 * Fetch notifications with optional filters and pagination
 * @param {{ studentId?: string, type?: string, isRead?: boolean, page?: number, limit?: number }} params
 */
export async function fetchNotifications(params = {}) {
  await Log("debug", "api", `fetchNotifications called with params: ${JSON.stringify(params)}`);
  try {
    const query = new URLSearchParams();
    if (params.studentId) query.set("studentId", params.studentId);
    if (params.type && params.type !== "All") query.set("type", params.type);
    if (params.isRead !== undefined) query.set("isRead", params.isRead);
    if (params.page) query.set("page", params.page);
    if (params.limit) query.set("limit", params.limit);

    const url = `${BASE_URL}?${query.toString()}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    await Log("info", "api", `fetchNotifications success — total: ${data.total}`);
    return data;
  } catch (err) {
    await Log("error", "api", `fetchNotifications failed: ${err.message}`);
    throw err;
  }
}

/**
 * Mark a single notification as read
 * @param {string} id
 */
export async function markAsRead(id) {
  await Log("debug", "api", `markAsRead called for notification: ${id}`);
  try {
    const response = await fetch(`${BASE_URL}/${id}/read`, { method: "PATCH" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    await Log("info", "api", `markAsRead success: ${id}`);
    return data;
  } catch (err) {
    await Log("error", "api", `markAsRead failed: ${err.message}`);
    throw err;
  }
}

/**
 * Mark all notifications as read for a student
 * @param {string} studentId
 */
export async function markAllAsRead(studentId) {
  await Log("debug", "api", `markAllAsRead called for student: ${studentId}`);
  try {
    const response = await fetch(`${BASE_URL}/read-all?studentId=${studentId}`, {
      method: "PATCH",
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    await Log("info", "api", `markAllAsRead success for student: ${studentId}`);
    return data;
  } catch (err) {
    await Log("error", "api", `markAllAsRead failed: ${err.message}`);
    throw err;
  }
}

/**
 * Create a new notification (for demo/testing purposes)
 * @param {{ studentId: string, title: string, message: string, type: string }} data
 */
export async function createNotification(data) {
  await Log("debug", "api", `createNotification called: ${JSON.stringify(data)}`);
  try {
    const response = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const result = await response.json();
    await Log("info", "api", `createNotification success: ${result.notification?.id}`);
    return result;
  } catch (err) {
    await Log("error", "api", `createNotification failed: ${err.message}`);
    throw err;
  }
}

/**
 * Get unread count for a student
 * @param {string} studentId
 */
export async function getUnreadCount(studentId) {
  try {
    const response = await fetch(`${BASE_URL}/unread-count?studentId=${studentId}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    return data.unreadCount ?? 0;
  } catch (err) {
    await Log("warn", "api", `getUnreadCount failed: ${err.message}`);
    return 0;
  }
}
