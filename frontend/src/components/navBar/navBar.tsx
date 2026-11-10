"use client";
import * as React from "react";
import { NAV_BAR_BASE_CLASS } from "./navBar.styles";
import { NavBarMobile, NavBarTablet, NavBarDesktop } from "./navBar.components";
import { SearchProvider } from "../search/search-store";
import { SearchBackdrop } from "../search/SearchBackdrop";
import { cn } from "../../lib/utils";

export type NavBarProps = React.HTMLAttributes<HTMLElement>;

export const NavBar = () => {
  return (
    <SearchProvider>
      <nav aria-label="Primary" className={cn(NAV_BAR_BASE_CLASS, "px-0 py-0")}>
        <div className="phone:block tablet:hidden desktop:hidden w-full">
          <NavBarMobile />
        </div>
        <div className="phone:hidden tablet:block desktop:hidden w-full">
          <NavBarTablet />
        </div>
        <div className="phone:hidden tablet:hidden desktop:block w-full">
          <NavBarDesktop />
        </div>
      </nav>
      {/* Outside `<nav>` so the `z-50` navbar and its dropdown stay above it. */}
      <SearchBackdrop />
    </SearchProvider>
  );
};
NavBar.displayName = "NavBar";
