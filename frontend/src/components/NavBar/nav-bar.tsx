"use client";
import {
  NavBarMobile,
  NavBarTablet,
  NavBarDesktop,
} from "./nav-bar-components";
import { SearchProvider } from "../Search/search-store";
import { SearchBackdrop } from "../Search/search-backdrop";

export interface NavBarProps {
  animateEntrance?: boolean;
}

export const NavBar = ({ animateEntrance = false }: NavBarProps) => {
  return (
    <SearchProvider>
      <div className="phone:block tablet:hidden desktop:hidden w-full">
        <NavBarMobile animateEntrance={animateEntrance} />
      </div>
      <div className="phone:hidden tablet:block desktop:hidden w-full">
        <NavBarTablet animateEntrance={animateEntrance} />
      </div>
      <div className="phone:hidden tablet:hidden desktop:block w-full">
        <NavBarDesktop animateEntrance={animateEntrance} />
      </div>
      {/* Outside the navbars so `z-50` and their dropdown stay above it. */}
      <SearchBackdrop />
    </SearchProvider>
  );
};
NavBar.displayName = "NavBar";
