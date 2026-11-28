"use client";

import { type ReactNode } from "react";
import { ExpandableText } from "@/components/ui/expandable-text";

/** Biography prose, using the shared two-line expandable text block. */
export function BiographyDescription({ children }: { children: ReactNode }) {
  return (
    <ExpandableText contentClassName="text-sm leading-5 text-foreground">
      {children}
    </ExpandableText>
  );
}
