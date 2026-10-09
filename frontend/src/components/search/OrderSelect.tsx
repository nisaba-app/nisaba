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
  ORDER_ALPHABETICAL,
  ORDER_RELEVANCE,
} from "@/lib/search/request-params";

export interface OrderSelectProps {
  order: string;
  onOrderChange: (v: string) => void;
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
        <SelectTrigger className="rounded-sm border bg-background px-2.5 py-1.5 text-sm w-full phone:w-full tablet:w-40 desktop:w-40">
          <SelectValue placeholder={ORDER_RELEVANCE} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Order by</SelectLabel>
            <SelectItem value={ORDER_RELEVANCE}>Relevance</SelectItem>
            <SelectItem value={ORDER_ALPHABETICAL}>Alphabetically</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
