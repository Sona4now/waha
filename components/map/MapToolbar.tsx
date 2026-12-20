"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "@/components/site/LocaleProvider";

/** Filters use the Egypt journey's own words; each covers the treatments behind it. */
const NEED_CHIPS = [
  { key: "body", labelAr: "جسمك", labelEn: "Your body" },
  { key: "mind", labelAr: "دماغك", labelEn: "Your mind" },
  { key: "relax", labelAr: "تغيير جو", labelEn: "A change of air" },
] as const;

interface Props {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  treatmentFilter: string | null;
  onFilterChange: (f: string | null) => void;
  /** Called when the search input gets focus — parent can collapse overlays etc. */
  onSearchFocus?: () => void;
  /** The need the visitor picked in the journey, for the "Like my journey" chip. */
  myNeed?: string | null;
}

/**
 * Floating top toolbar for the map — houses the search field and a
 * horizontal row of treatment filter chips.
 *
 * Positioned below the site nav (72px) and respects iOS safe areas.
 * Uses glass-morphism so the map stays visible behind it.
 */
export default function MapToolbar({
  searchQuery,
  onSearchChange,
  treatmentFilter,
  onFilterChange,
  onSearchFocus,
  myNeed = null,
}: Props) {
  const { locale } = useTranslations();
  const isEn = locale === "en";
  const [expanded, setExpanded] = useState(false);

  const hasActiveFilter = treatmentFilter !== null;
  const hasQuery = searchQuery.length > 0;

  // The displayed filter chip label (when active) needs to swap to English
  // even though the canonical filter value is the Arabic key.
  const activeFilterLabel = hasActiveFilter
    ? isEn
      ? (NEED_CHIPS.find((c) => c.key === treatmentFilter)?.labelEn ?? treatmentFilter)
      : (NEED_CHIPS.find((c) => c.key === treatmentFilter)?.labelAr ?? treatmentFilter)
    : isEn
      ? "Filter"
      : "فلتر";

  return (
    <div
      className="absolute z-[999] pointer-events-none"
      dir={isEn ? "ltr" : "rtl"}
      style={{
        // The map's control column sits at the inline end (44px + 12px margin).
        top: "max(12px, env(safe-area-inset-top))",
        insetInlineStart: "12px",
        insetInlineEnd: "68px",
      }}
    >
      <div className="pointer-events-auto flex flex-col gap-2 items-stretch max-w-md">
        {/* Search pill */}
        <div className="relative flex items-center bg-[#fffaf0]/97 dark:bg-[#12394d]/92 backdrop-blur-xl border border-[#12394d]/15 dark:border-white/15 rounded-full shadow-[0_4px_16px_rgba(0,0,0,0.25)] overflow-hidden">
          <span
            className="flex-shrink-0 ps-3 pe-1 text-[#12394d]/80 dark:text-white/70"
            aria-hidden="true"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onFocus={onSearchFocus}
            placeholder={
              isEn
                ? "Search a place or a healing site"
                : "دوّر على مكان أو موقع علاجي"
            }
            aria-label={isEn ? "Search the map" : "ابحث في الخريطة"}
            className="flex-1 bg-transparent text-[#12394d] dark:text-white text-base font-semibold placeholder:text-[#12394d]/75 dark:placeholder:text-white/60 focus:outline-none py-2.5 px-1 min-w-0"
          />
          {hasQuery && (
            <button
              onClick={() => onSearchChange("")}
              aria-label={isEn ? "Clear search" : "مسح البحث"}
              className="flex-shrink-0 w-9 h-9 rounded-full hover:bg-[#12394d]/10 dark:hover:bg-white/10 text-[#12394d]/80 dark:text-white/60 hover:text-[#12394d] dark:hover:text-white flex items-center justify-center transition-colors ml-1"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          )}
          <button
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-label={
              expanded
                ? isEn
                  ? "Hide filters"
                  : "إخفاء الفلاتر"
                : isEn
                  ? "Treatment filters"
                  : "فلاتر العلاج"
            }
            className={`flex-shrink-0 flex items-center gap-1 px-3 h-9 ml-1 mr-1 rounded-full text-xs font-bold transition-colors ${
              hasActiveFilter
                ? "bg-[#91b149] text-[#0a0f14]"
                : "bg-[#12394d]/10 dark:bg-white/10 hover:bg-[#12394d]/20 dark:hover:bg-white/20 text-[#12394d] dark:text-white"
            }`}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </svg>
            <span>{activeFilterLabel}</span>
          </button>
        </div>

        {/* Filter chip row */}
        <AnimatePresence>
          {(expanded || hasActiveFilter) && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex gap-1.5 overflow-x-auto no-scrollbar py-0.5"
              role="group"
              aria-label={isEn ? "Treatment filters" : "فلاتر العلاج"}
            >
              <button
                onClick={() => onFilterChange(null)}
                aria-pressed={!hasActiveFilter}
                className={`flex-shrink-0 inline-flex items-center gap-1 px-3 h-9 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  !hasActiveFilter
                    ? "bg-[#91b149] text-[#0a0f14] shadow-md"
                    : "bg-[#fffaf0]/97 dark:bg-[#12394d]/92 backdrop-blur-md border border-[#12394d]/15 dark:border-white/15 text-[#12394d]/80 dark:text-white/80 hover:bg-white dark:hover:bg-[#12394d]"
                }`}
              >
                <span>{isEn ? "All" : "الكل"}</span>
              </button>
              {NEED_CHIPS.map((c) => (
                <button
                  key={c.key}
                  onClick={() =>
                    onFilterChange(treatmentFilter === c.key ? null : c.key)
                  }
                  aria-pressed={treatmentFilter === c.key}
                  className={`flex-shrink-0 inline-flex items-center gap-1 px-3 h-9 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                    treatmentFilter === c.key
                      ? "bg-[#91b149] text-[#0a0f14] shadow-md"
                      : "bg-[#fffaf0]/97 dark:bg-[#12394d]/92 backdrop-blur-md border border-[#12394d]/15 dark:border-white/15 text-[#12394d]/80 dark:text-white/80 hover:bg-white dark:hover:bg-[#12394d]"
                  }`}
                >
                  <span>{isEn ? c.labelEn : c.labelAr}</span>
                  {myNeed === c.key && (
                    <span className="rounded-full bg-[#12394d]/20 dark:bg-white/20 px-1.5 text-xs">{isEn ? "your pick" : "اختيارك"}</span>
                  )}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
