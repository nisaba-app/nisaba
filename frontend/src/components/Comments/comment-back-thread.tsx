"use client";

import { buttonVariants } from "@/components/ui/button";
import { CircleChevronLeft } from "lucide-react";
import Link from "next/link";
import { useCreateQuery } from "@/lib/hooks/use-create-query";
import { TreeLine } from "./comment-tree-lines";

export default function CommentBackToThread() {
  const { href } = useCreateQuery("at");

  return (
    <div className="flex items-center gap-1 text-muted-foreground/75 relative z-10">
      <TreeLine className="top-6 -bottom-4 left-4" />
      <Link
        href={href}
        className={buttonVariants({ variant: "ghost", size: "icon" })}
      >
        <CircleChevronLeft className="bg-background rounded-full" />
      </Link>
      <Link href={href} className="text-sm">
        Back to main thread
      </Link>
    </div>
  );
}
