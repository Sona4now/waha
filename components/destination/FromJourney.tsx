"use client";

import { useEffect, useState } from "react";

// The intro saves its answers as waaha_recommendation (environment "green" is stored as "oasis").
const LABELS: Record<string, Record<string, [string, string]>> = {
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

/** One line under the hero for visitors who reached this place through the Egypt journey. */
export default function FromJourney({
  id,
  locale,
}: {
  id: string;
  locale: string;
}) {
  const [words, setWords] = useState<string[] | null>(null);
  const en = locale === "en";

  useEffect(() => {
    // Read after mount (deferred like the lead form) so server and first client render match.
    const timer = setTimeout(() => {
      try {
        const rec = JSON.parse(
          localStorage.getItem("waaha_recommendation") || "null",
        );
        if (!rec || rec.destinationId !== id) return;
        const list = (["environment", "need", "time", "who"] as const)
          .map((k) => LABELS[k][rec[k]]?.[en ? 1 : 0])
          .filter((w): w is string => Boolean(w));
        if (list.length) setWords(list);
      } catch {}
    }, 0);
    return () => clearTimeout(timer);
  }, [id, en]);

  if (!words) return null;
  return (
    <p className="basis-full text-base text-white/90">
      {en ? "Picked for you: " : "اخترناها لك عشان: "}
      <b className="font-semibold text-white">{words.join(en ? ", " : "، ")}</b>
      {" · "}
      {/* "/" is the static Egypt journey (rewritten in middleware), so a full page load, not a client route. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a
        href="/"
        className="underline underline-offset-4 decoration-1 hover:decoration-2"
      >
        {en ? "Back to your journey" : "ارجع لرحلتك"}
      </a>
    </p>
  );
}
