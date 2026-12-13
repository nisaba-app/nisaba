import Footer from "@/components/Footer/footer";
import { NavBar } from "@/components/NavBar/nav-bar";
import BackNavigation from "@/components/Navigation/back-navigation";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: {
    template: `%s | ${process.env.NEXT_PUBLIC_PAGE_TITLE}`,
    default: process.env.NEXT_PUBLIC_PAGE_TITLE!,
  },
  description:
    "A social network where readers connect, discover books, share reviews and join the conversation.",
};

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-100 focus:rounded-sm focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
      >
        Skip to content
      </a>
      <NavBar />
      <main
        id="content"
        tabIndex={-1}
        className="shrink-0 grow w-full focus:outline-none"
      >
        <div className="pt-(--header-height) pb-10 w-full max-w-6xl mx-auto px-6 phone:px-2 flex flex-col gap-3">
          <div className="hidden md:block">
            <BackNavigation />
          </div>
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
