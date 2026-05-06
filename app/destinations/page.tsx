"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import SiteLayout from "@/components/site/SiteLayout";
import Reveal from "@/components/site/Reveal";
import EmptyState from "@/components/site/EmptyState";
import DestinationCard from "@/components/site/DestinationCard";
import { useTranslations } from "@/components/site/LocaleProvider";
import { DESTINATIONS, type DestinationFull } from "@/data/siteData";
import { localizeDestination } from "@/lib/localize";
import { TESTIMONIALS_BY_DEST } from "@/data/testimonials";
import { isInSeasonNow } from "@/lib/season";
import {
  useRecommendation,
  NEED_TO_TREATMENTS,
  type Recommendation,
} from "@/hooks/useRecommendation";

/* ── Filter definitions ─────────────────────────────────── */
const TREATMENT_FILTERS = [
  { key: "all", label: "الكل", icon: "✨" },
  { key: "مفاصل", label: "مفاصل", icon: "🦴" },
  { key: "جلد", label: "جلد", icon: "🧴" },
  { key: "تنفس", label: "تنفس", icon: "🫁" },
  { key: "توتر", label: "توتر", icon: "🧠" },
  { key: "استرخاء", label: "استرخاء", icon: "🧘" },
];

// Filter / sort metadata. Labels are translation keys looked up at render
// time so the chips relocalise when the user toggles the language switch.
const DISTANCE_FILTERS = [
  { key: "all", labelKey: "destinationsPage.distance.all" },
  { key: "near", labelKey: "destinationsPage.distance.near" },
  { key: "mid", labelKey: "destinationsPage.distance.mid" },
  { key: "far", labelKey: "destinationsPage.distance.far" },
];

const BUDGET_FILTERS = [
  { key: "all", labelKey: "destinationsPage.budget.all" },
  { key: "low", labelKey: "destinationsPage.budget.low" },
  { key: "mid", labelKey: "destinationsPage.budget.mid" },
  { key: "high", labelKey: "destinationsPage.budget.high" },
];

const DURATION_FILTERS = [
  { key: "all", labelKey: "destinationsPage.duration.all" },
  { key: "day", labelKey: "destinationsPage.duration.day" },
  { key: "week", labelKey: "destinationsPage.duration.week" },
  { key: "long", labelKey: "destinationsPage.duration.long" },
];

const SORT_OPTIONS = [
  { key: "relevance", labelKey: "destinationsPage.sort.relevance" },
  { key: "in-season", labelKey: "destinationsPage.sort.inSeason" },
  { key: "distance", labelKey: "destinationsPage.sort.distance" },
  { key: "cost", labelKey: "destinationsPage.sort.cost" },
  { key: "rating", labelKey: "destinationsPage.sort.rating" },
  { key: "duration", labelKey: "destinationsPage.sort.duration" },
  { key: "name", labelKey: "destinationsPage.sort.name" },
];

type QuickView = "all" | "recommended" | "near" | "season" | "short" | "calm";

/* ── Helpers ────────────────────────────────────────────── */
function parseCost(s?: string): number {
  if (!s) return 99999;
  if (s.includes("رمزية")) return 50;
  const match = s.match(/\d[\d,]*/);
  return match ? parseInt(match[0].replace(/,/g, ""), 10) : 99999;
}

