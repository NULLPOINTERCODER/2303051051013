/**
 * NotificationsPage
 * Main page displaying paginated, filterable notifications with real-time updates.
 */
import { useState } from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  CircularProgress,
  Divider,
  Pagination,
  Stack,
  Typography,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import DoneAllIcon from "@mui/icons-material/DoneAll";

import { NotificationCard } from "../components/NotificationCard.jsx";
import { NotificationFilter } from "../components/NotificationFilter.jsx";
import { useNotifications } from "../hooks/useNotifications.js";
import { Log } from "../logger.js";

export function NotificationsPage() {
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);

  const {
    notifications,
    total,
    totalPages,
    loading,
    error,
    unreadCount,
    markRead,
    markAllRead,
  } = useNotifications(filter, page);

  const handleFilterChange = async (newFilter) => {
    await Log("info", "page", `Filter changed: ${newFilter}`);
    setFilter(newFilter);
    setPage(1); // Reset to first page on filter change
  };

  const handlePageChange = async (_, newPage) => {
    await Log("info", "page", `Page changed to: ${newPage}`);
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleMarkAllRead = async () => {
    await Log("info", "page", "User clicked Mark All as Read");
    await markAllRead();
  };

  return (
    <Box sx={{ maxWidth: 720, mx: "auto", px: { xs: 2, sm: 3 }, py: { xs: 3, sm: 5 } }}>
      {/* Header */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Badge badgeContent={unreadCount} color="error" max={99}>
            <NotificationsIcon sx={{ fontSize: 30, color: "primary.main" }} />
          </Badge>
          <Box>
            <Typography variant="h5" fontWeight={800} letterSpacing={-0.5}>
              Notifications
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {total} total · {unreadCount} unread
            </Typography>
          </Box>
        </Stack>

        {unreadCount > 0 && (
          <Button
            id="btn-mark-all-read"
            size="small"
            startIcon={<DoneAllIcon />}
            variant="outlined"
            onClick={handleMarkAllRead}
            sx={{ textTransform: "none", borderRadius: 2, fontWeight: 600 }}
          >
            Mark all read
          </Button>
        )}
      </Stack>

      <Divider sx={{ mb: 3 }} />

      {/* Filter */}
      <Box sx={{ mb: 3 }}>
        <NotificationFilter value={filter} onChange={handleFilterChange} />
      </Box>

      {/* Loading state */}
      {loading && (
        <Box display="flex" justifyContent="center" py={8}>
          <CircularProgress />
        </Box>
      )}

      {/* Error state */}
      {!loading && error && (
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          Failed to load notifications. Make sure the backend is running on port 3000.
        </Alert>
      )}

      {/* Empty state */}
      {!loading && !error && notifications.length === 0 && (
        <Alert severity="info" sx={{ borderRadius: 2 }}>
          No notifications found{filter !== "All" ? ` for type "${filter}"` : ""}.
        </Alert>
      )}

      {/* Notifications list */}
      {!loading && !error && notifications.length > 0 && (
        <Stack spacing={1.5}>
          {notifications.map((n) => (
            <NotificationCard key={n.id} notification={n} onMarkRead={markRead} />
          ))}
        </Stack>
      )}

      {/* Pagination */}
      {!loading && !error && totalPages > 1 && (
        <Box display="flex" justifyContent="center" mt={4}>
          <Pagination
            id="notifications-pagination"
            count={totalPages}
            page={page}
            onChange={handlePageChange}
            color="primary"
            shape="rounded"
            showFirstButton
            showLastButton
          />
        </Box>
      )}
    </Box>
  );
}
