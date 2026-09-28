"use client";
import * as React from "react";
import { Search, X, User } from "lucide-react";
import { cn } from "../../lib/utils";
import { Logo } from "../logo/logo";
import { Button } from "../ui/button";
import { BookSearch } from "../search/search";
import { NAV_BAR_BASE_CLASS } from "./navBar.styles";
import { Session } from "better-auth";
import AuthPopover from "../Auth/AuthPopover";

//export type NavBarSubProps = React.HTMLAttributes<HTMLElement>;

export const NavBarMobile = ({
  session,
  isPending,
}: {
  session: Session;
  isPending: boolean;
}) => {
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
            {!session && !isPending && <AuthPopover />}
            <Button variant="default" size="icon-xl" aria-label="Profile">
              <User className="size-4" />
            </Button>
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

export const NavBarTablet = ({
  session,
  isPending,
}: {
  session: Session;
  isPending: boolean;
}) => {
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
            {!session && !isPending && <AuthPopover />}
            <Button variant="default" size="icon-xl" aria-label="Profile">
              <User className="size-4" />
            </Button>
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

export const NavBarDesktop = ({
  session,
  isPending,
}: {
  session: Session;
  isPending: boolean;
}) => {
  return (
    <nav
      // ref={ref}
      data-variant="desktop"
      data-viewport="desktop"
      className={cn(NAV_BAR_BASE_CLASS)}
      // {...props}
    >
      <div className="flex items-center">
        <Logo />
      </div>
      <div className="flex min-w-0 flex-1 items-center justify-center">
        <BookSearch className="flex min-w-0 flex-1 items-center justify-center" />
      </div>
      {!session && !isPending && <AuthPopover />}
      <div className="flex items-center">
        <Button size="xl" className="rounded-sm">
          Sign in
        </Button>
      </div>
    </nav>
  );
};
NavBarDesktop.displayName = "NavBarDesktop";
