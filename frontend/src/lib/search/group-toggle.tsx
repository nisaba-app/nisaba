import { ChevronDown, ChevronUp } from "lucide-react";
import { useId, useState } from "react";

// Shared header styling for collapsible result groups.
export const GROUP_TOGGLE_CLASS =
  "sticky top-0 z-10 w-full px-3 py-2 sm:py-3 md:py-3 sm:min-h-12 md:min-h-12 text-left text-sm font-medium text-muted-foreground hover:text-foreground flex items-center justify-between gap-2 bg-muted";

export interface GroupToggleProps {
  // Identifies the group; used to build a stable id for the controlled panel.
  groupKey: string;
  label: string;
  children: React.ReactNode;
}

/**
 * A collapsible result group. Each group owns its open state, so callers only
 * need a stable `key` (= `groupKey`) for the state to survive result updates.
 */
export function GroupToggle({ groupKey, label, children }: GroupToggleProps) {
  const [expanded, setExpanded] = useState(true);
  const panelId = `${groupKey}-group-${useId()}`;
  const toggleGroup = () => setExpanded((open) => !open);

  return (
    <div>
      <button
        type="button"
        onClick={toggleGroup}
        aria-expanded={expanded}
        aria-controls={panelId}
        className={GROUP_TOGGLE_CLASS}
      >
        <span>{label}</span>
        {expanded ? (
          <ChevronUp className="h-4 w-4" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
      <div id={panelId}>{expanded ? children : null}</div>
    </div>
  );
}
