import { ChevronDown, ChevronUp } from "lucide-react";
import { useState, useCallback } from "react";

export interface GroupToggleProps {
  groupKey: string;
  label: string;
  children: React.ReactNode;
}

export function GroupToggle({ groupKey, label, children }: GroupToggleProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const toggleGroup = useCallback((key: string) => {
    setExpanded((prev) => ({ ...prev, [key]: prev[key] === false ? true : false }));
  }, []);

  return (
    <div>
      <button
        type="button"
        onClick={() => toggleGroup(groupKey)}
        className="w-full text-left text-sm font-medium text-muted-foreground px-2 py-1.5 hover:text-foreground flex items-center justify-between gap-2"
      >
        <span>{label}</span>
        {expanded[groupKey] !== false ? (
          <ChevronUp className="size-3" />
        ) : (
          <ChevronDown className="size-3" />
        )}
      </button>
      <div className={expanded[groupKey] === false ? "hidden" : ""}>
        {children}
      </div>
    </div>
  );
}
