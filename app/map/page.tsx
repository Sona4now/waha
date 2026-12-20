"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import SiteLayout from "@/components/site/SiteLayout";
import { DESTINATIONS, type DestinationFull } from "@/data/siteData";
import { useRecommendation } from "@/hooks/useRecommendation";
import { SITE_PHOTOS } from "@/data/placePhotos";
import { TOURS, buildKuulaUrl, localizeTour, type Tour } from "@/data/tours";
import { VIDEOS, bunnyEmbedUrl, type Video } from "@/data/videos";
import { ROADS } from "@/data/roads";
import { getSeasonLabel, formatMonths, getCurrentMonth } from "@/lib/season";
import { THERAPEUTIC_SITES, localizeSite, type TherapeuticSite } from "@/lib/therapeuticSites";
import StoryOverlay, { type Act } from "@/components/map/StoryOverlay";
import MapToolbar from "@/components/map/MapToolbar";
import { useTranslations } from "@/components/site/LocaleProvider";
import { localizeDestination } from "@/lib/localize";
import { sitesCount } from "@/lib/journeyLabels";

// Leaflet only runs in the browser.
const StoryMap = dynamic(() => import("@/components/map/StoryMap"), {
  ssr: false,
  // A quiet placeholder the shape of the map, in the page's language.
  loading: () => {
    const en = typeof document !== "undefined" && document.documentElement.lang === "en";
    return (
      <div className="h-full w-full animate-pulse bg-[#1a2332] motion-reduce:animate-none" role="status" aria-live="polite">
        <span className="sr-only" suppressHydrationWarning>
          {en ? "Loading the map" : "الخريطة بتحمّل"}
        </span>
      </div>
    );
  },
});

/** Healing-site ids on the map → their photo ids in placePhotos. */
const SITE_PHOTO_ID: Record<string, string> = {
  "ain-brezi": "ain-birizi",
  "bir-wahid": "bir-wahid",
  "cleopatra-spring": "ain-cleopatra",
  "salt-lakes": "salt-lakes",
  "salt-cave": "salt-cave",
  "jabal-dakrour": "dakrour",
  "wadi-asal": "wadi-asal",
  "serabit-el-khadim": "serabit",
  "hammam-musa": "hammam-musa",
  "oyoun-musa": "uyun-musa",
  "whale-valley": "wadi-hitan",
  "rayan-springs": "uyun-rayan",
  "magic-lake": "magic-lake",
  "tunis-village": "tunis-village",
  "white-desert": "white-desert",
  "black-desert": "black-desert",
  "crystal-mountain": "crystal-mountain",
  "bir-sigam": "bir-sigam",
};

/** Road km from the journey's routes, else straight-line distance from the site data. */
const roadKm = (id: string, fallback?: number) => ROADS[id]?.km ?? fallback;

/** Great-circle distance in km. */
function kmBetween(a: [number, number], b: [number, number]) {
  const r = (d: number) => (d * Math.PI) / 180;
  const h =
    Math.sin(r(b[0] - a[0]) / 2) ** 2 +
    Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(r(b[1] - a[1]) / 2) ** 2;
  return Math.round(6371 * 2 * Math.asin(Math.sqrt(h)));
}

const FAV_KEY = "waaha_favorites";

/** One line on how this month suits the place. */
function seasonLine(d: DestinationFull, en: boolean) {
  const month = new Intl.DateTimeFormat(en ? "en" : "ar-EG", { month: "long" }).format(new Date(2024, getCurrentMonth() - 1, 1));
  const s = getSeasonLabel(d.bestMonths, d.okMonths);
  if (s === "best") return en ? `${month} is one of its best months.` : `${month} من أحلى أوقاته.`;
  if (s === "ok") return en ? `${month} is a fair time to go.` : `${month} وقت مناسب ليه.`;
  return en
    ? `${month} is not its time. Best: ${formatMonths(d.bestMonths, "en")}.`
    : `${month} مش أحسن وقت ليه. الأحسن: ${formatMonths(d.bestMonths, "ar")}.`;
}

