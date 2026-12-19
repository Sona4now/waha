"use client";

import { useEffect, useState } from "react";
import { journeyWords } from "@/lib/journeyLabels";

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
        const list = journeyWords(rec, en);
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
