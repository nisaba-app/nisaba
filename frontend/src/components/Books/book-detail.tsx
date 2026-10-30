"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Book } from "@/types";
import { Button } from "../ui/button";
import { ArrowDownToLine, Eye, EyeOff } from "lucide-react";
import { CollaboratorsDropdown } from "./collaborators-dropdown";
import { FavouriteButton } from "../Favourites/favourite-button";

function Description({ description }: { description: string | null }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="flex flex-col px-4 py-5 gap-5">
      <p
        className={`w-full min-w-0 text-balance ${expanded ? "line-clamp-none" : "line-clamp-4"} first-letter:float-left first-letter:font-serif first-letter:mr-1 first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.75]`}
      >
        {description}
      </p>

      <Button
        variant="outline"
        size="xs"
        className="w-fit self-start rounded-full"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <EyeOff></EyeOff> : <Eye></Eye>}

        {expanded ? "Show less" : "Show more"}
      </Button>
    </div>
  );
}

export function BookDetail({
  book,
  initialFavourited = false,
}: {
  book: Book;
  initialFavourited?: boolean;
}) {
  return (
    <Card className="flex flex-col p-0 gap-0 overflow-hidden sm:flex-row rounded-sm">
      {/*Cover*/}
      <div className="flex flex-col w-full p-4 gap-2 min-w-40 max-w-56">
        {book.mdCoverImageUrl && (
          <img
            src={book.mdCoverImageUrl}
            alt={book.title}
            className="block h-auto w-full rounded-sm overflow-hidden"
          />
        )}
        <Button size="xl" variant="default" className="w-full gap-2">
          <ArrowDownToLine data-icon="inline-start" />
          Download <span className="text-background/50">.epub</span>
        </Button>
        <FavouriteButton
          bookId={book.id}
          name={book.title}
          initialFavourited={initialFavourited}
          labeled
        />
      </div>
      {/*Details*/}
      <div className="flex-1 min-w-0 border-l">
        <div className="flex p-4 gap-2 flex-col border-b">
          <h6 className=" font-sans text-foreground/80 text-sm pt-1 pb-3">
            Last edited: {new Date(book.createdAt).toDateString()}
          </h6>
          <h1 className="w-full min-w-0 line-clamp-2 ps-[0.1em] font-eb-garamond font-medium leading-14 text-5xl tracking-normal wrap-break-words">
            {book.title}
          </h1>
          <div className="h-0"></div>
          <CollaboratorsDropdown contributors={book.contributors} />
        </div>
        <Description description={book.description} />
      </div>
    </Card>
  );
}