type Viewing = { title: string; src: string } | null;

const ctrlBtn =
  "flex h-11 w-11 items-center justify-center rounded-xl border border-[#12394d]/15 dark:border-white/15 bg-[#fffaf0]/97 dark:bg-[#12394d]/92 text-[#12394d] dark:text-white shadow-[0_4px_12px_rgba(0,0,0,0.25)] backdrop-blur-md hover:bg-white dark:hover:bg-[#12394d]";

export default function MapPage() {
  const { recommendation, loaded } = useRecommendation();
  const { locale } = useTranslations();
  const en = locale === "en";

  const [act, setAct] = useState<Act>("why");
  const [freeExplore, setFreeExplore] = useState(false);
  const [manualHighlight, setManualHighlight] = useState<string | null>(null);
  const [selectedSite, setSelectedSite] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [treatmentFilter, setTreatmentFilter] = useState<string | null>(null);
  const [sheetCollapsed, setSheetCollapsed] = useState(false);
  const [shared, setShared] = useState(false);
  const [userAt, setUserAt] = useState<[number, number] | null>(null);
  const [compare, setCompare] = useState<string[]>([]);
  const [favs, setFavs] = useState<string[]>([]);
  const [viewing, setViewing] = useState<Viewing>(null);

  // Saved places share the list the destination pages use.
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        setFavs(JSON.parse(localStorage.getItem(FAV_KEY) || "[]"));
      } catch {}
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const toggleFav = useCallback((id: string) => {
    setFavs((cur) => {
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const toggleCompare = useCallback((id: string) => {
    setCompare((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur.slice(-1), id]));
    setSheetCollapsed(false);
  }, []);

  // Deep link: read the URL once on load (?d=place&q=search&f=filter).
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const destId = p.get("d");
    const timer = setTimeout(() => {
      if (destId && DESTINATIONS.some((d) => d.id === destId)) {
        setFreeExplore(true);
        setManualHighlight(destId);
      }
      if (p.get("q")) setSearchQuery(p.get("q") || "");
      if (p.get("f")) setTreatmentFilter(p.get("f"));
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const recommendedDest = useMemo(() => {
    if (!recommendation) return null;
    const raw = DESTINATIONS.find((d) => d.id === recommendation.destinationId);
    return raw ? localizeDestination(raw, locale) : null;
  }, [recommendation, locale]);

  // Without a journey result there is no story: the map opens ready to explore.
  const exploring = freeExplore || (loaded && !recommendedDest);

  // Keep the URL in step with what is on screen, so it can be shared.
  useEffect(() => {
    if (!loaded) return;
    const params = new URLSearchParams();
    if (exploring && manualHighlight) params.set("d", manualHighlight);
    if (searchQuery) params.set("q", searchQuery);
    if (treatmentFilter) params.set("f", treatmentFilter);
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `/map?${qs}` : "/map");
  }, [loaded, exploring, manualHighlight, searchQuery, treatmentFilter]);

  // What the camera and the healing-site layer focus on.
  const highlighted = exploring ? manualHighlight : act === "why" ? null : (recommendedDest?.id ?? null);
  const showSubSites = exploring ? manualHighlight !== null : act !== "why";

  const destinations = useMemo(() => DESTINATIONS.map((d) => localizeDestination(d, locale)), [locale]);
  const allSites = useMemo(() => THERAPEUTIC_SITES.map((s) => localizeSite(s, locale)), [locale]);
  const focusedSubSites = useMemo(
    () => (highlighted ? allSites.filter((s) => s.destinationId === highlighted) : []),
    [highlighted, allSites],
  );

  const query = searchQuery.trim().toLowerCase();
  const results = useMemo(() => {
    if (!query) return null;
    const has = (t?: string) => !!t && t.toLowerCase().includes(query);
    return {
      places: destinations.filter((d) => has(d.name) || has(d.description) || d.treatments.some(has)),
      sites: allSites.filter((x) => has(x.name) || has(x.subtitle) || x.treatments.some(has)),
    };
  }, [query, destinations, allSites]);

  const nearest = useMemo(
    () =>
      userAt
        ? destinations
            .map((d) => ({ d, km: kmBetween(userAt, [d.lat, d.lng]) }))
            .sort((a, b) => a.km - b.km)
        : null,
    [userAt, destinations],
  );

  const handleSelectDestination = useCallback((id: string) => {
    setFreeExplore(true);
    setManualHighlight(id);
    setSelectedSite(null);
    setSheetCollapsed(false);
  }, []);

  const handleSelectSite = useCallback((id: string) => {
    setSelectedSite(id);
    setSheetCollapsed(false);
  }, []);

  const exploreAll = useCallback(() => {
    setFreeExplore(true);
    setManualHighlight(null);
    setSelectedSite(null);
  }, []);

  const restartStory = useCallback(() => {
    setFreeExplore(false);
    setManualHighlight(null);
    setSelectedSite(null);
    setSearchQuery("");
    setTreatmentFilter(null);
    setSheetCollapsed(false);
    setAct("why");
  }, []);

  const handleShare = useCallback(async () => {
    const url = window.location.href;
    const dest = manualHighlight ? destinations.find((d) => d.id === manualHighlight) : null;
    try {
      if (navigator.share) {
        await navigator.share({
          title: en ? "The Waha map" : "خريطة واحة",
          text: dest
            ? en
              ? `${dest.name} on the Waha map`
              : `${dest.name} على خريطة واحة`
            : en
              ? "Egypt's healing places on one map"
              : "أماكن الاستشفاء في مصر على خريطة واحدة",
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setShared(true);
        setTimeout(() => setShared(false), 2500);
      }
    } catch {
      /* the visitor cancelled the share sheet */
    }
  }, [manualHighlight, destinations, en]);

  const highlightedDest = manualHighlight ? (destinations.find((d) => d.id === manualHighlight) ?? null) : null;
  const site = selectedSite ? (focusedSubSites.find((s) => s.id === selectedSite) ?? null) : null;

  const controls = (
    <>
      <button type="button" onClick={handleShare} aria-label={en ? "Share this map" : "شارك الخريطة"} title={en ? "Share" : "شارك"} className={ctrlBtn}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
        </svg>
      </button>
      {exploring && recommendedDest && (
        <button type="button" onClick={restartStory} aria-label={en ? "Back to your story" : "ارجع لقصتك"} title={en ? "Your story" : "قصتك"} className={ctrlBtn}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
        </button>
      )}
    </>
  );

  return (
    <SiteLayout>
      <MotionConfig reducedMotion="user">
        <div className="map-shell relative w-full touch-manipulation bg-[#efe6d4] dark:bg-[#0a151f]" dir={en ? "ltr" : "rtl"}>
          {loaded && (
            <div className="absolute inset-0">
              <StoryMap
                destinations={destinations}
                subSites={allSites}
                recommendation={recommendation}
                highlighted={highlighted}
                showSubSites={showSubSites}
                onSelectDestination={handleSelectDestination}
                treatmentFilter={treatmentFilter}
                searchQuery={searchQuery}
                selectedSite={selectedSite}
                onSelectSite={handleSelectSite}
                extraControls={controls}
                roadTo={!exploring && act === "why" ? (recommendedDest?.id ?? null) : null}
                onUserLocation={(at) => {
                  setUserAt(at);
                  setManualHighlight(null);
                  setSelectedSite(null);
                  setFreeExplore(true);
                  setSheetCollapsed(false);
                }}
              />
            </div>
          )}

          {exploring && (
            <MapToolbar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              treatmentFilter={treatmentFilter}
              onFilterChange={setTreatmentFilter}
              onSearchFocus={() => setSheetCollapsed(false)}
              myNeed={recommendation?.need ?? null}
            />
          )}

          <p role="status" className="sr-only">
            {shared ? (en ? "Link copied" : "اتنسخ الرابط") : ""}
          </p>
          {shared && (
            <p className="absolute left-1/2 top-16 z-[1001] -translate-x-1/2 rounded-full bg-[#91b149] px-4 py-1.5 text-sm font-bold text-[#0a0f14] shadow-lg" aria-hidden="true">
              {en ? "Link copied" : "اتنسخ الرابط"}
            </p>
          )}

          {loaded && !exploring && recommendedDest && recommendation && (
            <BottomSheet collapsed={sheetCollapsed} onToggle={() => setSheetCollapsed((v) => !v)} collapsedLabel={recommendedDest.name} en={en}>
              <StoryOverlay
                act={act}
                onActChange={setAct}
                recommendation={recommendation}
                destination={recommendedDest}
                focusedSubSites={focusedSubSites}
                onExplore={exploreAll}
              />
            </BottomSheet>
          )}

          {loaded && exploring && (
            <BottomSheet
              collapsed={sheetCollapsed}
              onToggle={() => setSheetCollapsed((v) => !v)}
              collapsedLabel={highlightedDest ? highlightedDest.name : en ? "Places" : "الأماكن"}
              en={en}
            >
              <ExplorePanel
                dest={highlightedDest}
                sites={focusedSubSites}
                site={site}
                onSite={handleSelectSite}
                en={en}
                query={searchQuery.trim()}
                results={results}
                onPlace={handleSelectDestination}
                onClear={() => setSearchQuery("")}
                onSuggest={setSearchQuery}
                nearest={nearest}
                favs={favs}
                onFav={toggleFav}
                compare={compare.map((id) => destinations.find((d) => d.id === id)).filter((d): d is DestinationFull => !!d)}
                onCompare={toggleCompare}
                onView={setViewing}
                locale={locale}
              />
            </BottomSheet>
          )}
        </div>
        {viewing && <Viewer viewing={viewing} onClose={() => setViewing(null)} en={en} />}
      </MotionConfig>
    </SiteLayout>
  );
}

/**
 * The panel at the bottom (a floating card on wide screens). It shrinks to a pill so the whole
 * map can be seen, and the pill opens it again.
 */
function BottomSheet({
  collapsed,
  onToggle,
  collapsedLabel,
  en,
  children,
}: {
  collapsed: boolean;
  onToggle: () => void;
  collapsedLabel: string;
  en: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 z-[1000] px-3 md:px-6"
      style={{ bottom: "max(12px, env(safe-area-inset-bottom))" }}
      dir={en ? "ltr" : "rtl"}
    >
      <AnimatePresence initial={false} mode="wait">
        {collapsed ? (
          <motion.div
            key="collapsed"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            className="flex justify-center md:justify-start"
          >
            <button
              type="button"
              onClick={onToggle}
              aria-expanded="false"
              className="pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full border border-[#12394d]/15 dark:border-white/15 bg-[#fffaf0]/97 dark:bg-[#12394d]/95 px-5 text-sm font-bold text-[#12394d] dark:text-white shadow-[0_10px_30px_-8px_rgba(0,0,0,0.5)] backdrop-blur-xl hover:bg-white dark:hover:bg-[#12394d]"
            >
              {collapsedLabel}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m18 15-6-6-6 6" />
              </svg>
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="expanded"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.22 }}
            className="pointer-events-auto relative mx-auto w-full md:mx-0 md:max-w-sm"
          >
            <button
              type="button"
              onClick={onToggle}
              aria-expanded="true"
              aria-label={en ? "Shrink the panel to see the map" : "صغّر اللوحة عشان تشوف الخريطة"}
              className="absolute -top-3 left-1/2 z-10 flex h-6 w-14 -translate-x-1/2 items-center justify-center rounded-full border border-[#12394d]/15 dark:border-white/15 bg-[#fffaf0] dark:bg-[#12394d] shadow-md"
            >
              <span className="h-1 w-8 rounded-full bg-[#12394d]/50 dark:bg-white/50" />
            </button>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


const panelBox =
  "max-h-[min(44dvh,420px)] overflow-y-auto overscroll-contain rounded-2xl border border-[#12394d]/10 dark:border-white/10 bg-[#fffaf0]/97 dark:bg-[#12394d]/95 p-4 text-[#12394d] dark:text-white shadow-[0_20px_60px_-12px_rgba(0,0,0,0.5)] backdrop-blur-xl md:max-h-[min(70vh,520px)]";
const chip =
  "inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#12394d]/15 dark:border-white/15 bg-[#12394d]/10 dark:bg-white/10 px-3 text-xs font-bold text-[#12394d] dark:text-white hover:bg-[#12394d]/20 dark:hover:bg-white/20";

/**
 * What the panel shows while exploring, in this order of priority: comparing two places, search
 * results, one place (with its sites, 360° tours and videos), places nearest the visitor, a hint.
 */
function ExplorePanel({
  dest,
  sites,
  site,
  onSite,
  en,
  query,
  results,
  onPlace,
  onClear,
  onSuggest,
  nearest,
  favs,
  onFav,
  compare,
  onCompare,
  onView,
  locale,
}: {
  dest: DestinationFull | null;
  sites: TherapeuticSite[];
  site: TherapeuticSite | null;
  onSite: (id: string) => void;
  en: boolean;
  query: string;
  results: { places: DestinationFull[]; sites: TherapeuticSite[] } | null;
  onPlace: (id: string) => void;
  onClear: () => void;
  onSuggest: (q: string) => void;
  nearest: { d: DestinationFull; km: number }[] | null;
  favs: string[];
  onFav: (id: string) => void;
  compare: DestinationFull[];
  onCompare: (id: string) => void;
  onView: (v: Viewing) => void;
  locale: "ar" | "en";
}) {
  // Two places side by side.
  if (compare.length === 2) {
    const [a, b] = compare;
    const rows: [string, (d: DestinationFull) => string][] = [
      [en ? "From Cairo" : "من القاهرة", (d) => `${roadKm(d.id, d.distanceKm) ?? "—"} ${en ? "km" : "كم"}`],
      [en ? "Setting" : "الطبيعة", (d) => d.environment],
      [en ? "People come for" : "بيروحوها عشان", (d) => d.treatments.join(en ? ", " : "، ")],
      [en ? "Best time" : "أحسن وقت", (d) => formatMonths(d.bestMonths, locale)],
      [en ? "This month" : "الشهر ده", (d) => ({ best: en ? "In season" : "وقته", ok: en ? "Fair" : "مناسب", off: en ? "Not its time" : "مش وقته" })[getSeasonLabel(d.bestMonths, d.okMonths)]],
    ];
    return (
      <div className={panelBox}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-black">{en ? "Compare" : "قارن"}</h2>
          <button type="button" onClick={() => { onCompare(a.id); onCompare(b.id); }} className="min-h-9 px-1 text-xs font-semibold text-[#12394d]/80 dark:text-white/75 underline-offset-4 hover:underline">
            {en ? "Close comparison" : "اقفل المقارنة"}
          </button>
        </div>
        <table className="mt-3 w-full table-fixed text-start text-sm">
          <thead>
            <tr>
              <th className="w-[30%]" />
              {[a, b].map((d) => (
                <th key={d.id} scope="col" className="pb-2 text-start font-display text-base font-black">
                  <button type="button" onClick={() => onPlace(d.id)} className="text-start underline-offset-4 hover:underline">{d.name}</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, get]) => (
              <tr key={label} className="border-t border-[#12394d]/10 dark:border-white/10 align-top">
                <th scope="row" className="py-2 pe-2 text-start text-xs font-semibold text-[#12394d]/80 dark:text-white/65">{label}</th>
                <td className="py-2 pe-2">{get(a)}</td>
                <td className="py-2">{get(b)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Search results, or a clear "nothing found" with a way on.
  if (results && !dest) {
    const none = results.places.length === 0 && results.sites.length === 0;
    return (
      <div className={panelBox} role="status">
        {none ? (
          <>
            <p className="text-sm leading-relaxed">
              {en ? `Nothing found for “${query}”.` : `مالقيناش حاجة لـ «${query}».`}
              <span className="block text-[#12394d]/80 dark:text-white/70">{en ? "Try one of these:" : "جرّب واحدة من دول:"}</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(en ? ["Siwa", "sulphur", "sand", "Sinai"] : ["سيوة", "كبريت", "رمل", "سيناء"]).map((w) => (
                <button key={w} type="button" onClick={() => onSuggest(w)} className={chip}>
                  {w}
                </button>
              ))}
            </div>
            <button type="button" onClick={onClear} className="mt-3 min-h-9 text-sm font-semibold text-[#4f6d1a] dark:text-[#91b149] underline-offset-4 hover:underline">
              {en ? "Clear the search" : "امسح البحث"}
            </button>
          </>
        ) : (
          <>
            <p className="text-xs font-bold text-[#12394d]/80 dark:text-white/65">{en ? `Results for “${query}”` : `نتايج «${query}»`}</p>
            <ul className="mt-2 space-y-1.5">
              {results.places.map((d) => (
                <li key={d.id}>
                  <button type="button" onClick={() => onPlace(d.id)} className="w-full rounded-lg border border-[#12394d]/10 dark:border-white/10 bg-[#12394d]/5 dark:bg-white/5 p-2 text-start hover:bg-[#12394d]/10 dark:hover:bg-white/10">
                    <span className="block text-sm font-bold">{d.name}</span>
                    <span className="block truncate text-xs text-[#12394d]/80 dark:text-white/65">{d.environment}</span>
                  </button>
                </li>
              ))}
              {results.sites.map((x) => (
                <li key={x.id}>
                  <button type="button" onClick={() => { onPlace(x.destinationId); setTimeout(() => onSite(x.id), 0); }} className="w-full rounded-lg border border-[#12394d]/10 dark:border-white/10 bg-[#12394d]/5 dark:bg-white/5 p-2 text-start hover:bg-[#12394d]/10 dark:hover:bg-white/10">
                    <span className="block text-sm font-bold">{x.name}</span>
                    <span className="block truncate text-xs text-[#12394d]/80 dark:text-white/65">{x.subtitle}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    );
  }

  if (!dest) {
    return (
      <div className={panelBox}>
        {nearest ? (
          <>
            <p className="text-xs font-bold text-[#12394d]/80 dark:text-white/65">{en ? "Nearest to you" : "الأقرب ليك"}</p>
            <ul className="mt-2 space-y-1.5">
              {nearest.map(({ d, km }) => (
                <li key={d.id}>
                  <button type="button" onClick={() => onPlace(d.id)} className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#12394d]/10 dark:border-white/10 bg-[#12394d]/5 dark:bg-white/5 p-2 text-start hover:bg-[#12394d]/10 dark:hover:bg-white/10">
                    <span className="text-sm font-bold">{d.name}</span>
                    <span className="shrink-0 text-xs text-[#12394d]/80 dark:text-white/70">{en ? `${km} km away` : `${km} كم منك`}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-[#12394d]/80 dark:text-white/55">{en ? "Straight-line distance." : "المسافة في خط مستقيم."}</p>
          </>
        ) : (
          <>
            <p className="text-sm leading-relaxed text-[#12394d]/85 dark:text-white/85">
              {en
                ? "Tap a place on the map to see the healing sites inside it, or search above."
                : "دوس على أي مكان في الخريطة عشان تشوف المواقع العلاجية اللي جوّاه، أو دوّر من فوق."}
            </p>
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#12394d]/80 dark:text-white/70">
              <span><i className="me-1 inline-block h-2 w-2 rounded-full bg-[#91b149]" />{en ? "In season" : "وقته دلوقتي"}</span>
              <span><i className="me-1 inline-block h-2 w-2 rounded-full bg-[#f2b33d]" />{en ? "Fair time" : "وقت مناسب"}</span>
              <span><i className="me-1 inline-block h-2 w-2 rounded-full bg-[#9aa3ab]" />{en ? "Not its time" : "مش وقته"}</span>
            </p>
          </>
        )}
      </div>
    );
  }

  const saved = favs.includes(dest.id);
  const comparing = compare.some((d) => d.id === dest.id);
  const tours: Tour[] = TOURS.filter((t) => t.destination === dest.id).map((t) => localizeTour(t, locale));
  const videos: Video[] = VIDEOS.filter((v) => v.destination === dest.id && v.bunnyId);
  const siteTour = site ? tours.find((t) => t.id === site.id) : undefined;
  const photo = site ? SITE_PHOTOS[SITE_PHOTO_ID[site.id] ?? ""] : undefined;
  const km = roadKm(dest.id, dest.distanceKm);
  const title = (v: Video) => (en && v.titleEn) || v.title;

  return (
    <div className={panelBox}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-black">{dest.name}</h2>
          <p className="mt-0.5 text-xs text-[#12394d]/80 dark:text-white/70">
            {km ? (en ? `${km} km from Cairo · ` : `${km} كم من القاهرة · `) : ""}
            {seasonLine(dest, en)}
          </p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <button type="button" onClick={() => onFav(dest.id)} aria-pressed={saved} aria-label={saved ? (en ? `Remove ${dest.name} from saved` : `شيل ${dest.name} من المحفوظ`) : en ? `Save ${dest.name}` : `احفظ ${dest.name}`} className={`flex h-9 w-9 items-center justify-center rounded-full border ${saved ? "border-[#5a7a1f] dark:border-[#91b149] bg-[#91b149] text-[#0a0f14]" : "border-[#12394d]/20 dark:border-white/20 text-[#12394d] dark:text-white hover:bg-[#12394d]/10 dark:hover:bg-white/10"}`}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 21s-7-4.4-9.3-9A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 9.3 6c-2.3 4.6-9.3 9-9.3 9Z" />
            </svg>
          </button>
          <button type="button" onClick={() => onCompare(dest.id)} aria-pressed={comparing} className={`min-h-9 rounded-full border px-3 text-xs font-bold ${comparing ? "border-[#5a7a1f] dark:border-[#91b149] bg-[#91b149] text-[#0a0f14]" : "border-[#12394d]/20 dark:border-white/20 text-[#12394d] dark:text-white hover:bg-[#12394d]/10 dark:hover:bg-white/10"}`}>
            {comparing ? (en ? "Pick one more" : "اختار مكان تاني") : en ? "Compare" : "قارن"}
          </button>
        </div>
      </div>

      {site ? (
        <div className="mt-3 overflow-hidden rounded-xl border border-[#5a7a1f]/40 dark:border-[#91b149]/40 bg-[#12394d]/5 dark:bg-white/5">
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo.replace("/q_auto/", "/c_fill,w_640,h_300,q_auto/")} alt="" loading="lazy" className="aspect-[32/15] w-full object-cover" />
          )}
          <div className="p-3">
            <p className="text-sm font-bold">{site.name}</p>
            <p className="mt-0.5 text-xs text-[#12394d]/80 dark:text-white/65">{site.subtitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-[#12394d]/85 dark:text-white/85">{site.pitch}</p>
            {siteTour && (
              <button type="button" onClick={() => onView({ title: siteTour.name, src: buildKuulaUrl(siteTour.kuulaId) })} className={`${chip} mt-3`}>
                {en ? "See it in 360°" : "شوفه 360°"}
              </button>
            )}
          </div>
        </div>
      ) : (
        <p className="mt-2 text-sm leading-relaxed text-[#12394d]/80 dark:text-white/80">{dest.description}</p>
      )}

      {(tours.length > 0 || videos.length > 0) && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tours.filter((t) => t.id !== siteTour?.id).slice(0, 4).map((t) => (
            <button key={t.id} type="button" onClick={() => onView({ title: t.name, src: buildKuulaUrl(t.kuulaId) })} className={chip}>
              <span dir="ltr">360°</span> {t.name}
            </button>
          ))}
          {videos.slice(0, 2).map((v) => (
            <button key={v.id} type="button" onClick={() => onView({ title: title(v), src: bunnyEmbedUrl(v).replace("autoplay=false", "autoplay=true") })} className={chip}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" /></svg>
              <span className="max-w-[12rem] truncate">{title(v)}</span>
            </button>
          ))}
        </div>
      )}

      {sites.length > 0 && (
        <>
          <p className="mt-3 text-xs font-bold text-[#12394d]/80 dark:text-white/65">
            {en ? `${sitesCount(sites.length, true)} inside ${dest.name}` : `${sitesCount(sites.length, false)} جوّه ${dest.name}`}
          </p>
          <ul className="mt-1.5 space-y-1.5">
            {sites.map((x) => {
              const ph = SITE_PHOTOS[SITE_PHOTO_ID[x.id] ?? ""];
              return (
                <li key={x.id}>
                  <button type="button" onClick={() => onSite(x.id)} aria-pressed={site?.id === x.id} className={`flex w-full items-center gap-2.5 rounded-lg border p-2 text-start ${site?.id === x.id ? "border-[#5a7a1f] dark:border-[#91b149] bg-[#91b149]/15" : "border-[#12394d]/10 dark:border-white/10 bg-[#12394d]/5 dark:bg-white/5 hover:bg-[#12394d]/10 dark:hover:bg-white/10"}`}>
                    {ph && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={ph.replace("/q_auto/", "/c_fill,w_96,h_96,q_auto/")} alt="" loading="lazy" className="h-11 w-11 shrink-0 rounded-md object-cover" />
                    )}
                    <span className="min-w-0">
                      <span className="block text-sm font-bold leading-tight">{x.name}</span>
                      <span className="block truncate text-xs text-[#12394d]/80 dark:text-white/65">{x.subtitle}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <Link href={`/destination/${dest.id}`} className="mt-4 block w-full rounded-full bg-[#91b149] py-2.5 text-center text-sm font-bold text-[#0a0f14] no-underline hover:bg-[#a3c45a]">
        {en ? `Discover ${dest.name}` : `اكتشف ${dest.name}`}
      </Link>
    </div>
  );
}

/** A 360° tour or a video over the map. Escape, the close button or the backdrop closes it. */
function Viewer({ viewing, onClose, en }: { viewing: NonNullable<Viewing>; onClose: () => void; en: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    const opener = document.activeElement as HTMLElement | null;
    return () => opener?.focus?.();
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={viewing.title}
      className="m-auto h-[min(80dvh,640px)] w-[min(94vw,1000px)] overflow-hidden rounded-2xl bg-black p-0 text-white backdrop:bg-black/70"
      dir={en ? "ltr" : "rtl"}
    >
      <div className="flex h-12 items-center justify-between gap-3 px-4">
        <p className="truncate text-sm font-bold">{viewing.title}</p>
        <button type="button" onClick={onClose} className="min-h-10 rounded-full bg-white/10 px-4 text-sm font-semibold hover:bg-white/20" autoFocus>
          {en ? "Close" : "اقفل"}
        </button>
      </div>
      <iframe
        src={viewing.src}
        title={viewing.title}
        allow="autoplay; encrypted-media; fullscreen; gyroscope; accelerometer; xr-spatial-tracking"
        allowFullScreen
        className="h-[calc(100%-3rem)] w-full border-0"
      />
    </dialog>
  );
}
