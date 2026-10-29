"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Book } from "@/types";
import { H1, H6 } from "../Headings/headings";
import { Button } from "../ui/button";
import { ArrowDownToLine } from "lucide-react";
import { Toggle } from "../ui/toggle";

export function BookDetail(book: Book) {
  //TODO: remove the any type and use the Book type instead
  return (
    <Card className="flex flex-col gap-5 overflow-hidden p-4 sm:flex-row rounded-sm">
      {/*Cover*/}
      <div className="w-full min-w-40 max-w-56">
        {book.mdCoverImageUrl && (
          <img
            src={book.mdCoverImageUrl}
            alt={book.title}
            className="block h-auto w-full rounded-sm overflow-hidden"
          />
        )}
      </div>
      {/*Details*/}
      <div className="flex-1 min-w-0">
        <H6 variant="sans" className="text-foreground/80 text-sm">
          Last edited: {new Date(book.createdAt).toDateString()}
        </H6>
        <H1
          variant="serif"
          size="4xl"
          className="w-full min-w-0 line-clamp-2  wrap-break-words"
        >
          {book.title}
        </H1>
        <Button>
          <ArrowDownToLine data-icon="inline-start" />
          Download <span className="text-background/50">.epub</span>
        </Button>
        {/* Add favourite toggle used in books results /search page */}
        <p className="w-full min-w-0  line-clamp-3 first-letter:float first-letter:font-serif first-letter:mr-0 first-letter:text-6xl first-letter:font-bold">
          {book.description}
        </p>
      </div>
    </Card>
  );
}
