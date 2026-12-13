"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { requestSearchFocus } from "@/components/Search/search-store";
import { buildSearchHref, type SearchUrlState } from "@/lib/search/url-params";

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
const FIRST_WORD = WORDS[0];
const SEARCH_STATE: SearchUrlState = {
  query: "",
  category: "Books",
  order: "Relevance",
  domainValues: [],
  genreValues: [],
  topicValues: [],
  langCodeValues: [],
};

export default function HomeHero() {
  const [index, setIndex] = useState(0);
  const [display, setDisplay] = useState<string>(FIRST_WORD);
  const [deleting, setDeleting] = useState(false);
  const [loaded, setLoaded] = useState(false);
  // Freeze the rotating word while the user interacts with it, so its
  // link target cannot change underneath them.
  const [paused, setPaused] = useState(false);

  // Wait for a painted frame at the initial hidden state before flipping to
  // the visible state; otherwise fast hydration can skip the transitions.
  useEffect(() => {
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => setLoaded(true));
    });

    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, []);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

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
  }, [display, deleting, index, paused]);

  const genre = HERO_WORDS[WORDS[index]];
  const isWordComplete = !deleting && display === WORDS[index];
  const genreHref = buildSearchHref({
    ...SEARCH_STATE,
    genreValues: [genre],
  });

  const fadeIn =
    "transition-all duration-[400ms] ease-out motion-reduce:transition-none motion-reduce:translate-y-0 motion-reduce:opacity-100";

  return (
    <section className="relative isolate flex min-h-[90svh] w-full flex-col items-center justify-center gap-10 overflow-hidden px-6 text-center md:gap-16">
      {/* Fade the photo and its darkening veil as one layer so the background
          never flashes bright before the backdrop catches up. */}
      <div
        className={`absolute inset-0 -z-30 transition-opacity duration-500 ease-out motion-reduce:transition-none motion-reduce:opacity-100 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden="true"
      >
        <div className="hero-photo absolute inset-0 motion-reduce:animate-none" />
        <div className="hero-backdrop absolute inset-0" />
      </div>
      <div
        className={`hero-ring-decor pointer-events-none absolute left-1/2 top-1/2 -z-10 aspect-square w-[clamp(260px,31.15vw,598px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-hero-ring transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] delay-[300ms] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:scale-100 ${
          loaded ? "scale-100 opacity-100" : "scale-[0.78] opacity-0"
        }`}
        aria-hidden="true"
      />

      <div className="hero-copy relative z-10 mx-auto w-full max-w-[1200px]">
        <p
          className={`mb-[30px] font-sans text-xs font-medium uppercase tracking-[0.3em] text-hero-kicker ${fadeIn} delay-[300ms] ${
            loaded ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
        >
          A space for readers &amp; thinkers
        </p>

        <h1
          className={`hero-title font-eb-garamond text-[clamp(3rem,8vw,7.5rem)] font-medium leading-[0.95] tracking-[-0.03em] text-hero-foreground ${fadeIn} delay-[500ms] ${
            loaded ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          Discover your next
          <br />
          favourite{" "}
          <span className="relative inline-block text-hero-accent italic">
            <Link
              href={genreHref}
              aria-label={`Search ${genre}`}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              className="underline decoration-hero-accent decoration-[clamp(2px,0.156vw,3px)] underline-offset-[clamp(6px,0.625vw,12px)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hero-kicker"
            >
              {display}
            </Link>
            <span
              aria-hidden="true"
              className={`ml-1 inline-block h-[0.6em] w-[0.05em] align-baseline bg-hero-accent transition-opacity duration-75 ${
                !isWordComplete ? "opacity-100" : "opacity-0"
              }`}
            />
          </span>
        </h1>
      </div>

      <div
        className={`relative z-10 flex flex-col items-center justify-center gap-4 sm:flex-row ${fadeIn} delay-[700ms] ${
          loaded ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        }`}
      >
        <Button
          variant="default"
          size="xl"
          className="h-[60px] rounded-[4px] bg-hero-accent px-8 text-base font-semibold text-hero-primary-foreground hover:bg-hero-accent hover:brightness-95"
          onClick={() => requestSearchFocus("Books")}
        >
          Browse books
        </Button>
        <Button
          variant="secondary"
          size="xl"
          className="h-[60px] rounded-[4px] bg-hero-secondary px-8 text-base font-semibold text-hero-secondary-foreground hover:bg-hero-secondary hover:brightness-95"
          onClick={() => (window.location.href = "/discussions")}
        >
          Join a discussion
        </Button>
      </div>
    </section>
  );
}
