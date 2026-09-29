"use client";
import * as React from "react";
import { Search, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { Logo } from "../logo/logo";
import { Button } from "../ui/button";
import { BookSearch } from "../search/search";
import { NAV_BAR_BASE_CLASS } from "./navBar.styles";
import type { AuthSession } from "@/lib/auth-client";
import NavAuthControl from "../Auth/NavAuthControl";

type NavBarAuthProps = {
  session: AuthSession | null;
  isPending: boolean;
};

//export type NavBarSubProps = React.HTMLAttributes<HTMLElement>;

export const NavBarMobile = ({ session, isPending }: NavBarAuthProps) => {
  const [searchOpen, setSearchOpen] = React.useState(false);
  const toggleButtonRef = React.useRef<HTMLButtonElement>(null);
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
              ref={toggleButtonRef}
              variant="secondary"
              size="icon-xl"
              aria-label={searchOpen ? "Close search" : "Open search"}
              onClick={() => setSearchOpen((v) => !v)}
            >
              {searchOpen ? (
                <X className="size-4" />
              ) : (
                <Search className="size-4" />
              )}
            </Button>
            <NavAuthControl session={session} isPending={isPending} />
          </div>
        </div>
        {searchOpen && (
          <div className="w-full pt-2">
            <BookSearch
              className="w-full"
              fullWidth
              onClose={() => setSearchOpen(false)}
              toggleButtonRef={toggleButtonRef}
            />
          </div>
        )}
      </div>
    </nav>
  );
};

NavBarMobile.displayName = "NavBarMobile";

export const NavBarTablet = ({ session, isPending }: NavBarAuthProps) => {
  const [searchOpen, setSearchOpen] = React.useState(false);
  const toggleButtonRef = React.useRef<HTMLButtonElement>(null);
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
              ref={toggleButtonRef}
              variant="secondary"
              size="icon-xl"
              aria-label={searchOpen ? "Close search" : "Open search"}
              onClick={() => setSearchOpen((v) => !v)}
            >
              {searchOpen ? (
                <X className="size-4" />
              ) : (
                <Search className="size-4" />
              )}
            </Button>
            <NavAuthControl session={session} isPending={isPending} />
          </div>
        </div>
        {searchOpen && (
          <div className="w-full pt-2">
            <BookSearch
              className="w-full"
              fullWidth
              onClose={() => setSearchOpen(false)}
              toggleButtonRef={toggleButtonRef}
            />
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
