import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import { Log } from "../logger.js";

const filters = ["All", "Placement", "Result", "Event"];

export function NotificationFilter({ value, onChange }) {
  const handleChange = async (_, newFilter) => {
    if (newFilter === null) return; // prevent deselect
    await Log("info", "component", `Filter changed to: ${newFilter}`);
    onChange(newFilter);
  };

  return (
    <ToggleButtonGroup
      value={value}
      exclusive
      onChange={handleChange}
      size="small"
      sx={{ flexWrap: "wrap", gap: 0.5 }}
    >
      {filters.map((type) => (
        <ToggleButton
          key={type}
          id={`filter-btn-${type.toLowerCase()}`}
          value={type}
          sx={{
            textTransform: "none",
            px: 2,
            borderRadius: "20px !important",
            fontWeight: 600,
            "&.Mui-selected": {
              backgroundColor: "primary.main",
              color: "white",
              "&:hover": { backgroundColor: "primary.dark" },
            },
          }}
        >
          {type}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}