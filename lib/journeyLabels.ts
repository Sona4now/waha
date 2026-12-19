/**
 * Words for the answers the Egypt journey (front page) saves in waaha_recommendation.
 * Kept identical to the journey's own options so the site speaks back in the visitor's words.
 * Environment "green" is stored as "oasis".
 */
export const JOURNEY_LABELS: Record<string, Record<string, [string, string]>> = {
  environment: {
    sea: ["البحر", "The sea"],
    desert: ["الصحرا والنجوم", "Desert and stars"],
    mountains: ["الجبال", "Mountains"],
    oasis: ["الخضرة والنخل", "Green and palms"],
    green: ["الخضرة والنخل", "Green and palms"],
  },
  need: {
    body: ["جسمك", "Your body"],
    mind: ["دماغك", "Your mind"],
    relax: ["تغيير جو", "A change of air"],
  },
  time: {
    day: ["يوم واحد", "One day"],
    weekend: ["ويكند", "A weekend"],
    week: ["أسبوع", "A week"],
  },
  who: {
    solo: ["لوحدك", "On your own"],
    two: ["مع حد", "With someone"],
    family: ["مع العيلة", "With family"],
  },
};

export const JOURNEY_KEYS = ["environment", "need", "time", "who"] as const;

/** The visitor's answers as words, in journey order; unknown values are skipped. */
export function journeyWords(rec: Record<string, unknown> | null, en: boolean): string[] {
  if (!rec) return [];
  return JOURNEY_KEYS.map((k) => JOURNEY_LABELS[k][String(rec[k] ?? "")]?.[en ? 1 : 0]).filter(
    (w): w is string => Boolean(w),
  );
}

/** "3 مواقع", "موقعين", "موقع واحد": Arabic counted noun for sites. */
export function sitesCount(n: number, en: boolean): string {
  if (en) return n === 1 ? "1 site" : `${n} sites`;
  if (n === 1) return "موقع واحد";
  if (n === 2) return "موقعين";
  if (n >= 3 && n <= 10) return `${n} مواقع`;
  return `${n} موقع`;
}
