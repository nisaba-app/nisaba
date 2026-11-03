import { formatDate, formatRelativeDate } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

export default function DateWithTooltip({
  date,
  relative = false,
  tooltip = true,
}: {
  date?: string | Date | null;
  relative?: boolean;
  tooltip?: boolean;
}) {
  if (!date) return null;

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span className="text-xs" suppressHydrationWarning>
            {relative ? formatRelativeDate(date) : formatDate(date)}
          </span>
        }
      />
      {tooltip && <TooltipContent>{formatDate(date)}</TooltipContent>}
    </Tooltip>
  );
}
