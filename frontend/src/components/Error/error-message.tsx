import { TriangleAlert, ShieldX, FileQuestionMark } from "lucide-react";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { notFound } from "next/navigation";

const errorIcon: Record<string, React.ReactNode> = {
  "401": <ShieldX />,
  "403": <ShieldX />,
  "404": <FileQuestionMark />,
  default: <TriangleAlert />,
};

export default function ErrorMessage({
  message,
  status,
  headingLevel = 1,
}: {
  message?: string;
  status: number;
  /** `1` when this replaces the page (default); `2` under an existing page h1. */
  headingLevel?: 1 | 2;
}) {
  if (status == 404) return notFound();
  const Heading = headingLevel === 2 ? "h2" : "h1";
  return (
    <div className="shrink-0 grow flex w-full h-full flex-col gap-6 items-center justify-center">
      <Item
        variant="outline"
        className="max-w-lg text-destructive border-destructive"
      >
        <ItemMedia variant="icon">
          {status in errorIcon ? errorIcon[status] : errorIcon.default}
        </ItemMedia>
        <ItemContent>
          <ItemTitle>
            <Heading>Error</Heading>
          </ItemTitle>
          <ItemDescription>{message || "Unexpected error"}</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  );
}