function parseDuration(s?: string): number {
  if (!s) return 0;
  const match = s.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

function getRating(destId: string): number {
  const list = TESTIMONIALS_BY_DEST[destId] ?? [];
  if (list.length === 0) return 0;
  return list.reduce((s, t) => s + t.rating, 0) / list.length;
}

function relevanceScore(
  dest: DestinationFull,
  rec: Recommendation | null,
): number {
  if (!rec) return 0;
  let score = 0;
  if (rec.destinationId === dest.id) score += 10;
  if (rec.environment && dest.envClass) {
    const destEnv = dest.envClass.replace(/^env-/, "");
    const recEnv =
      rec.environment === "mountains" ? "mountain" : rec.environment;
    if (destEnv === recEnv) score += 2;
  }
  if (rec.need) {
    for (const w of NEED_TO_TREATMENTS[rec.need] ?? []) {
      if (dest.treatments?.some((t) => t.includes(w))) score += 3;
    }
  }
  return score;
}

/* ── localStorage keys ──────────────────────────────────── */
const FILTERS_KEY = "waaha_destinations_filters";
const RECENT_VIEWED_KEY = "waaha_recent_destinations";
const VIEW_DENSITY_KEY = "waaha_destinations_density";

/* ── Component ──────────────────────────────────────────── */
// Treatment filter keys → translation keys for the chip labels.
// The data values stay Arabic because that's what the destination
// `treatments` arrays match against; only the visible label is localised.
const TREATMENT_LABEL_KEYS: Record<string, string> = {
  all: "destinationsPage.treatments.all",
  مفاصل: "destinationsPage.treatments.joints",
  جلد: "destinationsPage.treatments.skin",
  تنفس: "destinationsPage.treatments.respiratory",
  توتر: "destinationsPage.treatments.stress",
  استرخاء: "destinationsPage.treatments.relaxation",
};

export default function DestinationsPage() {
  const { t, locale } = useTranslations();
  const [treatment, setTreatment] = useState("all");
  const [distance, setDistance] = useState("all");
  const [budget, setBudget] = useState("all");
  const [duration, setDuration] = useState("all");
  const [sort, setSort] = useState("distance");
  const [showFilters, setShowFilters] = useState(false);
  const [quickView, setQuickView] = useState<QuickView>("all");
  const [density, setDensity] = useState<"grid" | "list">("grid");
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [filtersHydrated, setFiltersHydrated] = useState(false);

  const { recommendation, loaded } = useRecommendation();

  /* ── Hydrate persisted state on mount ── */
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem(FILTERS_KEY);
      if (saved) {
        const f = JSON.parse(saved);
        if (f.treatment) setTreatment(f.treatment);
        if (f.distance) setDistance(f.distance);
        if (f.budget) setBudget(f.budget);
        if (f.duration) setDuration(f.duration);
        if (f.sort) setSort(f.sort);
        if (f.density === "grid" || f.density === "list") setDensity(f.density);
      }
    } catch {}

    try {
      const ds = localStorage.getItem(VIEW_DENSITY_KEY);
      if (ds === "grid" || ds === "list") setDensity(ds);
    } catch {}

    try {
      const recent = JSON.parse(
        localStorage.getItem(RECENT_VIEWED_KEY) || "[]",
      );
      if (Array.isArray(recent)) {
        // Filter out invalid IDs and dedupe
        const valid = recent.filter((id: string) =>
          DESTINATIONS.some((d) => d.id === id),
        );
        setRecentlyViewed(Array.from(new Set(valid)).slice(0, 3));
      }
    } catch {}

    setFiltersHydrated(true);
  }, []);

  /* ── Persist filters when they change (after hydration) ── */
  useEffect(() => {
    if (!filtersHydrated) return;
    try {
      localStorage.setItem(
        FILTERS_KEY,
        JSON.stringify({ treatment, distance, budget, duration, sort, density }),
      );
    } catch {}
  }, [treatment, distance, budget, duration, sort, density, filtersHydrated]);

  /* ── Persist density separately so it survives a filter reset ── */
  useEffect(() => {
    if (!filtersHydrated) return;
    try {
      localStorage.setItem(VIEW_DENSITY_KEY, density);
    } catch {}
  }, [density, filtersHydrated]);

  const filtered = useMemo(() => {
    const result = DESTINATIONS.filter((dest) => {
      if (quickView === "recommended" && recommendation) {
        const score = relevanceScore(dest, recommendation);
        if (dest.id !== recommendation.destinationId && score < 3) {
          return false;
        }
      }
      if (treatment !== "all") {
        if (!dest.treatments?.some((t) => t.includes(treatment))) return false;
      }
      if (distance !== "all") {
        const km = dest.distanceKm ?? 999;
        if (distance === "near" && km >= 200) return false;
        if (distance === "mid" && (km < 200 || km > 500)) return false;
        if (distance === "far" && km <= 500) return false;
      }
      if (budget !== "all") {
        const cost = parseCost(dest.costFrom);
        if (budget === "low" && cost >= 5000) return false;
        if (budget === "mid" && (cost < 5000 || cost > 10000)) return false;
        if (budget === "high" && cost <= 10000) return false;
      }
      if (duration !== "all") {
        const days = parseDuration(dest.duration);
        const isDay = dest.duration?.includes("يوم واحد") || days === 1;
        if (duration === "day" && !isDay) return false;
        if (duration === "week" && (isDay || days > 7)) return false;
        if (duration === "long" && days <= 7) return false;
      }
      return true;
    });

    return [...result].sort((a, b) => {
      if (sort === "relevance") {
        const diff =
          relevanceScore(b, recommendation) - relevanceScore(a, recommendation);
        if (diff !== 0) return diff;
        return (a.distanceKm ?? 999) - (b.distanceKm ?? 999);
      }
      if (sort === "in-season") {
        const aIn = isInSeasonNow(a.bestMonths) ? 1 : 0;
        const bIn = isInSeasonNow(b.bestMonths) ? 1 : 0;
        if (aIn !== bIn) return bIn - aIn;
        return (a.distanceKm ?? 999) - (b.distanceKm ?? 999);
      }
      if (sort === "distance")
        return (a.distanceKm ?? 999) - (b.distanceKm ?? 999);
      if (sort === "cost") return parseCost(a.costFrom) - parseCost(b.costFrom);
      if (sort === "rating") return getRating(b.id) - getRating(a.id);
      if (sort === "duration")
        return parseDuration(a.duration) - parseDuration(b.duration);
      return a.name.localeCompare(b.name, "ar");
    });
  }, [quickView, treatment, distance, budget, duration, sort, recommendation]);

  const activeFilterCount =
    (treatment !== "all" ? 1 : 0) +
    (distance !== "all" ? 1 : 0) +
    (budget !== "all" ? 1 : 0) +
    (duration !== "all" ? 1 : 0);

  const inSeasonCount = filtered.filter((d) =>
    isInSeasonNow(d.bestMonths),
  ).length;

  const recentDestinations = recentlyViewed
    .map((id) => DESTINATIONS.find((d) => d.id === id))
    .filter((d): d is DestinationFull => Boolean(d))
    .map((d) => localizeDestination(d, locale));

  const recommendedRaw = recommendation?.destinationId
    ? DESTINATIONS.find((d) => d.id === recommendation.destinationId)
    : null;
  const recommendedDest = recommendedRaw
    ? localizeDestination(recommendedRaw, locale)
    : null;
  const recommendedAlternatives = useMemo(() => {
    if (!recommendation) return [];
    return DESTINATIONS.filter((d) => d.id !== recommendation.destinationId)
      .sort((a, b) => relevanceScore(b, recommendation) - relevanceScore(a, recommendation))
      .slice(0, 2)
      .map((d) => localizeDestination(d, locale));
  }, [recommendation, locale]);

  /* ── Quick stats for the banner ── */
  const totalReviews = useMemo(() => {
    return Object.values(TESTIMONIALS_BY_DEST).reduce(
      (sum, list) => sum + list.length,
      0,
    );
  }, []);
  const environments = useMemo(() => {
    return new Set(DESTINATIONS.map((d) => d.environment)).size;
  }, []);

  const resetAll = () => {
    setQuickView("all");
    setTreatment("all");
    setDistance("all");
    setBudget("all");
    setDuration("all");
  };

  function applyQuickView(view: QuickView) {
    setQuickView(view);
    setBudget("all");
    setShowFilters(false);
    if (view === "all") {
      setTreatment("all");
      setDistance("all");
      setDuration("all");
      setSort("distance");
      return;
    }
    if (view === "recommended") {
      setTreatment("all");
      setDistance("all");
      setDuration("all");
      setSort("relevance");
      return;
    }
    if (view === "near") {
      setTreatment("all");
      setDistance("near");
      setDuration("all");
      setSort("distance");
      return;
    }
    if (view === "season") {
      setTreatment("all");
      setDistance("all");
      setDuration("all");
      setSort("in-season");
      return;
    }
    if (view === "short") {
      setTreatment("all");
      setDistance("all");
      setDuration("day");
      setSort("distance");
      return;
    }
    setTreatment("استرخاء");
    setDistance("all");
    setDuration("all");
    setSort("distance");
  }

  const quickTabs: { key: QuickView; label: string; icon: string }[] = [
    { key: "all", label: locale === "en" ? "All places" : "كل الأماكن", icon: "✨" },
    { key: "recommended", label: locale === "en" ? "Fits you" : "مناسب لك", icon: "✦" },
    { key: "near", label: locale === "en" ? "Nearby" : "قريبة", icon: "📍" },
    { key: "season", label: locale === "en" ? "In season" : "في موسمها", icon: "🌤️" },
    { key: "short", label: locale === "en" ? "One day" : "يوم واحد", icon: "⏱️" },
    { key: "calm", label: locale === "en" ? "Calm" : "هادئة", icon: "🧘" },
  ];

  const recommendationReason = (() => {
    if (!recommendation) return "";
    const bits: string[] = [];
    if (recommendation.need) {
      const treatmentValue = NEED_TO_TREATMENTS[recommendation.need]?.[0];
      const labelKey = treatmentValue ? TREATMENT_LABEL_KEYS[treatmentValue] : undefined;
      if (labelKey) bits.push(t(labelKey));
    }
    if (recommendation.environment) {
      const envLabel: Record<string, { ar: string; en: string }> = {
        sea: { ar: "بيئة بحرية", en: "sea setting" },
        desert: { ar: "بيئة صحراوية", en: "desert setting" },
        mountains: { ar: "بيئة جبلية", en: "mountain setting" },
        oasis: { ar: "واحات وخضرة", en: "oasis setting" },
      };
      const item = envLabel[recommendation.environment];
      if (item) bits.push(locale === "en" ? item.en : item.ar);
    }
    if (bits.length === 0) {
      return locale === "en"
        ? "Based on your answers in the opening experience."
        : "بناءً على إجاباتك في تجربة البداية.";
    }
    return locale === "en"
      ? `Because your answers point toward ${bits.join(" + ")}.`
      : `لأن إجاباتك تميل إلى ${bits.join(" + ")}.`;
  })();

  return (
    <SiteLayout>
      <section className="relative overflow-hidden bg-[#f5f8fa] dark:bg-[#0a151f] px-4 pb-10 pt-24 md:pt-28">
        <div className="absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-[#1d5770]/15 to-transparent dark:from-[#1d5770]/20" aria-hidden />
        <div className="relative max-w-6xl mx-auto" dir={locale === "en" ? "ltr" : "rtl"}>
          <Reveal>
            <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#91b149] mb-2">
                  {locale === "en" ? "Explore after your recommendation" : "استكشف بعد الترشيح"}
                </p>
                <h1 className="font-display text-3xl md:text-5xl font-black leading-tight text-[#12394d] dark:text-white">
                  {t("destinationsPage.title")}
                </h1>
                <p className="mt-3 max-w-2xl text-sm md:text-base leading-relaxed text-[#7b7c7d] dark:text-white/60">
                  {locale === "en"
                    ? "Compare Egypt's natural healing destinations with awareness-focused information. Waha helps you understand, not book trips."
                    : "قارن بين وجهات الاستشفاء من الطبيعة في مصر بمعلومات توعوية. واحة تساعدك تفهم وتختار، ولا تنظّم أو تحجز رحلات."}
                </p>
              </div>
              <Link
                href="/"
                className="inline-flex h-11 items-center justify-center rounded-full border border-[#d0dde4] dark:border-[#1e3a5f] bg-white/90 dark:bg-[#162033] px-5 text-sm font-bold text-[#12394d] dark:text-white no-underline transition-colors hover:border-[#91b149]"
              >
                {locale === "en" ? "Retake experience" : "أعد التجربة"}
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.05}>
            <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_0.85fr]">
              <div className="relative overflow-hidden rounded-2xl border border-[#d0dde4] dark:border-[#1e3a5f] bg-white dark:bg-[#162033] p-5 md:p-6 shadow-sm">
                <div className="absolute inset-y-0 right-0 w-1.5 bg-[#91b149]" aria-hidden />
                {loaded && recommendedDest ? (
                  <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0">
                      <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#f0f7ed] dark:bg-[#91b149]/15 px-3 py-1 text-xs font-bold text-[#6a8435] dark:text-[#91b149]">
                        <span>{recommendedDest.envIcon}</span>
                        <span>{locale === "en" ? "Your suggested direction" : "اتجاهك المقترح"}</span>
                      </div>
                      <h2 className="font-display text-2xl md:text-3xl font-black text-[#12394d] dark:text-white">
                        {locale === "en" ? "Start with" : "ابدأ من"} {recommendedDest.name}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#7b7c7d] dark:text-white/60">
                        {recommendationReason}
                      </p>
                      {recommendedAlternatives.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2 text-xs">
                          <span className="font-bold text-[#12394d] dark:text-white">
                            {locale === "en" ? "Close alternatives:" : "بدائل قريبة:"}
                          </span>
                          {recommendedAlternatives.map((d) => (
                            <Link
                              key={d.id}
                              href={`/destination/${d.id}`}
                              className="rounded-full bg-[#f5f8fa] dark:bg-[#0a151f] px-2.5 py-1 font-bold text-[#1d5770] dark:text-[#91b149] no-underline"
                            >
                              {d.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 md:justify-end">
                      <Link
                        href={`/destination/${recommendedDest.id}`}
                        className="inline-flex h-11 items-center rounded-full bg-[#91b149] px-5 text-sm font-bold text-[#0a0f14] no-underline transition-colors hover:bg-[#a3c45a]"
                      >
                        {locale === "en" ? "View details" : "اعرف التفاصيل"}
                      </Link>
                      <button
                        onClick={() => applyQuickView("recommended")}
                        className="inline-flex h-11 items-center rounded-full bg-[#1d5770] px-5 text-sm font-bold text-white transition-colors hover:bg-[#174860]"
                      >
                        {locale === "en" ? "Show similar" : "شوف المشابه"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h2 className="font-display text-2xl md:text-3xl font-black text-[#12394d] dark:text-white">
                        {locale === "en" ? "No recommendation yet" : "لسه مفيش ترشيح شخصي"}
                      </h2>
                      <p className="mt-2 text-sm text-[#7b7c7d] dark:text-white/60">
                        {locale === "en"
                          ? "Start the opening experience so we can arrange places around what you need."
                          : "ابدأ تجربة البداية عشان نرتب الأماكن حسب احتياجك بدل الاختيار العشوائي."}
                      </p>
                    </div>
                    <Link
                      href="/"
                      className="inline-flex h-11 items-center rounded-full bg-[#91b149] px-5 text-sm font-bold text-[#0a0f14] no-underline transition-colors hover:bg-[#a3c45a]"
                    >
                      {locale === "en" ? "Start experience" : "ابدأ التجربة"}
                    </Link>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 text-center md:gap-3">
                <StatTile value={DESTINATIONS.length} label={t("destinationsPage.stats.destinations")} />
                <StatTile value={environments} label={t("destinationsPage.stats.environments")} />
                <StatTile value={totalReviews} label={t("destinationsPage.stats.reviews")} accent />
              </div>
            </div>
          </Reveal>

          {recentDestinations.length > 0 && (
            <Reveal delay={0.08}>
              <div className="mb-5 rounded-2xl border border-[#d0dde4] dark:border-[#1e3a5f] bg-white dark:bg-[#162033] p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-[#12394d] dark:text-white flex items-center gap-2">
                    <span>👀</span>
                    <span>{t("destinationsPage.recentlyViewed")}</span>
                  </h3>
                  <button
                    onClick={() => {
                      setRecentlyViewed([]);
                      try {
                        localStorage.removeItem(RECENT_VIEWED_KEY);
                      } catch {}
                    }}
                    className="text-[11px] text-[#7b7c7d] hover:text-[#1d5770] dark:hover:text-[#91b149] hover:underline"
                  >
                    {t("destinationsPage.clearHistory")}
                  </button>
                </div>
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                  {recentDestinations.map((d) => (
                    <Link
                      key={d.id}
                      href={`/destination/${d.id}`}
                      className="flex-shrink-0 inline-flex items-center gap-2 rounded-full bg-[#f5f8fa] dark:bg-[#0a151f] px-3 py-1.5 no-underline transition-colors hover:text-[#91b149]"
                    >
                      <span className="text-lg">{d.envIcon}</span>
                      <span className="text-xs font-bold text-[#12394d] dark:text-white">{d.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </Reveal>
          )}

          <Reveal delay={0.1}>
            <div className="mb-5 overflow-x-auto no-scrollbar">
              <div className="flex min-w-max gap-2 rounded-2xl border border-[#d0dde4] dark:border-[#1e3a5f] bg-white dark:bg-[#162033] p-2">
                {quickTabs.map((tab) => {
                  const active = quickView === tab.key;
                  return (
                    <button
                      key={tab.key}
                      onClick={() => applyQuickView(tab.key)}
                      className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors ${
                        active
                          ? "bg-[#1d5770] text-white shadow-sm"
                          : "text-[#7b7c7d] dark:text-white/60 hover:bg-[#f5f8fa] dark:hover:bg-[#0a151f] hover:text-[#12394d] dark:hover:text-white"
                      }`}
                    >
                      <span>{tab.icon}</span>
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="mb-5 rounded-2xl border border-[#d0dde4] dark:border-[#1e3a5f] bg-white dark:bg-[#162033] p-4 md:p-5">
              <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#12394d] dark:text-white">
                    {locale === "en" ? "Refine the comparison" : "فلتر المقارنة"}
                  </h3>
                  <p className="mt-1 text-xs text-[#7b7c7d] dark:text-white/50">
                    {locale === "en"
                      ? "Use these only to narrow alternatives after your recommendation."
                      : "استخدمها لتضييق البدائل بعد الترشيح، مش لاختيار جديد من الصفر."}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-[#d1d5db] dark:border-[#1e3a5f] px-4 text-sm font-bold text-[#12394d] dark:text-white transition-colors hover:border-[#91b149]"
                  >
                    <span>{t("destinationsPage.advancedFilters")}</span>
                    {activeFilterCount > 0 && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#91b149] text-[10px] text-white">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                  <div className="inline-flex items-center rounded-full border border-[#d1d5db] dark:border-[#1e3a5f] p-1">
                    <button
                      onClick={() => setDensity("grid")}
                      className={`flex h-8 w-8 items-center justify-center rounded-full transition-all ${density === "grid" ? "bg-[#1d5770] text-white" : "text-[#7b7c7d] hover:text-[#1d5770]"}`}
                      aria-label={t("destinationsPage.viewGrid")}
                    >
                      <span className="text-xs">▦</span>
                    </button>
                    <button
                      onClick={() => setDensity("list")}
                      className={`flex h-8 w-8 items-center justify-center rounded-full transition-all ${density === "list" ? "bg-[#1d5770] text-white" : "text-[#7b7c7d] hover:text-[#1d5770]"}`}
                      aria-label={t("destinationsPage.viewList")}
                    >
                      <span className="text-xs">☰</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="mb-4 flex flex-wrap gap-2">
                {TREATMENT_FILTERS.map((f) => (
                  <button
                    key={f.key}
                    onClick={() => {
                      setQuickView("all");
                      setTreatment(f.key);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-bold transition-all ${
                      treatment === f.key
                        ? "border-[#1d5770] bg-[#1d5770] text-white shadow-sm"
                        : "border-[#d1d5db] dark:border-[#1e3a5f] bg-[#f5f8fa] dark:bg-[#0a151f] text-[#7b7c7d] dark:text-white/60 hover:border-[#1d5770] hover:text-[#1d5770]"
                    }`}
                  >
                    <span>{f.icon}</span>
                    <span>{t(TREATMENT_LABEL_KEYS[f.key] ?? "common.error")}</span>
                  </button>
                ))}
              </div>

              {showFilters && (
                <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <FilterSelect
                    label={t("destinationsPage.distance.label")}
                    value={distance}
                    onChange={(value) => {
                      setQuickView("all");
                      setDistance(value);
                    }}
                    options={DISTANCE_FILTERS}
                    t={t}
                  />
                  <FilterSelect
                    label={t("destinationsPage.budget.label")}
                    value={budget}
                    onChange={(value) => {
                      setQuickView("all");
                      setBudget(value);
                    }}
                    options={BUDGET_FILTERS}
                    t={t}
                  />
                  <FilterSelect
                    label={t("destinationsPage.duration.label")}
                    value={duration}
                    onChange={(value) => {
                      setQuickView("all");
                      setDuration(value);
                    }}
                    options={DURATION_FILTERS}
                    t={t}
                  />
                </div>
              )}

              <div className="flex flex-col gap-3 border-t border-[#d0dde4] dark:border-[#1e3a5f] pt-4 md:flex-row md:items-center md:justify-between">
                <p className="text-sm text-[#7b7c7d] dark:text-white/50">
                  <span className="font-bold text-[#12394d] dark:text-white">{filtered.length}</span>{" "}
                  {t("destinationsPage.filterCount").replace("{count}", "").trim()}
                  {inSeasonCount > 0 && filtered.length > 0 && (
                    <>
                      {" "}· <span className="font-bold text-[#91b149]">{inSeasonCount}</span>{" "}
                      {t("destinationsPage.inSeasonNow").replace("{count}", "").trim()}
                    </>
                  )}
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeFilterCount > 0 && (
                    <button onClick={resetAll} className="text-xs font-bold text-[#91b149] hover:underline">
                      {t("destinationsPage.clearFilters")}
                    </button>
                  )}
                  <select
                    value={sort}
                    onChange={(e) => {
                      setQuickView("all");
                      setSort(e.target.value);
                    }}
                    className="rounded-full border border-[#d1d5db] dark:border-[#1e3a5f] bg-white dark:bg-[#0a151f] px-4 py-2 text-sm font-bold text-[#12394d] dark:text-white"
                  >
                    {SORT_OPTIONS.map((s) => (
                      <option key={s.key} value={s.key}>{t(s.labelKey)}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </Reveal>

          <section className="pt-2">
            {filtered.length > 0 ? (
              <div className={density === "grid" ? "grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 md:gap-8" : "flex flex-col gap-3"}>
                {filtered.map((dest, i) => (
                  <Reveal key={dest.id} delay={Math.min(i * 0.05, 0.35)}>
                    <DestinationCard
                      dest={dest}
                      compact={density === "list"}
                      isRecommended={
                        !!recommendation &&
                        (dest.id === recommendation.destinationId || relevanceScore(dest, recommendation) >= 3)
                      }
                    />
                  </Reveal>
                ))}
              </div>
            ) : (
              <EmptyState
                icon="🏜️"
                title={t("destinationsPage.noResultsTitle")}
                description={t("destinationsPage.noResultsBody")}
                action={
                  <button
                    onClick={resetAll}
                    className="rounded-full bg-gradient-to-l from-[#91b149] to-[#6a8435] px-6 py-3 text-sm font-bold text-white transition-all hover:scale-[1.03] hover:shadow-lg"
                  >
                    {t("destinationsPage.clearFilters")}
                  </button>
                }
              />
            )}
          </section>
        </div>
      </section>
    </SiteLayout>
  );
}

/* ── Sub-components ─────────────────────────────────────── */
function FilterSelect({
  label,
  value,
  onChange,
  options,
  t,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { key: string; labelKey: string }[];
  t: (key: string) => string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-bold text-[#7b7c7d] dark:text-white/50">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[#d1d5db] dark:border-[#1e3a5f] bg-[#f5f8fa] dark:bg-[#0a151f] px-4 py-2.5 text-sm font-bold text-[#12394d] dark:text-white outline-none transition-colors focus:border-[#91b149]"
      >
        {options.map((option) => (
          <option key={option.key} value={option.key}>
            {t(option.labelKey)}
          </option>
        ))}
      </select>
    </label>
  );
}

function StatTile({
  value,
  label,
  accent,
}: {
  value: number;
  label: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl p-4 md:p-5 ${
        accent
          ? "bg-gradient-to-br from-[#91b149] to-[#6a8435] text-white"
          : "bg-white dark:bg-[#162033] border border-[#d0dde4] dark:border-[#1e3a5f]"
      }`}
    >
      <div
        className={`font-display font-black text-2xl md:text-4xl leading-none ${
          accent ? "text-white" : "text-[#12394d] dark:text-white"
        }`}
      >
        {value}
      </div>
      <div
        className={`text-[11px] md:text-xs font-bold mt-1.5 ${
          accent ? "text-white/85" : "text-[#7b7c7d] dark:text-white/50"
        }`}
      >
        {label}
      </div>
    </div>
  );
}
