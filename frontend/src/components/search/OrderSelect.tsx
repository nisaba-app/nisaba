import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface OrderSelectProps {
  order: string;
  onOrderChange: (v: string) => void;
  className?: string;
}

export function OrderSelect({ order, onOrderChange, className }: OrderSelectProps) {
  return (
    <div className={className}>
      <Select
        value={order}
        onValueChange={(v) => onOrderChange(v || "Relevance")}
      >
        <SelectTrigger className="rounded-sm border bg-background px-2.5 py-1.5 text-sm w-full phone:w-full tablet:w-40 desktop:w-40">
          <SelectValue placeholder="Relevance" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Order by</SelectLabel>
            <SelectItem value="Relevance">Relevance</SelectItem>
            <SelectItem value="Title A-Z">Title A-Z</SelectItem>
            <SelectItem value="Author A-Z">Author A-Z</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
