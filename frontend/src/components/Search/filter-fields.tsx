import * as React from "react";
import { Combobox } from "@/components/ui/combobox";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import {
  useFilterOptionLabels,
  useFilterOptions,
  type FilterOption,
} from "@/lib/search/filter-options";
import { useDebounce } from "@/lib/hooks/use-debounce";
import type { FacetGroup } from "@/lib/search/request-params";
import { topicIdValues } from "@/lib/search/url-params";
import type { FilterFieldGroup } from "@/lib/search/filter-types";
import { cn } from "@/lib/utils";

export interface FilterFieldsProps extends React.ComponentPropsWithoutRef<"div"> {
  domains: FilterFieldGroup;
  genres: FilterFieldGroup;
  topics: FilterFieldGroup;
}

export function FilterFields({
  domains: domainsGroup,
  genres: genresGroup,
  topics: topicsGroup,
  className,
  ...props
}: FilterFieldsProps) {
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

  // Selected topics are IDs; resolve their labels for the chips.
  const topicIds = topicIdValues(topicsGroup.values);
  const { labels: topicLabels } = useFilterOptionLabels("topics", topicIds);

  const handleGenreChange = (values: string[]) => {
    setGenreQuery("");
    genresGroup.onChange(values);
  };

  const handleTopicChange = (values: string[]) => {
    setTopicQuery("");
    topicsGroup.onChange(values);
  };

  const filterConfigs: {
    name: FacetGroup;
    label: string;
    placeholder: string;
    options: FilterOption[];
    selectedLabels?: FilterOption[];
    group: FilterFieldGroup;
    onInputChange: ((v: string) => void) | undefined;
    id: string;
  }[] = [
    {
      name: "domains",
      label: "Domains",
      placeholder: "Select domains...",
      options: domainOptions,
      group: domainsGroup,
      onInputChange: undefined,
      id: "filter-domains",
    },
    {
      name: "genres",
      label: "Genres",
      placeholder: "Select genres...",
      options: genreOptions,
      group: { values: genresGroup.values, onChange: handleGenreChange },
      onInputChange: (v: string) => setGenreQuery(v),
      id: "filter-genres",
    },
    {
      name: "topics",
      label: "Topics",
      placeholder: "Select topics...",
      options: topicOptions,
      selectedLabels: topicLabels,
      group: { values: topicsGroup.values, onChange: handleTopicChange },
      onInputChange: (v: string) => setTopicQuery(v),
      id: "filter-topics",
    },
  ];

  return (
    <div className={cn("w-full", className)} {...props}>
      <Collapsible className="w-full border rounded-md md:border-none">
        <CollapsibleTrigger className="w-full rounded-sm bg-background px-2.5 py-1.5 text-sm font-normal whitespace-nowrap select-none outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring md:hidden">
          Advanced filters
        </CollapsibleTrigger>
        <CollapsibleContent className="md:max-h-none md:opacity-100 md:overflow-visible md:transition-none">
          <div className="flex flex-col md:flex-row gap-2 p-2">
            {filterConfigs.map((field) => (
              <div key={field.name} className="flex-1 min-w-0 overflow-hidden">
                <label
                  htmlFor={field.id}
                  className="text-sm font-medium mb-1 block"
                >
                  {field.label}
                </label>
                <Combobox
                  id={field.id}
                  options={field.options.filter(
                    (option) => !field.group.values.includes(option.value),
                  )}
                  value={field.group.values}
                  selectedLabels={field.selectedLabels}
                  onValueChange={field.group.onChange}
                  placeholder={field.placeholder}
                  onInputChange={field.onInputChange}
                  showRemove
                />
              </div>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
