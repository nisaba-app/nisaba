import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Truncate to at most `max` chars on a word boundary (for meta descriptions). */
export function truncateText(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

export async function delay(ms: number = 1000) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function formatDate(iso: Date | string) {
  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
  }).format(new Date(iso));
}

// Rendering through the machine's local timezone makes the server and the
// browser disagree during hydration, so dates rendered through this
export function formatDateUTC(iso: Date | string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

const MINUTE = 1000 * 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

function getValueAndUnit(time: number): [number, Intl.RelativeTimeFormatUnit] {
  const absTime = Math.abs(time);
  if (absTime < HOUR - MINUTE) return [Math.round(time / MINUTE), "minute"];
  else if (absTime < DAY) return [Math.round(time / HOUR), "hour"];
  else if (absTime < WEEK) return [Math.round(time / DAY), "day"];
  else if (absTime < MONTH) return [Math.round(time / WEEK), "week"];
  else if (absTime < YEAR) return [Math.round(time / MONTH), "month"];
  return [Math.round(time / YEAR), "year"];
}

export function formatRelativeDate(date: Date | string) {
  if (!date) return "";
  try {
    const created = new Date(date).getTime();
    const now = Date.now();
    const diff = created - now;
    const [value, time] = getValueAndUnit(diff);
    return new Intl.RelativeTimeFormat("en", {
      numeric: "auto",
      style: "narrow",
    }).format(value, time);
  } catch (error) {
    return "";
  }
}
