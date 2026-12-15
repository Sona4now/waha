"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import SiteLayout from "@/components/site/SiteLayout";
import PageHero from "@/components/site/PageHero";
import DestinationCard from "@/components/site/DestinationCard";
import { useTranslations } from "@/components/site/LocaleProvider";
import { DESTINATIONS, type DestinationFull } from "@/data/siteData";
import { isInSeasonNow } from "@/lib/season";
import { btnPrimary, btnQuiet, textLink, wrap } from "@/lib/ui";
import { useRecommendation } from "@/hooks/useRecommendation";

// Values stay Arabic because they are matched against `treatments` in the data.
const TREATMENTS = [
  { value: "all", labelKey: "destinationsPage.treatments.all" },
  { value: "مفاصل", labelKey: "destinationsPage.treatments.joints" },
  { value: "جلد", labelKey: "destinationsPage.treatments.skin" },
  { value: "تنفس", labelKey: "destinationsPage.treatments.respiratory" },
  { value: "توتر", labelKey: "destinationsPage.treatments.stress" },
  { value: "استرخاء", labelKey: "destinationsPage.treatments.relaxation" },
];

type Quick = "near" | "day" | "season";
const QUICK: { key: Quick; ar: string; en: string; test: (d: DestinationFull) => boolean }[] = [
  { key: "near", ar: "قريبة من القاهرة", en: "Near Cairo", test: (d) => (d.distanceKm ?? 999) < 200 },
  { key: "day", ar: "تكفيها يوم", en: "One day is enough", test: (d) => !!d.duration?.includes("يوم واحد") },
  { key: "season", ar: "في موسمها دلوقتي", en: "In season now", test: (d) => isInSeasonNow(d.bestMonths) },
];

const noSubscribe = () => () => {};
const readRecent = () => {
  try {
    return localStorage.getItem("waaha_recent_destinations") ?? "[]";
  } catch {
    return "[]";
  }
};

export default function DestinationsPage() {
  const { t, locale } = useTranslations();
  const isEn = locale === "en";
  const [treatment, setTreatment] = useState("all");
  const [quick, setQuick] = useState<Quick[]>([]);
  const { recommendation } = useRecommendation();
  const recentRaw = useSyncExternalStore(noSubscribe, readRecent, () => "[]");

  const list = DESTINATIONS.filter(
    (d) =>
      (treatment === "all" || d.treatments.some((x) => x.includes(treatment))) &&
      QUICK.every((q) => !quick.includes(q.key) || q.test(d)),
  ).sort((a, b) => {
    const rec = recommendation?.destinationId;
    if (a.id === rec) return -1;
    if (b.id === rec) return 1;
    return (a.distanceKm ?? 999) - (b.distanceKm ?? 999);
  });

  let recent: DestinationFull[] = [];
  try {
    recent = (JSON.parse(recentRaw) as string[])
      .map((id) => DESTINATIONS.find((d) => d.id === id))
      .filter((d): d is DestinationFull => !!d)
      .slice(0, 3);
  } catch {}

  const chip = (on: boolean) =>
    `shrink-0 rounded-full border px-5 py-2.5 text-[0.95rem] font-semibold transition-colors ${
      on ? "border-navy bg-navy text-white dark:border-olive dark:bg-olive dark:text-navy" : "border-line text-ink hover:bg-raised"
    }`;

  return (
    <SiteLayout>
      <div className="min-h-screen bg-surface text-ink">
        <PageHero
          title={isEn ? "Seven places, each with its own character" : "سبع وجهات، وكل واحدة ليها طبعها"}
          subtitle={
            isEn
              ? "Pick what matters to you and compare. Waha helps you choose, and does not organise or book trips."
              : "اختار اللي يهمك وقارن بينهم. واحة بتساعدك تختار، ومش بتنظّم ولا بتحجز رحلات."
          }
        />

        <div className={`${wrap} pb-24`}>
          <div className="space-y-3 border-b border-line pb-6">
            <div role="group" aria-label={isEn ? "What you need" : "محتاج إيه"} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
              {TREATMENTS.map((f) => (
                <button key={f.value} type="button" aria-pressed={treatment === f.value} onClick={() => setTreatment(f.value)} className={chip(treatment === f.value)}>
                  {t(f.labelKey)}
                </button>
              ))}
            </div>
            <div role="group" aria-label={isEn ? "Trip" : "الرحلة"} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
              {QUICK.map((q) => {
                const on = quick.includes(q.key);
                return (
                  <button key={q.key} type="button" aria-pressed={on} onClick={() => setQuick(on ? quick.filter((x) => x !== q.key) : [...quick, q.key])} className={chip(on)}>
                    {isEn ? q.en : q.ar}
                  </button>
                );
              })}
            </div>
          </div>

          {recent.length > 0 && (
            <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-muted">
              {t("destinationsPage.recentlyViewed")}
              {recent.map((d) => (
                <Link key={d.id} href={`/destination/${d.id}`} className={textLink}>
                  {isEn ? d.nameEn : d.name}
                </Link>
              ))}
            </p>
          )}

          {list.length > 0 ? (
            <div className="mt-10 grid gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {list.map((d) => (
                <DestinationCard key={d.id} dest={d} isRecommended={d.id === recommendation?.destinationId} />
              ))}
            </div>
          ) : (
            <div className="py-20">
              <p className="text-2xl font-bold">{isEn ? "No place matches all of that" : "مفيش مكان فيه كل ده مع بعض"}</p>
              <button
                type="button"
                onClick={() => {
                  setTreatment("all");
                  setQuick([]);
                }}
                className={`${btnQuiet} mt-6`}
              >
                {isEn ? "Show all places" : "شوف كل الأماكن"}
              </button>
            </div>
          )}

          {!recommendation && (
            <div className="mt-20 flex flex-col items-start gap-6 rounded-2xl bg-raised p-8 md:flex-row md:items-center md:justify-between md:p-12">
              <p className="max-w-xl text-2xl font-bold leading-relaxed">
                {isEn ? "Still unsure? Answer a few questions and we will suggest one." : "لسه محتار؟ جاوب على كام سؤال ونرشّح لك واحدة."}
              </p>
              <Link href="/" className={btnPrimary}>
                {t("home.ctaTryExperience")}
              </Link>
            </div>
          )}
        </div>
      </div>
    </SiteLayout>
  );
}
