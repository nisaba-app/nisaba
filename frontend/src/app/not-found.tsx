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
      <NavBar />
      <main className="shrink-0 grow pt-(--header-height) pb-10 w-full max-w-6xl mx-auto px-6 phone:px-2 flex flex-col gap-3">
        <BackNavigation />

        <div className="relative shrink-0 grow flex w-full h-full items-center justify-center">
          <p
            className="absolute top-1/2 w-full text-center text-[40vh] leading-0 font-serif text-muted-foreground/10"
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
              <ItemTitle>Not found</ItemTitle>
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
