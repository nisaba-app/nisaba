import { TriangleAlert, ShieldX } from "lucide-react";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";

export default function ErrorMessage({
  status,
  message,
  details,
}: {
  status?: number;
  message?: string;
  details?: unknown;
}) {
  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <Item variant="outline">
        <ItemMedia variant="icon">
          {status == 403 ? <ShieldX /> : <TriangleAlert />}
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Error</ItemTitle>
          <ItemDescription>
            <p>{message || "Unexpected error"}</p>
            {!!details && <p>{String(details)}</p>}
          </ItemDescription>
        </ItemContent>
      </Item>
    </div>
  );
}
