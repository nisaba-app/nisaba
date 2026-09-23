import { CategoryToggle } from "./CategoryToggle";
import { OrderSelect } from "./OrderSelect";
import { FilterFields } from "./FilterFields";
import type { FilterHandlers, FilterValues } from "@/lib/search/filter-types";

export interface FilterControlsProps {
  filters: FilterValues;
  handlers: FilterHandlers;
}

export function FilterControls({ filters, handlers }: FilterControlsProps) {
  const { category, domainValues, genreValues, topicValues, order } = filters;
  const {
    onCategoryChange,
    onDomainChange,
    onGenreChange,
    onTopicChange,
    onOrderChange,
  } = handlers;
  return (
    <>
      <div className="flex flex-row items-center gap-3 p-2">
        <CategoryToggle
          category={category}
          onCategoryChange={onCategoryChange}
        />
        <OrderSelect order={order} onOrderChange={onOrderChange} />
      </div>
      <FilterFields
        category={category}
        domains={{ values: domainValues, onChange: onDomainChange }}
        genres={{ values: genreValues, onChange: onGenreChange }}
        topics={{ values: topicValues, onChange: onTopicChange }}
      />
    </>
  );
}
