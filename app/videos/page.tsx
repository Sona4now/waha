"use client";

import { useState } from "react";
import SiteLayout from "@/components/site/SiteLayout";
import PageHero from "@/components/site/PageHero";
import VideoCard from "@/components/site/VideoCard";
import { useTranslations } from "@/components/site/LocaleProvider";
import { CATEGORY_LABELS, VIDEOS, type VideoCategory } from "@/data/videos";
import { wrap } from "@/lib/ui";

export default function VideosPage() {
  const { locale } = useTranslations();
  const isEn = locale === "en";
  const [active, setActive] = useState<VideoCategory | "all">("all");
  const categories = (Object.keys(CATEGORY_LABELS) as VideoCategory[]).filter((c) =>
    VIDEOS.some((v) => v.category === c),
  );
  const list = active === "all" ? VIDEOS : VIDEOS.filter((v) => v.category === active);

  return (
    <SiteLayout>
      <div className="min-h-screen bg-surface text-ink">
        <PageHero
          title={isEn ? "Videos from the places" : "فيديوهات من المكان"}
          subtitle={
            isEn
              ? "Films, field trips, reports and interviews about natural healing in Egypt."
              : "أفلام ورحلات وتقارير ومقابلات عن الاستشفاء من الطبيعة في مصر."
          }
        />
        <div className={`${wrap} pb-24`}>
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto border-b border-line px-5 pb-6 sm:mx-0 sm:flex-wrap sm:px-0">
            {(["all", ...categories] as const).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={active === c}
                onClick={() => setActive(c)}
                className={`shrink-0 rounded-full border px-5 py-2.5 text-[0.95rem] font-semibold transition-colors ${
                  active === c
                    ? "border-navy bg-navy text-white dark:border-olive dark:bg-olive dark:text-navy"
                    : "border-line text-ink hover:bg-raised"
                }`}
              >
                {c === "all" ? (isEn ? "All" : "الكل") : CATEGORY_LABELS[c][isEn ? "en" : "ar"]}
              </button>
            ))}
          </div>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
