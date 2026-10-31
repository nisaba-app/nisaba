"use client";
import { Search, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { Logo } from "../logo/logo";
import { Button } from "../ui/button";
import { BookSearch } from "../search/search";
import { useSearchStore } from "../search/search-store";
import { NAV_BAR_BASE_CLASS } from "./navBar.styles";
import NavAuthControl from "../Auth/NavAuthControl";
import { Session } from "@/lib/auth-client";

type NavBarAuthProps = {
  session: Session | null;
  isPending: boolean;
};

export const NavBarMobile = ({ session, isPending }: NavBarAuthProps) => {
  const { searchVisible, toggleSearch } = useSearchStore();
  return (
    <nav
      //ref={ref}
      data-variant="mobile"
      data-viewport="phone"
      className={cn(NAV_BAR_BASE_CLASS)}
      //{...props}
    >
      <div className="flex flex-col w-full">
        <div className="flex items-center w-full">
          <Logo variant="iconOnly" />
          <div className="flex-1 min-w-0" />
          <div className="flex items-center float-right gap-2">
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
            <NavAuthControl session={session} isPending={isPending} />
          </div>
        </div>
        {searchVisible && (
          <div className="w-full pt-2">
            <BookSearch className="w-full" fullWidth />
          </div>
        )}
      </div>
    </nav>
  );
};

NavBarMobile.displayName = "NavBarMobile";

export const NavBarTablet = ({ session, isPending }: NavBarAuthProps) => {
  const { searchVisible, toggleSearch } = useSearchStore();
  return (
    <nav
      // ref={ref}
      data-variant="tablet"
      data-viewport="tablet"
      className={cn(NAV_BAR_BASE_CLASS)}
      // {...props}
    >
      <div className="flex flex-col w-full">
        <div className="flex items-center w-full">
          <Logo />
          <div className="flex-1 min-w-0" />
          <div className="flex items-center float-right gap-2">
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
            <NavAuthControl session={session} isPending={isPending} />
          </div>
        </div>
        {searchVisible && (
          <div className="w-full pt-2">
            <BookSearch className="w-full" fullWidth />
          </div>
        )}
      </div>
    </nav>
  );
};
NavBarTablet.displayName = "NavBarTablet";

export const NavBarDesktop = ({ session, isPending }: NavBarAuthProps) => {
  return (
    <nav
      // ref={ref}
      data-variant="desktop"
      data-viewport="desktop"
      className={cn(
        NAV_BAR_BASE_CLASS,
        "grid grid-cols-[minmax(0,var(--nav-side))_auto_minmax(0,var(--nav-side))] justify-normal",
      )}
      // {...props}
    >
      <div className="flex min-w-0 items-center">
        <Logo />
      </div>
      <div className="flex min-w-0 items-center justify-center">
        <BookSearch className="flex min-w-0 flex-1 items-center justify-center" />
      </div>
      <div className="flex min-w-0 items-center justify-end">
        <NavAuthControl session={session} isPending={isPending} />
      </div>
    </nav>
  );
};
NavBarDesktop.displayName = "NavBarDesktop";
