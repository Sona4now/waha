"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import SiteLayout from "@/components/site/SiteLayout";
import PageHero from "@/components/site/PageHero";
import { useTranslations } from "@/components/site/LocaleProvider";
import { TOURS, tourThumbnailUrl, buildKuulaUrl, localizeTour, type Tour } from "@/data/tours";

export default function ToursPage() {
  const { t, locale } = useTranslations();
  const [activeFilter, setActiveFilter] = useState<
    "all" | "bahariya" | "siwa" | "shagie-farms"
  >("all");
  const [activeTour, setActiveTour] = useState<Tour | null>(null);

  const localizedTours = TOURS.map((tour) => localizeTour(tour, locale));
  const filteredTours =
    activeFilter === "all"
      ? localizedTours
      : localizedTours.filter((t) => t.destination === activeFilter);

  const filters = [
    {
      id: "all" as const,
      label: locale === "en" ? "All tours" : "جميع الجولات",
      count: TOURS.length,
    },
    {
      id: "bahariya" as const,
      label: locale === "en" ? "Bahariya" : "الواحات البحرية",
      count: TOURS.filter((t) => t.destination === "bahariya").length,
    },
    {
      id: "siwa" as const,
      label: locale === "en" ? "Siwa" : "سيوة",
      count: TOURS.filter((t) => t.destination === "siwa").length,
    },
    {
      id: "shagie-farms" as const,
      label: locale === "en" ? "Shagie Farms" : "مزارع شجيع",
      count: TOURS.filter((t) => t.destination === "shagie-farms").length,
    },
  ];

  return (
    <SiteLayout>
      <PageHero
        title={t("toursPage.title")}
        subtitle={t("toursPage.subtitle")}
        breadcrumb={[
          { label: t("nav.home"), href: "/home" },
          { label: t("nav.tours") },
        ]}
      />

      <section className="max-w-[1280px] mx-auto px-4 md:px-6 py-8 md:py-12">
        <p className="mb-8 max-w-3xl leading-loose text-muted">
          {locale === "en"
            ? "Drag to look around, scroll to zoom, and use full screen for the best view."
            : "اسحب بصباعك أو بالماوس عشان تبص حواليك، وقرّب بعجلة الماوس، وافتحها ملء الشاشة لأحسن مشهد."}
        </p>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => {
                setActiveFilter(f.id);
                setActiveTour(null);
              }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${
                activeFilter === f.id
                  ? "bg-navy text-white dark:bg-olive dark:text-navy"
                  : "bg-card text-ink border border-line hover:bg-raised"
              }`}
            >
              {f.label}
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  activeFilter === f.id
                    ? "bg-white/20 text-white"
                    : "bg-surface text-muted"
                }`}
              >
                {f.count}
              </span>
            </button>
          ))}
        </div>

        {/* Active Tour Viewer */}
        <AnimatePresence mode="wait">
          {activeTour && (
            <motion.div
              key={activeTour.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="mb-8"
            >
              <div className="bg-navy rounded-2xl overflow-hidden shadow-2xl border border-line">
                {/* Header */}
                <div className="p-5 flex items-center justify-between gap-4 border-b border-white/10">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="min-w-0">
                      <h3 className="font-bold text-white text-lg truncate">
                        {activeTour.name}
                      </h3>
                      <p className="text-white/50 text-xs truncate">
                        {activeTour.subtitle} · {activeTour.destinationName}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTour(null)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-all flex-shrink-0"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                    <span className="hidden sm:inline">
                      {locale === "en" ? "Close" : "إغلاق"}
                    </span>
                  </button>
                </div>

                {/* Kuula iframe — responsive height. Fixed 640px broke mobile
                    (covered the full screen on iPhone SE). h-[60vh] keeps it
                    proportional to the device, capped at 640px on desktop. */}
                <div className="relative w-full h-[60vh] min-h-[400px] max-h-[640px] md:h-[640px]">
                  <iframe
                    src={buildKuulaUrl(activeTour.kuulaId)}
                    className="absolute inset-0 w-full h-full border-0"
                    allowFullScreen
                    allow="xr-spatial-tracking; gyroscope; accelerometer; fullscreen"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title={activeTour.name}
                  />
                </div>

                {/* Description footer */}
                <div className="p-5 bg-navy">
                  <p className="text-white/70 text-sm leading-relaxed">
                    {activeTour.description}
                  </p>
                  <Link
                    href={`/destination/${activeTour.destination}`}
                    className="inline-flex items-center gap-1.5 mt-3 text-[#91b149] hover:text-[#a3c45a] text-sm font-semibold transition-colors no-underline"
                  >
                    {locale === "en"
                      ? `Read more about ${activeTour.destinationName}`
                      : `اقرأ المزيد عن ${activeTour.destinationName}`}
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tours Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTours.map((tour, i) => (
            <motion.button
              key={tour.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.4 }}
              onClick={() => {
                setActiveTour(tour);
                setTimeout(() => {
                  document
                    .querySelector("iframe")
                    ?.scrollIntoView({ behavior: "smooth", block: "center" });
                }, 100);
              }}
              className={`group text-right bg-card rounded-2xl overflow-hidden shadow-sm border-2 transition-all duration-300 ${
                activeTour?.id === tour.id
                  ? "border-[#1d5770] ring-2 ring-[#1d5770]/20"
                  : "border-transparent hover:border-line dark:hover:border-[#1e3a5f]"
              }`}
            >
              {/* Thumbnail */}
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={tourThumbnailUrl(tour.thumbnail)}
                  alt={tour.name}
                  fill
                  className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                {/* 360 Badge */}
                <div className="absolute top-3 right-3">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-sm border border-white/20">
                    <span className="text-xs font-bold text-[#91b149] ">
                      360°
                    </span>
                  </div>
                </div>

                {/* Play Button */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="#1d5770"
                    >
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </div>

                {/* Destination Tag */}
                <div className="absolute bottom-3 right-3">
                  <span
                    className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full bg-white text-navy"
                    
                  >
                    {tour.destinationName}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-5">
                <h3
                  className="font-bold text-lg text-ink mb-1  transition-colors"
                >
                  {tour.name}
                </h3>
                <p className="text-xs text-muted mb-3">{tour.subtitle}</p>
                <p className="text-sm text-muted leading-relaxed line-clamp-2">
                  {tour.description}
                </p>

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-muted flex items-center gap-1">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    {locale === "en" ? "Immersive experience" : "تجربة غامرة"}
                  </span>
                  <span className="text-xs font-bold text-link flex items-center gap-1 group-hover:gap-2 transition-all">
                    {locale === "en" ? "Explore" : "استكشف"}
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Empty State */}
        {filteredTours.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted text-sm mb-3">
              {locale === "en"
                ? "No tours available right now"
                : "لا توجد جولات متاحة حالياً"}
            </p>
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
