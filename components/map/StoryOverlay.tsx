"use client";

import { useEffect } from "react";
import Link from "next/link";
import type { DestinationFull } from "@/data/siteData";
import type { TherapeuticSite } from "@/lib/therapeuticSites";
import { NEED_TO_TREATMENTS, type Recommendation } from "@/hooks/useRecommendation";
import { journeyWords, sitesCount } from "@/lib/journeyLabels";
import { useTranslations } from "@/components/site/LocaleProvider";
import { ROADS } from "@/data/roads";

export type Act = "why" | "place" | "sites";

export const ACT_ORDER: Act[] = ["why", "place", "sites"];

interface Props {
  act: Act;
  onActChange: (act: Act) => void;
  recommendation: Recommendation;
  destination: DestinationFull;
  focusedSubSites: TherapeuticSite[];
  /** Leave the story and explore the whole map. */
  onExplore: () => void;
}

/**
 * The map story for visitors who finished the Egypt journey: why this place, the place itself,
 * then the healing sites inside it. Three steps, moved only by the visitor — no timers, no sound.
 */
export default function StoryOverlay({ act, onActChange, recommendation, destination, focusedSubSites, onExplore }: Props) {
  const { locale } = useTranslations();
  const en = locale === "en";
  const step = ACT_ORDER.indexOf(act);
  const last = step === ACT_ORDER.length - 1;

  const words = journeyWords(recommendation as unknown as Record<string, unknown>, en);
  const wanted = NEED_TO_TREATMENTS[recommendation.need ?? ""] ?? [];
  const matching = destination.treatments.filter((t) => wanted.includes(t));
  const treatments = matching.length ? matching : destination.treatments;

  const go = (i: number) => i >= 0 && i < ACT_ORDER.length && onActChange(ACT_ORDER[i]);

  // Arrow keys follow the reading direction; Escape leaves the story.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      const forward = en ? "ArrowRight" : "ArrowLeft";
      const back = en ? "ArrowLeft" : "ArrowRight";
      if (e.key === forward) go(step + 1);
      else if (e.key === back) go(step - 1);
      else if (e.key === "Escape") onExplore();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, en]);

  const stepLabel = en ? `Step ${step + 1} of ${ACT_ORDER.length}` : `الخطوة ${step + 1} من ${ACT_ORDER.length}`;

  return (
    <section
      className="flex max-h-[min(44dvh,420px)] flex-col overflow-hidden rounded-2xl border border-[#12394d]/10 dark:border-white/10 bg-[#fffaf0]/97 dark:bg-[#12394d]/95 text-[#12394d] dark:text-white shadow-[0_20px_60px_-12px_rgba(0,0,0,0.5)] backdrop-blur-xl md:max-h-[min(70vh,520px)]"
      dir={en ? "ltr" : "rtl"}
      aria-label={en ? "Your map story" : "قصة خريطتك"}
    >
      <header className="flex items-center justify-between gap-3 border-b border-[#12394d]/10 dark:border-white/10 px-4 py-2.5">
        <div className="flex items-center gap-1.5" role="img" aria-label={stepLabel}>
          {ACT_ORDER.map((a, i) => (
            <span
              key={a}
              className={`h-1.5 rounded-full transition-all motion-reduce:transition-none ${i === step ? "w-6 bg-[#91b149]" : i < step ? "w-1.5 bg-[#12394d]/50 dark:bg-white/50" : "w-1.5 bg-[#12394d]/20 dark:bg-white/20"}`}
            />
          ))}
        </div>
        <button type="button" onClick={onExplore} className="py-1 text-xs font-semibold text-[#12394d]/80 dark:text-white/70 underline-offset-4 hover:text-[#12394d] dark:hover:text-white hover:underline">
          {en ? "Explore the whole map" : "استكشف الخريطة كلها"}
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4" aria-live="polite">
        {act === "why" && (
          <>
            <p className="text-xs font-bold text-[#4f6d1a] dark:text-[#91b149]">{en ? "Your place" : "مكانك"}</p>
            <h2 className="mt-1 font-display text-2xl font-black">{destination.name}</h2>
            {words.length > 0 && (
              <p className="mt-2 text-sm leading-relaxed text-[#12394d]/85 dark:text-white/85">
                {en ? "Picked for you: " : "اخترناها لك عشان: "}
                <b className="font-semibold text-[#12394d] dark:text-white">{words.join(en ? ", " : "، ")}</b>
              </p>
            )}
            {(ROADS[destination.id]?.km ?? destination.distanceKm) ? (
              <p className="mt-2 text-sm text-[#12394d]/80 dark:text-white/70">
                {ROADS[destination.id]
                  ? en
                    ? `${ROADS[destination.id].km} km by road from Cairo — the dotted line on the map`
                    : `${ROADS[destination.id].km} كم بالطريق من القاهرة، الخط المنقّط على الخريطة`
                  : en
                    ? `${destination.distanceKm} km from Cairo`
                    : `${destination.distanceKm} كم من القاهرة`}
              </p>
            ) : null}
          </>
        )}

        {act === "place" && (
          <>
            <h2 className="font-display text-xl font-black">{destination.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#12394d]/80 dark:text-white/80">{destination.description}</p>
            <p className="mt-3 text-xs font-bold text-[#12394d]/80 dark:text-white/60">{en ? "People come for" : "الناس بتروحها عشان"}</p>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {treatments.map((t) => (
                <li key={t} className="rounded-full border border-[#12394d]/15 dark:border-white/15 bg-[#12394d]/10 dark:bg-white/10 px-2.5 py-1 text-xs font-semibold">
                  {t}
                </li>
              ))}
            </ul>
          </>
        )}

        {act === "sites" && (
          <>
            <h2 className="font-display text-lg font-black">
              {focusedSubSites.length
                ? en
                  ? `${sitesCount(focusedSubSites.length, true)} to visit in ${destination.name}`
                  : `${sitesCount(focusedSubSites.length, false)} تقدر تزورها في ${destination.name}`
                : destination.name}
            </h2>
            {focusedSubSites.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {focusedSubSites.map((site) => (
                  <li key={site.id} className="rounded-xl border border-[#12394d]/10 dark:border-white/10 bg-[#12394d]/5 dark:bg-white/5 p-2.5">
                    <p className="text-sm font-bold leading-tight">{site.name}</p>
                    <p className="mt-0.5 text-xs text-[#12394d]/80 dark:text-white/65">{site.subtitle}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-[#12394d]/80 dark:text-white/70">
                {en ? "We're still documenting the sites inside this place." : "لسه بنوثّق المواقع اللي جوّه المكان ده."}
              </p>
            )}
            <Link
              href={`/destination/${destination.id}`}
              className="mt-4 block rounded-full bg-[#91b149] py-2.5 text-center text-sm font-bold text-[#0a0f14] no-underline hover:bg-[#a3c45a]"
            >
              {en ? `Discover ${destination.name}` : `اكتشف ${destination.name}`}
            </Link>
          </>
        )}
      </div>

      <footer className="flex items-center justify-between gap-2 border-t border-[#12394d]/10 dark:border-white/10 bg-[#12394d]/5 dark:bg-black/20 px-4 py-2">
        <button
          type="button"
          onClick={() => go(step - 1)}
          disabled={step === 0}
          className="min-h-10 px-1 text-sm font-semibold text-[#12394d]/80 dark:text-white/75 hover:text-[#12394d] dark:hover:text-white disabled:invisible"
        >
          {en ? "Back" : "رجوع"}
        </button>
        <span className="text-xs text-[#12394d]/80 dark:text-white/60">{stepLabel}</span>
        {last ? (
          <button type="button" onClick={onExplore} className="min-h-10 px-1 text-sm font-bold text-[#4f6d1a] dark:text-[#91b149] hover:text-[#3e5714] dark:hover:text-[#a3c45a]">
            {en ? "Explore the map" : "استكشف الخريطة"}
          </button>
        ) : (
          <button type="button" onClick={() => go(step + 1)} className="min-h-10 px-1 text-sm font-bold text-[#4f6d1a] dark:text-[#91b149] hover:text-[#3e5714] dark:hover:text-[#a3c45a]">
            {act === "why" ? (en ? "Show me on the map" : "ورّيني على الخريطة") : en ? "The sites inside" : "المواقع اللي جوّاها"}
          </button>
        )}
      </footer>
    </section>
  );
}
