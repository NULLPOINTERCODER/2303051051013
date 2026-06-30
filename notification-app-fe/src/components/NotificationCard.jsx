/**
 * NotificationCard Component
 * Displays a single notification with type badge, read/unread status,
 * timestamp, and mark-as-read action.
 */
import {
  Box,
  Card,
  CardContent,
  Chip,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WorkIcon from "@mui/icons-material/Work";
import EventIcon from "@mui/icons-material/Event";
import GradeIcon from "@mui/icons-material/Grade";

const TYPE_CONFIG = {
  Placement: {
    color: "success",
    icon: <WorkIcon sx={{ fontSize: 14 }} />,
    bgColor: "#e8f5e9",
    borderColor: "#43a047",
  },
  Event: {
    color: "info",
    icon: <EventIcon sx={{ fontSize: 14 }} />,
    bgColor: "#e3f2fd",
    borderColor: "#1e88e5",
  },
  Result: {
    color: "warning",
    icon: <GradeIcon sx={{ fontSize: 14 }} />,
    bgColor: "#fff8e1",
    borderColor: "#fb8c00",
  },
};

function formatDate(iso) {
  const date = new Date(iso);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function NotificationCard({ notification, onMarkRead }) {
  const { id, title, message, type, isRead, createdAt } = notification;
  const config = TYPE_CONFIG[type] || TYPE_CONFIG.Event;

  return (
    <Card
      id={`notification-card-${id}`}
      elevation={isRead ? 0 : 3}
      sx={{
        borderRadius: 3,
        border: `1.5px solid`,
        borderColor: isRead ? "divider" : config.borderColor,
        backgroundColor: isRead ? "background.paper" : config.bgColor,
        transition: "all 0.25s ease",
        opacity: isRead ? 0.75 : 1,
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: isRead ? 2 : 6,
        },
        position: "relative",
      }}
    >
      {/* Unread indicator dot */}
      {!isRead && (
        <Box
          sx={{
            position: "absolute",
            top: 14,
            left: -5,
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: config.borderColor,
            boxShadow: `0 0 0 2px white`,
          }}
        />
      )}

      <CardContent sx={{ pb: "12px !important", pl: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box flex={1} mr={1}>
            {/* Type badge */}
            <Chip
              id={`chip-type-${id}`}
              icon={config.icon}
              label={type}
              size="small"
              color={config.color}
              sx={{ mb: 0.75, fontWeight: 600, fontSize: "0.7rem" }}
            />

            {/* Title */}
            <Typography
              variant="subtitle1"
              fontWeight={isRead ? 500 : 700}
              color={isRead ? "text.secondary" : "text.primary"}
              sx={{ lineHeight: 1.3 }}
            >
              {title}
            </Typography>

            {/* Message */}
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 0.5, lineHeight: 1.5 }}
            >
              {message}
            </Typography>

            {/* Timestamp */}
            <Typography variant="caption" color="text.disabled" sx={{ mt: 1, display: "block" }}>
              {formatDate(createdAt)}
            </Typography>
          </Box>

          {/* Mark as read button */}
          <Tooltip title={isRead ? "Already read" : "Mark as read"}>
            <span>
              <IconButton
                id={`btn-mark-read-${id}`}
                onClick={() => !isRead && onMarkRead(id)}
                disabled={isRead}
                size="small"
                color={isRead ? "default" : "success"}
                sx={{ mt: 0.5 }}
              >
                {isRead ? (
                  <CheckCircleIcon fontSize="small" />
                ) : (
                  <CheckCircleOutlineIcon fontSize="small" />
                )}
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </CardContent>
    </Card>
  );
}
