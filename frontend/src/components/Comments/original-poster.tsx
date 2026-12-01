import { CircleUserRound } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

export default function OriginalPoster() {
  return (
    <Tooltip>
      <TooltipTrigger
        className="text-hero-accent"
        render={<CircleUserRound size="1rem" stroke="currentColor" />}
      />
      <TooltipContent>Original Poster</TooltipContent>
    </Tooltip>
  );
}
