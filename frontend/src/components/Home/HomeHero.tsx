"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { requestSearchFocus } from "@/components/search/search-store";
import { buildSearchHref } from "@/lib/search/url-params";

const HERO_WORDS = {
  Poem: "Poetry",
  Adventure: "Action & Adventure",
  Mystery: "Mystery & Crime",
  Romance: "Romance Literatures",
  Epic: "Fiction & Novels",
  Biography: "Biography & Memoir",
  Fantasy: "Science Fiction & Fantasy",
  Classic: "Classics",
} as const;

const WORDS = Object.keys(HERO_WORDS) as (keyof typeof HERO_WORDS)[];
const HERO_BG_URL =
  "https://images.unsplash.com/photo-1694730750153-8b66cf3dd014?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D";

export default function HomeHero() {
  const [index, setIndex] = useState(0);
  const [display, setDisplay] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [showCursor, setShowCursor] = useState(true);

  const [loaded, setLoaded] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Trigger staggered entry animations
  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 80);
    return () => clearTimeout(timer);
  }, []);

  // Blinking cursor
  useEffect(() => {
    const blink = setInterval(() => setShowCursor((s) => !s), 600);
    return () => clearInterval(blink);
  }, []);

  // Typewriter effect
  useEffect(() => {
    const word = WORDS[index];
    const isComplete = !deleting && display === word;
    const isEmpty = deleting && display === "";

    const delay = isComplete
      ? 900
      : isEmpty
        ? 300
        : deleting
          ? 60 + Math.random() * 40
          : 110 + Math.random() * 60;

    const timer = setTimeout(() => {
      if (isComplete) {
        setDeleting(true);
      } else if (isEmpty) {
        setDeleting(false);
        setIndex((prev) => (prev + 1) % WORDS.length);
      } else {
        setDisplay((prev) => word.slice(0, prev.length + (deleting ? -1 : 1)));
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [display, deleting, index]);

  const genreHref = buildSearchHref({
    query: "",
    category: "Books",
    order: "Relevance",
    domainValues: [],
    genreValues: [HERO_WORDS[WORDS[index]]],
    topicValues: [],
    langCodeValues: [],
  });

  return (
    <section className="dark relative min-h-[85vh] w-full overflow-hidden">
      <img
        src={HERO_BG_URL}
        alt="Hero background"
        fetchPriority="high"
        loading="eager"
        className="absolute inset-0 h-full w-full object-cover object-center -z-10"
      />
      {/* Background overlays */}
      <div className="absolute inset-0 bg-linear-to-b from-background/70 via-background/80 to-background/95" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,color-mix(in_oklch,var(--foreground)_6%,transparent),transparent_70%)]" />

      <div className="relative z-10 flex min-h-[85vh] flex-col items-center justify-center px-8 md:px-16 lg:px-24 xl:px-32 text-center">
        <div className="max-w-[90vw] md:max-w-5xl mx-auto">
          {/* Overline */}
          <p
            className={`mb-6 font-sans text-xs font-medium uppercase tracking-[0.3em] text-primary transition-all duration-700 ease-out ${
              loaded ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            } motion-reduce:transition-none motion-reduce:translate-y-0 motion-reduce:opacity-100`}
          >
            A space for readers &amp; thinkers
          </p>

          {/* Heading */}
          <h1
            className={`text-[clamp(3rem,8vw,7.5rem)] font-medium leading-[0.95] tracking-[-0.03em] text-foreground transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] delay-150 ${
              loaded ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            } motion-reduce:transition-none motion-reduce:translate-y-0 motion-reduce:opacity-100`}
            style={{
              fontFamily: "var(--font-eb-garamond), var(--font-serif)",
            }}
          >
            Discover your next
            <br />
            favourite{" "}
            <span className="relative inline-block text-primary italic">
              <Link
                href={
                  mounted
                    ? genreHref
                    : buildSearchHref({
                        query: "",
                        category: "Books",
                        order: "Relevance",
                        domainValues: [],
                        genreValues: ["Poetry"],
                        topicValues: [],
                        langCodeValues: [],
                      })
                }
                aria-label={
                  mounted
                    ? `Search ${HERO_WORDS[WORDS[index]]}`
                    : "Search Poetry"
                }
                suppressHydrationWarning
                className="underline decoration-primary/60 decoration-[2.5px] underline-offset-[0.2em]"
              >
                {mounted ? display : ""}
              </Link>
              <span
                className={`ml-1 inline-block h-[0.6em] w-[0.05em] align-baseline bg-primary transition-opacity duration-75 ${
                  showCursor ? "opacity-100" : "opacity-0"
                }`}
              />
            </span>
          </h1>

          {/* CTA Buttons */}
          <div
            className={`mt-15 flex justify-center gap-4 transition-all duration-700 ease-out delay-500 ${
              loaded ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
            } motion-reduce:transition-none motion-reduce:translate-y-0 motion-reduce:opacity-100`}
          >
            <Button
              variant="default"
              size="xl"
              onClick={() => requestSearchFocus("Books")}
            >
              Browse books
            </Button>
            <Button
              variant="secondary"
              size="xl"
              onClick={() => (window.location.href = "/discussions")}
            >
              Join a discussion
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
