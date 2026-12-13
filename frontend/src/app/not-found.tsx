import { NavBar } from "@/components/NavBar/nav-bar";

import { FileQuestionMark } from "lucide-react";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import Footer from "@/components/Footer/footer";
import BackNavigation from "@/components/Navigation/back-navigation";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-100 focus:rounded-sm focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
      >
        Skip to content
      </a>
      <NavBar />
      <main
        id="content"
        tabIndex={-1}
        className="shrink-0 grow pt-(--header-height) pb-10 w-full max-w-6xl mx-auto px-6 phone:px-2 flex flex-col gap-3 focus:outline-none"
      >
        <BackNavigation />

        <div className="relative shrink-0 grow flex w-full h-full max-w-full overflow-hidden items-center justify-center">
          <p
            className="absolute top-1/2 w-full max-w-full overflow-hidden text-center text-[40vh] leading-0 font-serif text-muted-foreground/10"
            aria-hidden="true"
          >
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
              <ItemTitle>
                <h1>Not found</h1>
              </ItemTitle>
              <ItemDescription>
                Could not find the requested resource
              </ItemDescription>
            </ItemContent>
          </Item>
        </div>
      </main>
      <Footer />
    </div>
  );
}
