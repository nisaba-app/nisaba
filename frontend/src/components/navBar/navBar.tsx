import * as React from "react";
import { NAV_BAR_BASE_CLASS } from "./navBar.styles";
import {
  NavBarMobile,
  NavBarTablet,
  NavBarDesktop,
} from "./navBar.components";
import { cn } from "../../lib/utils";

export type NavBarProps = React.HTMLAttributes<HTMLElement>;

export const NavBar = React.forwardRef<HTMLElement, NavBarProps>(
  ({ className, ...props }, ref) => {
    return (
      <nav
        ref={ref}
        aria-label="Primary"
        className={cn(NAV_BAR_BASE_CLASS, "px-0 py-0", className)}
        {...props}
      >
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
    );
  },
);
NavBar.displayName = "NavBar";
