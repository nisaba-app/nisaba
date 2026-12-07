import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SEARCH_ORDERS,
  SEARCH_ORDER_LIST,
  ORDER_RELEVANCE,
  type SearchOrder,
} from "@/lib/search/request-params";

export interface OrderSelectProps {
  order: SearchOrder;
  onOrderChange: (v: SearchOrder) => void;
  className?: string;
}

export function OrderSelect({
  order,
  onOrderChange,
  className,
}: OrderSelectProps) {
  return (
    <div className={className}>
      <Select
        value={order}
        onValueChange={(v) => onOrderChange(v || ORDER_RELEVANCE)}
      >
        <label htmlFor="order-by-select" className="sr-only">
          Order by
        </label>
        <SelectTrigger
          id="order-by-select"
          className="rounded-sm border bg-background px-2.5 py-1.5 text-sm w-full phone:w-full tablet:w-40 desktop:w-40"
        >
          <SelectValue placeholder={ORDER_RELEVANCE} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Order by</SelectLabel>
            {SEARCH_ORDER_LIST.map((value) => (
              <SelectItem key={value} value={value}>
                {SEARCH_ORDERS[value].label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
