/**
 * Multi-day Journeys — programs built from existing sessions.
 *
 * A journey is an ordered list of session IDs.  The app tracks which
 * days the user has completed in localStorage and surfaces the next
 * locked day on the landing.
 */

import type { Session } from "./sessions";
import { SESSIONS } from "./sessions";

export interface JourneyDay {
  day: number;
  sessionId: string;
  /** A short teaser shown on the journey card for that day */
  teaser: string;
  teaserEn?: string;
}

export interface Journey {
  id: string;
  name: string;
  nameEn?: string;
  subtitle: string;
  subtitleEn?: string;
  icon: string;
  /** Accent color for the journey card */
  color: string;
  /** Hero gradient (tailwind) — e.g. "from-[#1d5770] to-[#0c4a6e]" */
  gradient: string;
  /** Cover image/video URL (short 15s loop preferred) */
  coverVideo?: string;
  coverImage: string;
  description: string;
  descriptionEn?: string;
  days: JourneyDay[];
}

/* ─────────────────────────────────────────────────────────
   Three journeys — each an ordered 5-14 day program
   ───────────────────────────────────────────────────────── */

export const JOURNEYS: Journey[] = [
  {
    id: "red-sea-7",
    name: "7 أيام مع البحر الأحمر",
    nameEn: "7 Days with the Red Sea",
    subtitle: "برنامج للمبتدئين — أسبوع كامل",
    subtitleEn: "Beginner program — one full week",
    icon: "🌊",
    color: "#3aa0c7",
    gradient: "from-[#1d5770] via-[#2d7d94] to-[#0c4a6e]",
    coverImage:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80",
    description:
      "كل يوم 5-12 دقيقة. هنبدأ بسيط وهنكبّر ببطء. نهاية الأسبوع هتحس بتغيير حقيقي.",
    descriptionEn:
      "5-12 minutes a day. We start simple and build slowly. By the end of the week, you should feel a real shift.",
    days: [
      { day: 1, sessionId: "quick-calm", teaser: "أول لقاء مع نفسك", teaserEn: "First meeting with yourself" },
      { day: 2, sessionId: "gratitude", teaser: "الشكر بيفتح اليوم", teaserEn: "Gratitude opens the day" },
      { day: 3, sessionId: "box-focus", teaser: "تركيز المربع", teaserEn: "Box focus" },
      { day: 4, sessionId: "body-scan", teaser: "جسمك بيحكي", teaserEn: "Your body speaks" },
      { day: 5, sessionId: "beach-visualization", teaser: "رحلة لسفاجا", teaserEn: "A journey to Safaga" },
      { day: 6, sessionId: "anxiety-release", teaser: "قول للقلق إنك آمن", teaserEn: "Tell anxiety you are safe" },
      { day: 7, sessionId: "deep-relax", teaser: "احتفال — نص ساعة ليك", teaserEn: "Celebration — half an hour for you" },
    ],
  },
  {
    id: "siwa-calm-5",
    name: "5 ليالي في سيوة",
    nameEn: "5 Nights in Siwa",
    subtitle: "للقلق والتوتر المزمن",
    subtitleEn: "For chronic anxiety and stress",
    icon: "🏜️",
    color: "#d97706",
    gradient: "from-[#78350f] via-[#92400e] to-[#451a03]",
    coverImage:
      "https://images.unsplash.com/photo-1533158307587-828f0a4ef4a8?w=1200&q=80",
    description:
      "خمس ليالي مع صمت الصحراء. كل جلسة أعمق من اللي قبلها.",
    descriptionEn:
      "Five nights with desert silence. Each session goes deeper than the one before.",
    days: [
      { day: 1, sessionId: "quick-calm", teaser: "التحضير", teaserEn: "Preparation" },
      { day: 2, sessionId: "anxiety-release", teaser: "إطلاق التوتر", teaserEn: "Release tension" },
      { day: 3, sessionId: "body-scan", teaser: "Body scan طويل", teaserEn: "Long body scan" },
      { day: 4, sessionId: "desert-silence", teaser: "صمت عميق", teaserEn: "Deep silence" },
      { day: 5, sessionId: "desert-silence", teaser: "مرة كمان — أعمق", teaserEn: "Again — deeper" },
    ],
  },
  {
    id: "sleep-14",
    name: "14 ليلة للنوم الهادي",
    nameEn: "14 Nights of Calm Sleep",
    subtitle: "للأرق المزمن",
    subtitleEn: "For chronic insomnia",
    icon: "🌙",
    color: "#6366f1",
    gradient: "from-[#312e81] via-[#1e1b4b] to-[#0a0f2b]",
    coverImage:
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&q=80",
    description:
      "أسبوعين كاملة. 10 دقايق قبل النوم كل ليلة. جسمك هيتعلّم يخلد للنوم تلقائياً.",
    descriptionEn:
      "Two full weeks. Ten minutes before sleep each night. Your body learns how to settle automatically.",
    days: [
      { day: 1, sessionId: "quick-calm", teaser: "تمهيد", teaserEn: "Warm-up" },
      { day: 2, sessionId: "sleep-478", teaser: "تقنية 4-7-8", teaserEn: "The 4-7-8 technique" },
      { day: 3, sessionId: "sleep-478", teaser: "تعميق", teaserEn: "Deepening" },
      { day: 4, sessionId: "body-scan", teaser: "مسح الجسم", teaserEn: "Body scan" },
      { day: 5, sessionId: "sleep-478", teaser: "4-7-8 مرة تالتة", teaserEn: "4-7-8, third time" },
      { day: 6, sessionId: "beach-visualization", teaser: "شاطئ هادي", teaserEn: "A quiet beach" },
      { day: 7, sessionId: "sleep-478", teaser: "نهاية الأسبوع", teaserEn: "End of week" },
      { day: 8, sessionId: "body-scan", teaser: "Body scan ليلي", teaserEn: "Night body scan" },
      { day: 9, sessionId: "sleep-478", teaser: "4-7-8 مستمر", teaserEn: "Continuing 4-7-8" },
      { day: 10, sessionId: "desert-silence", teaser: "صمت عميق", teaserEn: "Deep silence" },
      { day: 11, sessionId: "sleep-478", teaser: "استمرار", teaserEn: "Continue" },
      { day: 12, sessionId: "body-scan", teaser: "مسح عميق", teaserEn: "Deep scan" },
      { day: 13, sessionId: "sleep-478", teaser: "قبل الأخير", teaserEn: "Almost there" },
      { day: 14, sessionId: "deep-relax", teaser: "ختام — استرخاء كامل", teaserEn: "Closing — full relaxation" },
    ],
  },
];

