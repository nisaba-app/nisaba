"use client";
import * as React from "react";
import { NAV_BAR_BASE_CLASS } from "./navBar.styles";
import { NavBarMobile, NavBarTablet, NavBarDesktop } from "./navBar.components";
import { SearchProvider } from "../search/search-store";
import { cn } from "../../lib/utils";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export type NavBarProps = React.HTMLAttributes<HTMLElement>;

export const NavBar = () => {
  const router = useRouter();
  const {
    data: session,
    isPending, //loading state
    error, //error object
    refetch, //refetch the session
  } = authClient.useSession();
  return (
    <nav
      // ref={ref}
      aria-label="Primary"
      className={cn(NAV_BAR_BASE_CLASS, "px-0 py-0")}
      // {...props}
    >
      <SearchProvider>
        <div className="phone:block tablet:hidden desktop:hidden w-full">
          <NavBarMobile isPending={isPending} session={session} />
        </div>
        <div className="phone:hidden tablet:block desktop:hidden w-full">
          <NavBarTablet isPending={isPending} session={session} />
        </div>
        <div className="phone:hidden tablet:hidden desktop:block w-full">
          <NavBarDesktop isPending={isPending} session={session} />
        </div>
      </SearchProvider>
    </nav>
  );
};
NavBar.displayName = "NavBar";
