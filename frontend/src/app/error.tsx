"use client";

import { NavBar } from "@/components/NavBar/nav-bar";
import { TriangleAlert } from "lucide-react";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import Footer from "@/components/Footer/footer";
import BackNavigation from "@/components/Navigation/back-navigation";

export default function ErrorPage({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : String(error);
  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <main className="shrink-0 grow pt-(--header-height) pb-10 w-full max-w-6xl mx-auto px-6 phone:px-2 flex flex-col gap-3">
        <BackNavigation />

        <div className="relative shrink-0 grow flex w-full h-full items-center justify-center">
          <Item
            variant="outline"
            className="max-w-lg text-destructive border-destructive"
          >
            <ItemMedia variant="icon">
              <TriangleAlert />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Something went wrong!</ItemTitle>
              <ItemDescription>
                {message ? message : "Unknown error"}
              </ItemDescription>
            </ItemContent>
          </Item>
        </div>
      </main>
      <Footer />
    </div>
  );
}
