export type NavBarVariant = "mobile" | "tablet" | "desktop";

export function NavBarMobile() {
  return <nav data-variant="mobile" data-viewport="phone" />;
}

export function NavBarTablet() {
  return <nav data-variant="tablet" data-viewport="tablet" />;
}

export function NavBarDesktop() {
  return <nav data-variant="desktop" data-viewport="desktop" />;
}
