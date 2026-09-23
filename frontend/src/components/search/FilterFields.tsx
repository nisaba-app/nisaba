import { Combobox } from "@/components/ui/combobox";
import { domains, genres, topics } from "@/lib/books";
import type { FilterFieldGroup } from "@/lib/search/filter-types";

export interface FilterFieldsProps {
  category: string;
  domains: FilterFieldGroup;
  genres: FilterFieldGroup;
  topics: FilterFieldGroup;
}

export function FilterFields({
  category,
  domains: domainsGroup,
  genres: genresGroup,
  topics: topicsGroup,
}: FilterFieldsProps) {
  if (category !== "Books" && category !== "Authors") return null;
  return (
    <div className="flex flex-row gap-2 p-2">
      <div className="flex-1 min-w-0">
        <label className="text-sm font-medium mb-1 block">Domains</label>
        <Combobox
          options={domains}
          value={domainsGroup.values}
          onValueChange={domainsGroup.onChange}
          placeholder="Select domains..."
        />
      </div>
      <div className="flex-1 min-w-0">
        <label className="text-sm font-medium mb-1 block">Genres</label>
        <Combobox
          options={genres}
          value={genresGroup.values}
          onValueChange={genresGroup.onChange}
          placeholder="Select genres..."
        />
      </div>
      <div className="flex-1 min-w-0">
        <label className="text-sm font-medium mb-1 block">Topics</label>
        <Combobox
          options={topics}
          value={topicsGroup.values}
          onValueChange={topicsGroup.onChange}
          placeholder="Select topics..."
        />
      </div>
    </div>
  );
}
