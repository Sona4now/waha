"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import SiteLayout from "@/components/site/SiteLayout";
import { DESTINATIONS, type DestinationFull } from "@/data/siteData";
import { useRecommendation } from "@/hooks/useRecommendation";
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

const ctrlBtn =
  "flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[#12394d]/92 text-white shadow-[0_4px_12px_rgba(0,0,0,0.25)] backdrop-blur-md hover:bg-[#12394d]";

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
        <div className="map-shell relative w-full touch-manipulation bg-[#0a151f]" dir={en ? "ltr" : "rtl"}>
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
              />
            </div>
          )}

          {exploring && (
            <MapToolbar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              treatmentFilter={treatmentFilter}
              onFilterChange={setTreatmentFilter}
              onSearchFocus={() => setSheetCollapsed(true)}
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
              collapsedLabel={highlightedDest ? highlightedDest.name : en ? "Pick a place" : "اختار مكان"}
              en={en}
            >
              <ExplorePanel dest={highlightedDest} sites={focusedSubSites} site={site} onSite={handleSelectSite} en={en} />
            </BottomSheet>
          )}
        </div>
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
              className="pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-[#12394d]/95 px-5 text-sm font-bold text-white shadow-[0_10px_30px_-8px_rgba(0,0,0,0.5)] backdrop-blur-xl hover:bg-[#12394d]"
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
              className="absolute -top-3 left-1/2 z-10 flex h-6 w-14 -translate-x-1/2 items-center justify-center rounded-full border border-white/15 bg-[#12394d] shadow-md"
            >
              <span className="h-1 w-8 rounded-full bg-white/50" />
            </button>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** What the panel shows while exploring: a hint, a place with its sites, or one site. */
function ExplorePanel({
  dest,
  sites,
  site,
  onSite,
  en,
}: {
  dest: DestinationFull | null;
  sites: TherapeuticSite[];
  site: TherapeuticSite | null;
  onSite: (id: string) => void;
  en: boolean;
}) {
  if (!dest) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#12394d]/95 p-4 text-white shadow-[0_20px_60px_-12px_rgba(0,0,0,0.5)] backdrop-blur-xl">
        <p className="text-sm leading-relaxed text-white/85">
          {en
            ? "Tap a place on the map to see the healing sites inside it, or search above."
            : "دوس على أي مكان في الخريطة عشان تشوف المواقع العلاجية اللي جوّاه، أو دوّر من فوق."}
        </p>
      </div>
    );
  }

  return (
    <div className="max-h-[min(44dvh,420px)] overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-[#12394d]/95 p-4 text-white shadow-[0_20px_60px_-12px_rgba(0,0,0,0.5)] backdrop-blur-xl md:max-h-[min(70vh,520px)]">
      <h2 className="font-display text-xl font-black">{dest.name}</h2>

      {site ? (
        <div className="mt-2 rounded-xl border border-[#91b149]/40 bg-white/5 p-3">
          <p className="text-sm font-bold">{site.name}</p>
          <p className="mt-0.5 text-xs text-white/65">{site.subtitle}</p>
          <p className="mt-2 text-sm leading-relaxed text-white/85">{site.pitch}</p>
        </div>
      ) : (
        <p className="mt-1.5 text-sm leading-relaxed text-white/80">{dest.description}</p>
      )}

      {sites.length > 0 && (
        <>
          <p className="mt-3 text-xs font-bold text-white/65">
            {en ? `${sitesCount(sites.length, true)} inside ${dest.name}` : `${sitesCount(sites.length, false)} جوّه ${dest.name}`}
          </p>
          <ul className="mt-1.5 space-y-1.5">
            {sites.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onSite(s.id)}
                  aria-pressed={site?.id === s.id}
                  className={`w-full rounded-lg border p-2 text-start ${site?.id === s.id ? "border-[#91b149] bg-[#91b149]/15" : "border-white/10 bg-white/5 hover:bg-white/10"}`}
                >
                  <span className="block text-sm font-bold leading-tight">{s.name}</span>
                  <span className="block truncate text-xs text-white/65">{s.subtitle}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <Link
        href={`/destination/${dest.id}`}
        className="mt-4 block w-full rounded-full bg-[#91b149] py-2.5 text-center text-sm font-bold text-[#0a0f14] no-underline hover:bg-[#a3c45a]"
      >
        {en ? `Discover ${dest.name}` : `اكتشف ${dest.name}`}
      </Link>
    </div>
  );
}