export function localizeJourney(journey: Journey, locale: "ar" | "en"): Journey {
  if (locale !== "en") return journey;
  return {
    ...journey,
    name: journey.nameEn ?? journey.name,
    subtitle: journey.subtitleEn ?? journey.subtitle,
    description: journey.descriptionEn ?? journey.description,
    days: journey.days.map((day) => ({
      ...day,
      teaser: day.teaserEn ?? day.teaser,
    })),
  };
}

export function getJourney(id: string): Journey | null {
  return JOURNEYS.find((j) => j.id === id) ?? null;
}

export function getJourneySession(
  journey: Journey,
  day: number,
): Session | null {
  const d = journey.days.find((x) => x.day === day);
  if (!d) return null;
  return SESSIONS.find((s) => s.id === d.sessionId) ?? null;
}

/* ─────────────────────────────────────────────────────────
   Progress persistence in localStorage
   ───────────────────────────────────────────────────────── */

const STORAGE_KEY = "waaha_journey_progress_v1";

export interface JourneyProgress {
  /** Map of journeyId → { completedDays: number[], lastDayAt: ISO } */
  [journeyId: string]: {
    completedDays: number[];
    lastDayAt: string;
  };
}

export function readJourneyProgress(): JourneyProgress {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as JourneyProgress) : {};
  } catch {
    return {};
  }
}

export function writeJourneyProgress(p: JourneyProgress) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

export function markJourneyDayComplete(journeyId: string, day: number) {
  const p = readJourneyProgress();
  const entry = p[journeyId] ?? { completedDays: [], lastDayAt: "" };
  if (!entry.completedDays.includes(day)) {
    entry.completedDays.push(day);
    entry.completedDays.sort((a, b) => a - b);
  }
  entry.lastDayAt = new Date().toISOString();
  p[journeyId] = entry;
  writeJourneyProgress(p);
}

/** Which day the user is on right now (1-indexed). First unfinished day. */
export function nextDayFor(journey: Journey, progress: JourneyProgress): number {
  const entry = progress[journey.id];
  if (!entry) return 1;
  for (const d of journey.days) {
    if (!entry.completedDays.includes(d.day)) return d.day;
  }
  // All days done — reset option
  return journey.days.length;
}

/**
 * Journeys are meant to be a *daily* habit. After a user completes Day N,
 * we lock Day N+1 until ~20h have passed. The 20h (not 24h) is intentional —
 * it gives flexibility for someone who did yesterday's session at 10 PM and
 * wants to do today's at 6 PM. Goes stricter than 24h and you create false
 * friction; goes looser than 20h and users just blast through the program.
 */
const MIN_GAP_MS = 20 * 60 * 60 * 1000;

export interface DayLockInfo {
  /** Can the user start this day right now? */
  unlocked: boolean;
  /** Already completed? */
  completed: boolean;
  /** If locked, milliseconds until it unlocks (≥ 0). */
  lockedForMs: number;
  /** Human-readable label for the lock state, localized Arabic. */
  label: string;
}

export function dayLockInfo(
  journey: Journey,
  day: number,
  progress: JourneyProgress,
): DayLockInfo {
  const entry = progress[journey.id];
  const completed = entry?.completedDays.includes(day) ?? false;
  if (completed) {
    return { unlocked: true, completed, lockedForMs: 0, label: "مكتمل ✓" };
  }
  // Day 1 is always unlocked.
  if (day === 1) {
    return { unlocked: true, completed: false, lockedForMs: 0, label: "ابدأ" };
  }
  // All earlier days must be complete first.
  const prevDone = (entry?.completedDays ?? []).includes(day - 1);
  if (!prevDone) {
    return {
      unlocked: false,
      completed: false,
      lockedForMs: Infinity,
      label: `خلّص اليوم ${day - 1} الأول`,
    };
  }
  // Earlier day is done — check how long ago.
  const lastAtIso = entry?.lastDayAt;
  const lastAt = lastAtIso ? new Date(lastAtIso).getTime() : 0;
  const elapsed = Date.now() - lastAt;
  if (elapsed >= MIN_GAP_MS) {
    return { unlocked: true, completed: false, lockedForMs: 0, label: "ابدأ" };
  }
  const lockedForMs = MIN_GAP_MS - elapsed;
  const hours = Math.ceil(lockedForMs / (60 * 60 * 1000));
  return {
    unlocked: false,
    completed: false,
    lockedForMs,
    label: `متاح بعد ${hours} ساعة`,
  };
}
