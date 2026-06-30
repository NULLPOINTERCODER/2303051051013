/**
 * useNotifications Hook
 * Manages notifications state: fetching, filtering, pagination, and real-time SSE.
 */
import { useState, useEffect, useCallback, useRef } from "react";
import {
  fetchNotifications,
  markAsRead as apiMarkAsRead,
  markAllAsRead as apiMarkAllAsRead,
  getUnreadCount,
} from "../api/notifications.js";
import { Log } from "../logger.js";

const STUDENT_ID = "42"; // Demo student ID
const PAGE_LIMIT = 5;

export function useNotifications(filter, page) {
  const [notifications, setNotifications] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const eventSourceRef = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    await Log("debug", "hook", `Loading notifications — filter: ${filter}, page: ${page}`);
    try {
      const data = await fetchNotifications({
        studentId: STUDENT_ID,
        type: filter,
        page,
        limit: PAGE_LIMIT,
      });
      setNotifications(data.notifications ?? []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages ?? 1);
      await Log("info", "hook", `Loaded ${data.notifications?.length} notifications`);
    } catch (err) {
      setError(err.message);
      await Log("error", "hook", `Failed to load notifications: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [filter, page]);

  // Fetch on filter/page change
  useEffect(() => {
    load();
  }, [load]);

  // Fetch unread count separately
  useEffect(() => {
    const fetchCount = async () => {
      const count = await getUnreadCount(STUDENT_ID);
      setUnreadCount(count);
    };
    fetchCount();
  }, [notifications]);

  // SSE real-time connection
  useEffect(() => {
    const connectSSE = async () => {
      await Log("info", "hook", "Connecting to SSE stream for real-time notifications");
      const es = new EventSource(
        `http://localhost:3000/api/notifications/stream?studentId=${STUDENT_ID}`
      );
      eventSourceRef.current = es;

      es.onmessage = async (event) => {
        const payload = JSON.parse(event.data);
        if (payload.event === "new_notification") {
          await Log("info", "hook", `Real-time notification received: ${payload.data?.id}`);
          // Reload to show new notification
          load();
        }
      };

      es.onerror = async () => {
        await Log("warn", "hook", "SSE connection error — will retry");
        es.close();
      };
    };

    connectSSE();
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  const markRead = async (id) => {
    await Log("info", "hook", `Marking notification as read: ${id}`);
    try {
      await apiMarkAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      await Log("error", "hook", `markRead failed: ${err.message}`);
    }
  };

  const markAllRead = async () => {
    await Log("info", "hook", `Marking all notifications as read for student: ${STUDENT_ID}`);
    try {
      await apiMarkAllAsRead(STUDENT_ID);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      await Log("error", "hook", `markAllRead failed: ${err.message}`);
    }
  };

  return {
    notifications,
    total,
    totalPages,
    loading,
    error,
    unreadCount,
    markRead,
    markAllRead,
    reload: load,
  };
}
