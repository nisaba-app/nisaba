import * as React from "react";
import { Combobox } from "@/components/ui/combobox";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { domains, genres, topics } from "@/lib/books";
import type { FilterFieldGroup } from "@/lib/search/filter-types";
import { cn } from "@/lib/utils";

// Derive option types dynamically from ComboboxProps
type ComboboxOptions = React.ComponentProps<typeof Combobox>["options"];

export type FilterCategory = "Books" | "Authors" | (string & {});

export interface FilterFieldsProps extends React.ComponentPropsWithoutRef<"div"> {
  category: FilterCategory;
  domains: FilterFieldGroup;
  genres: FilterFieldGroup;
  topics: FilterFieldGroup;
  optionsOverrides?: {
    domains?: ComboboxOptions;
    genres?: ComboboxOptions;
    topics?: ComboboxOptions;
  };
  allowedCategories?: readonly string[];
}

interface FilterFieldConfig {
  name: string;
  label: string;
  placeholder: string;
  options: ComboboxOptions;
  group: FilterFieldGroup;
}

const DEFAULT_ALLOWED_CATEGORIES: readonly string[] = ["Books", "Authors"];

export function FilterFields({
  category,
  domains: domainsGroup,
  genres: genresGroup,
  topics: topicsGroup,
  optionsOverrides,
  allowedCategories = DEFAULT_ALLOWED_CATEGORIES,
  className,
  ...props
}: FilterFieldsProps) {
  if (!allowedCategories.includes(category)) {
    return null;
  }

  const filterConfigs: FilterFieldConfig[] = [
    {
      name: "domains",
      label: "Domains",
      placeholder: "Select domains...",
      options: optionsOverrides?.domains ?? (domains as ComboboxOptions),
      group: domainsGroup,
    },
    {
      name: "genres",
      label: "Genres",
      placeholder: "Select genres...",
      options: optionsOverrides?.genres ?? (genres as ComboboxOptions),
      group: genresGroup,
    },
    {
      name: "topics",
      label: "Topics",
      placeholder: "Select topics...",
      options: optionsOverrides?.topics ?? (topics as ComboboxOptions),
      group: topicsGroup,
    },
  ];

  return (
    <div className={cn("w-full", className)} {...props}>
      <Collapsible className="w-full border rounded-md md:border-none">
        {/* Mobile/Tablet Trigger: uses your component's built-in chevron */}
        <CollapsibleTrigger className="w-full rounded-sm bg-background px-2.5 py-1.5 text-sm font-normal whitespace-nowrap select-none outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:hidden">
          Advanced filters
        </CollapsibleTrigger>

        {/* 
          Single DOM tree:
          - Mobile: toggled smoothly by Collapsible (max-h-0 <-> max-h-[500px])
          - Desktop (md+): md:max-h-none md:opacity-100 forces it visible inline
        */}
        <CollapsibleContent className="md:max-h-none md:opacity-100 md:overflow-visible md:transition-none">
          <div className="flex flex-col md:flex-row gap-2 p-2">
            {filterConfigs.map((field) => (
              <div key={field.name} className="flex-1 min-w-0">
                <label className="text-sm font-medium mb-1 block">
                  {field.label}
                </label>
                <Combobox
                  options={field.options}
                  value={field.group.values}
                  onValueChange={field.group.onChange}
                  placeholder={field.placeholder}
                />
              </div>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
