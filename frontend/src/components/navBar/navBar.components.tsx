"use client";
import { MessageCircle, Search, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { Logo } from "../logo/logo";
import { Button } from "../ui/button";
import { BookSearch } from "../search/search";
import { useSearchStore } from "../search/search-store";
import { NAV_BAR_ACTIONS_CLASS, NAV_BAR_BASE_CLASS } from "./navBar.styles";
import NavAuthControl from "../Auth/NavAuthControl";
import { useChatDrawer } from "../Chat/ChatDrawer";
import { authClient } from "@/lib/auth-client";
import ModeToggle from "../theme/mode-toggle";
import { ResultsSearchPanel } from "../search/ResultSearchPanel";
import React from "react";
import { usePathname } from "next/navigation";
import { SEARCH_ROUTE } from "@/lib/search/url-params";

function MessagesButton() {
  const { data: session } = authClient.useSession();
  const { openDrawer, totalUnread } = useChatDrawer();
  if (!session) return null;
  return (
    <Button
      variant="secondary"
      size="icon-xl"
      aria-label={
        totalUnread > 0 ? `${totalUnread} unread messages` : "Open messages"
      }
      onClick={openDrawer}
      className="relative"
    >
      <MessageCircle className="size-4" />
      {totalUnread > 0 && (
        <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-xs leading-none font-semibold text-destructive-foreground">
          {totalUnread > 99 ? "99+" : totalUnread}
        </span>
      )}
    </Button>
  );
}

export const NavBarMobile = ({
  animateEntrance = false,
}: {
  animateEntrance?: boolean;
}) => {
  const { searchVisible, toggleSearch } = useSearchStore();
  return (
    <nav
      aria-label="Primary"
      data-variant="mobile"
      data-viewport="phone"
      className={cn(NAV_BAR_BASE_CLASS, animateEntrance && "navbar-enter")}
    >
      <div className="flex flex-col w-full">
        <div className="flex items-center w-full">
          <Logo variant="iconOnly" />
          <div className="flex-1 min-w-0" />
          <div className={NAV_BAR_ACTIONS_CLASS}>
            <Button
              data-search-root=""
              variant="secondary"
              size="icon-xl"
              aria-label={searchVisible ? "Close search" : "Open search"}
              onClick={toggleSearch}
            >
              {searchVisible ? (
                <X className="size-4" />
              ) : (
                <Search className="size-4" />
              )}
            </Button>
            <ModeToggle />
            <MessagesButton />
            <NavAuthControl />
          </div>
        </div>
        {searchVisible && (
          <div className="w-full pt-2">
            <BookSearch className="w-full" fullWidth />
          </div>
        )}
        <React.Suspense fallback={null}>
          <ResultsSearchPanel />
        </React.Suspense>
      </div>
    </nav>
  );
};

NavBarMobile.displayName = "NavBarMobile";

export const NavBarTablet = ({
  animateEntrance = false,
}: {
  animateEntrance?: boolean;
}) => {
  const { searchVisible, toggleSearch } = useSearchStore();
  return (
    <nav
      aria-label="Primary"
      data-variant="tablet"
      data-viewport="tablet"
      className={cn(NAV_BAR_BASE_CLASS, animateEntrance && "navbar-enter")}
    >
      <div className="flex flex-col w-full">
        <div className="flex items-center w-full">
          <Logo />
          <div className="flex-1 min-w-0" />
          <div className={NAV_BAR_ACTIONS_CLASS}>
            <Button
              data-search-root=""
              variant="secondary"
              size="icon-xl"
              aria-label={searchVisible ? "Close search" : "Open search"}
              onClick={toggleSearch}
            >
              {searchVisible ? (
                <X className="size-4" />
              ) : (
                <Search className="size-4" />
              )}
            </Button>
            <ModeToggle />
            <MessagesButton />
            <NavAuthControl />
          </div>
        </div>
        {searchVisible && (
          <div className="w-full pt-2">
            <BookSearch className="w-full" fullWidth />
          </div>
        )}
        <React.Suspense fallback={null}>
          <ResultsSearchPanel />
        </React.Suspense>
      </div>
    </nav>
  );
};
NavBarTablet.displayName = "NavBarTablet";

export const NavBarDesktop = ({
  animateEntrance = false,
}: {
  animateEntrance?: boolean;
}) => {
  const some = { searchPanel: false };
  const pathName = usePathname();
  const searchPanel: boolean = false;

  if (pathName.startsWith(SEARCH_ROUTE)) {
    some.searchPanel = true;
  }

  return (
    <nav
      aria-label="Primary"
      data-variant="desktop"
      data-viewport="desktop"
      className={cn(
        NAV_BAR_BASE_CLASS,
        animateEntrance && "navbar-enter",
        "grid grid-cols-[minmax(0,var(--nav-side))_auto_minmax(0,var(--nav-side))] justify-normal",
      )}
    >
      <div className="flex min-w-0 items-center">
        <Logo />
      </div>
      <div className="flex min-w-0 items-center justify-center">
        <BookSearch className="flex min-w-0 flex-1 items-center justify-center" />
      </div>
      <div className={cn(NAV_BAR_ACTIONS_CLASS, "min-w-0 justify-end")}>
        <ModeToggle />
        <MessagesButton />
        <NavAuthControl />
      </div>
      {some.searchPanel ? (
        <div className="flex flex-col w-full col-start-2">
          <React.Suspense fallback={null}>
            <ResultsSearchPanel />
          </React.Suspense>
        </div>
      ) : null}
    </nav>
  );
};
NavBarDesktop.displayName = "NavBarDesktop";
