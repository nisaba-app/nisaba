import { CategoryToggle } from "./category-toggle";
import { OrderSelect } from "./order-select";
import { FilterFields } from "./filter-fields";
import { supportsFacets } from "@/lib/search/request-params";
import type { FilterHandlers } from "@/lib/search/filter-types";
import type { SearchFilters } from "@/lib/search/search-args";

export interface FilterControlsProps {
  filters: SearchFilters;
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
  const hasSubFilters = supportsFacets(category);
  return (
    <div className="flex flex-col gap-3 p-2">
      <div className="flex flex-col tablet:flex-row desktop:flex-row items-start tablet:items-center desktop:items-center gap-3">
        <CategoryToggle
          category={category}
          onCategoryChange={onCategoryChange}
        />
        <OrderSelect
          order={order}
          onOrderChange={onOrderChange}
          className="phone:w-full ml-auto"
        />
      </div>
      {hasSubFilters && (
        <>
          <div className="w-full md:hidden">
            <FilterFields
              domains={{ values: domainValues, onChange: onDomainChange }}
              genres={{ values: genreValues, onChange: onGenreChange }}
              topics={{ values: topicValues, onChange: onTopicChange }}
            />
          </div>
          <div className="hidden md:block w-full">
            <FilterFields
              domains={{ values: domainValues, onChange: onDomainChange }}
              genres={{ values: genreValues, onChange: onGenreChange }}
              topics={{ values: topicValues, onChange: onTopicChange }}
            />
          </div>
        </>
      )}
    </div>
  );
}
