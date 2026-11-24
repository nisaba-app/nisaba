import { FileQuestionMark } from "lucide-react";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Not found",
};

export default function NotFound() {
  return (
    <div className="relative shrink-0 grow flex w-full h-full items-center justify-center">
      <p className="absolute top-1/2 w-full text-center text-[40vh] leading-0 font-serif text-muted-foreground/10">
        404
      </p>
      <Item
        variant="outline"
        className="max-w-lg text-destructive border-destructive"
      >
        <ItemMedia variant="icon">
          <FileQuestionMark />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Not found</ItemTitle>
          <ItemDescription>
            Could not find the requested resource
          </ItemDescription>
        </ItemContent>
      </Item>
    </div>
  );
}
