import { Logo } from "../logo/logo";
import { Button } from "../ui/button";
import { BookSearch } from "../search/search";
import {
  NavBarMobile,
  NavBarTablet,
  NavBarDesktop,
} from "./navBar.variants";

export type { NavBarVariant } from "./navBar.variants";
export { NavBarMobile, NavBarTablet, NavBarDesktop } from "./navBar.variants";

export function NavBar() {
  return (
    <nav
      aria-label="Primary"
      className="sticky top-0 z-50 col-start-1 row-start-1 self-start flex w-full items-center justify-between gap-4 px-2 py-2 bg-white rounded-sm"
    >
      <div className="flex items-center">
        <Logo />
      </div>
      <div className="flex min-w-0 flex-1 items-center justify-center">
        <BookSearch className="flex w-full items-center justify-center" />
      </div>
      <div className="flex items-center">
        <Button>Primary</Button>
      </div>
      <div className="phone:block tablet:hidden desktop:hidden">
        <NavBarMobile />
      </div>
      <div className="phone:hidden tablet:block desktop:hidden">
        <NavBarTablet />
      </div>
      <div className="phone:hidden tablet:hidden desktop:block">
        <NavBarDesktop />
      </div>
    </nav>
  );
}
