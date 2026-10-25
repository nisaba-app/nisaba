import { Book as BookIcon, Users, Globe, PenTool } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { Toggle } from "@/components/ui/toggle";
import { cn } from "@/lib/utils";
import {
  SEARCH_CATEGORIES,
  SEARCH_CATEGORY_LIST,
  type SearchCategory,
} from "@/lib/search/request-params";

const CATEGORY_ICONS = {
  All: Globe,
  Books: BookIcon,
  Authors: PenTool,
  Users: Users,
} satisfies Record<SearchCategory, LucideIcon>;

export interface CategoryToggleProps {
  category: SearchCategory;
  onCategoryChange: (c: SearchCategory) => void;
}

export function CategoryToggle({
  category,
  onCategoryChange,
}: CategoryToggleProps) {
  return (
    <ToggleGroup
      value={[category]}
      onValueChange={(values) => {
        const next = values[0] as SearchCategory | undefined;
        if (next) {
          onCategoryChange(next);
        }
      }}
      aria-label="Search category"
      className="flex flex-wrap w-full gap-2 sm:gap-3"
    >
      {SEARCH_CATEGORY_LIST.map((key) => {
        const { label } = SEARCH_CATEGORIES[key];
        const Icon = CATEGORY_ICONS[key];
        const active = category === key;
        return (
          <Toggle
            key={key}
            value={key}
            aria-label={label}
            className="shrink-0 flex-1 sm:flex-none min-h-[48px] sm:min-h-[60px] py-2 sm:py-4 px-3 sm:px-4 text-sm sm:text-base rounded-md transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span className={cn("ml-1", !active && "hidden sm:inline")}>
              {label}
            </span>
          </Toggle>
        );
      })}
    </ToggleGroup>
  );
}
