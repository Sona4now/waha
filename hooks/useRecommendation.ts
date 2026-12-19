"use client";

import { useEffect, useState } from "react";

/**
 * The recommendation persisted by the cinematic intro (app/page.tsx).
 * If the user never completed the intro, this is `null` and pages
 * should show a friendly fallback instead of asking again.
 */
export interface Recommendation {
  destinationId: string;
  /** body | mind | relax */
  need?: string;
  /** sea | desert | mountains | oasis */
  environment?: string;
  /** calm | exploratory | deep */
  journeyStyle?: string;
  /** day | weekend | week (Egypt journey) */
  time?: string;
  /** solo | two | family (Egypt journey) */
  who?: string;
  timestamp?: number;
}

const STORAGE_KEY = "waaha_recommendation";

/**
 * Maps intro `need` values to the treatment tags used across destinations.
 * A user who picked `body` cares about physical (مفاصل / جلد / تنفس).
 * `mind` leans on mental (توتر) and `relax` on (استرخاء).
 */
export const NEED_TO_TREATMENTS: Record<string, string[]> = {
  body: ["مفاصل", "جلد", "تنفس"],
  mind: ["توتر", "استرخاء"],
  relax: ["استرخاء", "توتر"],
};

export function useRecommendation() {
  // Read after mount: the server has no localStorage, so reading it during the first render
  // made the client's HTML differ from the server's (React error #418 on /map).
  const [rec, setRec] = useState<Recommendation | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? (JSON.parse(raw) as Recommendation) : null;
        setRec(parsed?.destinationId ? parsed : null);
      } catch {
        setRec(null);
      }
      setLoaded(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return { recommendation: rec, loaded };
}
