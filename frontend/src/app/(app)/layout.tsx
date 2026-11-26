import Footer from "@/components/Footer/footer";
import { NavBar } from "@/components/navBar/navBar";
import BackNavigation from "@/components/Navigation/back-navigation";
import { ResultsSearchPanel } from "@/components/search/ResultSearchPanel";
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
      <NavBar />
      <main className="shrink-0 grow w-full">
        <React.Suspense fallback={null}>
          <ResultsSearchPanel />
        </React.Suspense>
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
