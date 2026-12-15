"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import SiteLayout from "@/components/site/SiteLayout";
import PageHero from "@/components/site/PageHero";
import Reveal from "@/components/site/Reveal";
import {
  ACHIEVEMENTS,
  getUnlockedAchievements,
  getUserState,
  type UserState,
} from "@/lib/achievements";
import { useTranslations } from "@/components/site/LocaleProvider";

export default function AchievementsPage() {
  const { t, locale } = useTranslations();
  const [unlocked] = useState<string[]>(() => getUnlockedAchievements());
  const [state] = useState<UserState | null>(() => getUserState());

  const unlockedSet = new Set(unlocked);
  const progress = Math.round(
    (unlocked.length / ACHIEVEMENTS.length) * 100
  );

  return (
    <SiteLayout>
      <PageHero
        title={t("achievementsPage.title")}
        subtitle={t("achievementsPage.subtitle")}
        breadcrumb={[
          { label: t("nav.home"), href: "/home" },
          { label: t("nav.achievements") },
        ]}
      />

      <section
        className="py-16 bg-surface"
        dir={locale === "en" ? "ltr" : "rtl"}
      >
        <div className="max-w-5xl mx-auto px-6">
          <div className="mb-12 border-y border-line py-8">
            <p className="text-2xl font-bold">
              {locale === "en"
                ? `${unlocked.length} of ${ACHIEVEMENTS.length} unlocked`
                : `فتحت ${unlocked.length} من ${ACHIEVEMENTS.length}`}
            </p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-raised">
              <div className="h-full rounded-full bg-olive" style={{ width: `${progress}%` }} />
            </div>
          </div>

          {/* Achievements Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {ACHIEVEMENTS.map((achievement, i) => {
              const isUnlocked = unlockedSet.has(achievement.id);
              return (
                <Reveal key={achievement.id} delay={i * 0.06}>
                  <motion.div
                                        className={`relative rounded-2xl border p-6 pt-14 transition-all h-full ${
                      isUnlocked
                        ? "border-olive bg-card"
                        : "border-line bg-surface"
                    }`}
                  >
                    {/* Lock overlay */}
                    {!isUnlocked && (
                      <div className="absolute top-5 start-5 w-7 h-7 rounded-full bg-[#12394d]/10 dark:bg-white/10 flex items-center justify-center">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-muted"
                        >
                          <rect
                            x="3"
                            y="11"
                            width="18"
                            height="11"
                            rx="2"
                            ry="2"
                          />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                      </div>
                    )}

                    {/* Unlocked check */}
                    {isUnlocked && (
                      <div className="absolute top-5 start-5 w-7 h-7 rounded-full bg-olive flex items-center justify-center shadow-md">
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#0d2a39"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </div>
                    )}

                    
                    <h3 className="font-bold text-lg text-ink mb-1">
                      {locale === "en"
                        ? achievement.titleEn ?? achievement.title
                        : achievement.title}
                    </h3>
                    <p className="text-sm text-muted leading-relaxed">
                      {locale === "en"
                        ? achievement.descriptionEn ?? achievement.description
                        : achievement.description}
                    </p>
                  </motion.div>
                </Reveal>
              );
            })}
          </div>

          {/* Empty state */}
          {unlocked.length === 0 && (
            <Reveal delay={0.5}>
              <div className="mt-8 text-center p-6 bg-raised rounded-2xl">
                <p className="text-ink">
                  {locale === "en"
                    ? "Start exploring the site to unlock your first achievements"
                    : "ابدأ استكشاف الموقع لفتح إنجازاتك الأولى"}
                </p>
              </div>
            </Reveal>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}
