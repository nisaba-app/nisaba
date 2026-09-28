import * as React from "react";
import { Combobox } from "@/components/ui/combobox";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { useFilterOptions } from "@/lib/search/filter-options";
import { useDebounce } from "@/lib/hooks/use-debounce";
import type { FilterFieldGroup } from "@/lib/search/filter-types";
import { cn } from "@/lib/utils";

export type FilterCategory = "Books" | "Authors" | (string & {});

export interface FilterFieldsProps extends React.ComponentPropsWithoutRef<"div"> {
  category: FilterCategory;
  domains: FilterFieldGroup;
  genres: FilterFieldGroup;
  topics: FilterFieldGroup;
  allowedCategories?: readonly string[];
}

const DEFAULT_ALLOWED_CATEGORIES: readonly string[] = ["Books", "Authors"];

export function FilterFields({
  category,
  domains: domainsGroup,
  genres: genresGroup,
  topics: topicsGroup,
  allowedCategories = DEFAULT_ALLOWED_CATEGORIES,
  className,
  ...props
}: FilterFieldsProps) {
  if (!allowedCategories.includes(category)) {
    return null;
  }

  // Domain options: all available
  const { options: domainOptions } = useFilterOptions("domains");

  // Genre options: default top 10, search as user writes
  const [genreQuery, setGenreQuery] = React.useState("");
  const debouncedGenreQuery = useDebounce(genreQuery, 300);
  const { options: genreOptions } = useFilterOptions(
    "genres",
    debouncedGenreQuery,
  );

  // Topic options: default top 10, search as user writes
  const [topicQuery, setTopicQuery] = React.useState("");
  const debouncedTopicQuery = useDebounce(topicQuery, 300);
  const { options: topicOptions } = useFilterOptions(
    "topics",
    debouncedTopicQuery,
  );

  React.useEffect(() => {
    setGenreQuery("");
  }, [genresGroup.values]);

  React.useEffect(() => {
    setTopicQuery("");
  }, [topicsGroup.values]);

  const filterConfigs = [
    {
      name: "domains",
      label: "Domains",
      placeholder: "Select domains...",
      options: domainOptions,
      group: domainsGroup,
      onInputChange: undefined,
    },
    {
      name: "genres",
      label: "Genres",
      placeholder: "Select genres...",
      options: genreOptions,
      group: genresGroup,
      onInputChange: (v: string) => setGenreQuery(v),
    },
    {
      name: "topics",
      label: "Topics",
      placeholder: "Select topics...",
      options: topicOptions,
      group: topicsGroup,
      onInputChange: (v: string) => setTopicQuery(v),
    },
  ];

  return (
    <div className={cn("w-full", className)} {...props}>
      <Collapsible className="w-full border rounded-md md:border-none">
        <CollapsibleTrigger className="w-full rounded-sm bg-background px-2.5 py-1.5 text-sm font-normal whitespace-nowrap select-none outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:hidden">
          Advanced filters
        </CollapsibleTrigger>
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
                  onInputChange={field.onInputChange}
                />
              </div>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
