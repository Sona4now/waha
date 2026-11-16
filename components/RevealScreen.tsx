"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Destination } from "@/data/destinations";
import Particles from "./Particles";
import ParallaxBackdrop from "./ParallaxBackdrop";
import { DESTINATIONS } from "@/data/siteData";
import { localizeDestination } from "@/lib/localize";
import { VIDEOS, bunnyEmbedUrl } from "@/data/videos";
import { CONTACT_PHONE_INTL } from "@/lib/siteMeta";
import { useTranslations } from "@/components/site/LocaleProvider";
import { useIntroVoice } from "@/hooks/useIntroVoice";
import type { IntroVoId } from "@/lib/introAudio";
import type { Answers } from "@/utils/getRecommendation";
import { useState, useEffect } from "react";

interface Props {
  destination: Destination;
  answers?: Partial<Answers>;
  onExplore: () => void;
  onShare: () => void;
  onRetry: () => void;
}

const NEED: Record<string, { ar: string; en: string }> = {
  body:  { ar: "جسمك يحتاج راحة",       en: "Your body needs relief"      },
  mind:  { ar: "عقلك يحتاج صفاء",       en: "Your mind needs clarity"     },
  relax: { ar: "روحك تحتاج استرخاء",    en: "Your soul needs relaxation"  },
};
const ENV: Record<string, { ar: string; en: string }> = {
  sea:       { ar: "والبحر هو مكانك",    en: "and the sea calls you home"       },
  desert:    { ar: "والصحراء هي مكانك", en: "and the desert calls you home"    },
  mountains: { ar: "والجبال هي مكانك",  en: "and the mountains call you home"  },
  oasis:     { ar: "والواحات هي مكانك", en: "and the oases call you home"      },
};
const STYLE: Record<string, { ar: string; en: string }> = {
  calm:        { ar: "في رحلة هادئة ومريحة",        en: "on a calm, peaceful journey"    },
  exploratory: { ar: "في رحلة استكشافية مثيرة",     en: "on an exploratory adventure"    },
  deep:        { ar: "في رحلة عميقة ومؤثرة",        en: "on a deep, meaningful journey"  },
};

const REST: Record<string, { ar: string; en: string }> = {
  long:     { ar: "بقالك كتير ما ارتحتش بجد",        en: "It has been a long time since you truly rested" },
  remember: { ar: "لسه فاكر إحساس الراحة",           en: "You still remember what rest feels like" },
  forgot:   { ar: "آن الأوان تفتكر إحساس الراحة",    en: "It is time to remember what rest feels like" },
};

function buildWhy(answers: Partial<Answers> | undefined, locale: "ar" | "en"): string {
  if (!answers) return "";
  const sep = locale === "ar" ? "، " : " — ";
  return [
    answers.rest        && REST[answers.rest]?.[locale],
    answers.need        && NEED[answers.need]?.[locale],
    answers.environment && ENV[answers.environment]?.[locale],
    answers.journeyStyle && STYLE[answers.journeyStyle]?.[locale],
  ].filter(Boolean).join(sep);
}

/** Groups months into cyclic runs, e.g. [10,11,3,4] -> "Oct - Nov, Mar - Apr". */
function formatMonths(months: number[], locale: "ar" | "en"): string {
  if (!months.length) return "";
  const fmt = new Intl.DateTimeFormat(locale === "en" ? "en" : "ar-EG", { month: "long" });
  const name = (m: number) => fmt.format(new Date(2024, m - 1, 1));
  const set = new Set(months);
  const starts = months.filter((m) => !set.has(m === 1 ? 12 : m - 1));
  if (!starts.length) return locale === "en" ? "All year" : "طوال السنة";
  return starts
    .map((start) => {
      let end = start;
      while (set.has(end === 12 ? 1 : end + 1)) end = end === 12 ? 1 : end + 1;
      return start === end ? name(start) : `${name(start)} – ${name(end)}`;
    })
    .join(locale === "en" ? ", " : "، ");
}

type Phase = "blackout" | "name" | "full";

export default function RevealScreen({ destination, answers, onExplore, onShare, onRetry }: Props) {
  const { locale } = useTranslations();
  const why = buildWhy(answers, locale);
  const [actionVoice, setActionVoice] = useState<IntroVoId | null>(null);
  const [phase, setPhase] = useState<Phase>("blackout");
  const [videoOpen, setVideoOpen] = useState(false);

  const fullRaw = DESTINATIONS.find((d) => d.id === destination.id);
  const full = fullRaw ? localizeDestination(fullRaw, locale) : undefined;
  const video = VIDEOS.find(
    (v) => v.category === "destination" && v.destination === destination.id && v.bunnyId,
  );
  const facts = [
    full?.distanceKm != null && {
      label: locale === "en" ? "From Cairo" : "من القاهرة",
      value: locale === "en" ? `${full.distanceKm} km` : `${full.distanceKm} كم`,
    },
    full?.bestMonths?.length && {
      label: locale === "en" ? "Best time" : "أفضل وقت",
      value: formatMonths(full.bestMonths, locale),
    },
    full?.duration && {
      label: locale === "en" ? "Suggested stay" : "المدة المقترحة",
      value: full.duration,
    },
  ].filter(Boolean) as { label: string; value: string }[];

  useEffect(() => {
    if (!videoOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setVideoOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [videoOpen]);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("name"), 250);
    const t2 = setTimeout(() => setPhase("full"), 2000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  useIntroVoice("reveal-suggested", { delay: 400 });
  useIntroVoice(`reveal-${destination.id}` as IntroVoId, { delay: 500 });
  useIntroVoice(why ? "reveal-why" : null, { delay: 2400 });
  useIntroVoice(`reveal-poem-${destination.id}` as IntroVoId, { delay: 3000 });
  useIntroVoice(actionVoice, { delay: 80 });

  const nameLabel = locale === "en" ? destination.nameEn ?? destination.name : destination.name;

  return (
    <motion.div
      className="fixed inset-0 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Background — fades in after name phase */}
      <AnimatePresence>
        {phase === "full" && (
          <motion.div
            key="bg"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.4 }}
          >
            <motion.div
              className="absolute inset-0 will-change-transform"
              initial={{ scale: 1.08 }}
              animate={{ scale: 1 }}
              transition={{ duration: 8, ease: "easeOut" }}
            >
              <ParallaxBackdrop src={destination.panorama} />
            </motion.div>
            <div className={`absolute inset-0 bg-gradient-to-b ${destination.gradient} opacity-45`} />
            <div className="absolute inset-0 bg-black/50" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pure black base */}
      <motion.div
        className="absolute inset-0 bg-[#000000]"
        animate={{ opacity: phase === "full" ? 0 : 1 }}
        transition={{ duration: 1.2, delay: phase === "full" ? 0.2 : 0 }}
      />

      <Particles type="dust" count={35} color="rgba(255,255,255,0.25)" />

      {/* Full-screen name moment */}
      <AnimatePresence>
        {(phase === "name") && (
          <motion.div
            key="name-hero"
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.h1
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="font-display text-6xl sm:text-8xl md:text-[10rem] font-bold text-white text-center px-4 leading-none"
              style={{ textShadow: `0 0 160px ${destination.color}cc` }}
            >
              {nameLabel}
            </motion.h1>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full content — appears after bg fades in */}
      <AnimatePresence>
        {phase === "full" && (
          <motion.div
            key="content"
            className="absolute inset-0 flex flex-col items-center overflow-y-auto py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="relative z-10 my-auto flex flex-col items-center gap-4 md:gap-5 px-5 md:px-6 text-center max-w-2xl">
              {/* Label */}
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.5 }}
                className="text-[0.7rem] tracking-[0.4em] text-[#91b149]/90 uppercase"
              >
                {locale === "en" ? "Your suggested destination" : "وجهتك المقترحة"}
              </motion.p>

              {/* Name */}
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.7, ease: "easeOut" }}
                className="font-display text-3xl sm:text-5xl md:text-7xl font-bold text-white leading-tight"
                style={{ textShadow: `0 0 100px ${destination.color}88` }}
              >
                {locale === "en"
                  ? `Your journey begins from ${nameLabel}`
                  : `رحلتك تبدأ من ${nameLabel}`}
              </motion.h1>

              {/* Subtitle */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="font-display text-base md:text-xl text-white/75 font-light"
              >
                {locale === "en" ? (destination.subtitleEn ?? destination.subtitle) : destination.subtitle}
              </motion.p>

              {/* Personalised why */}
              {why && (
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.55, duration: 0.6 }}
                  className="text-[0.8rem] sm:text-sm text-[#a9c964] leading-relaxed tracking-wide"
                  dir={locale === "ar" ? "rtl" : "ltr"}
                >
                  {why}
                </motion.p>
              )}

              {/* Poem */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.6 }}
                className="text-sm text-white/65 italic"
              >
                &ldquo;{locale === "en" ? (destination.poemEn ?? destination.poem) : destination.poem}&rdquo;
              </motion.p>

              {facts.length > 0 && (
                <motion.dl
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8, duration: 0.5 }}
                  className="grid w-full max-w-md gap-2"
                  style={{ gridTemplateColumns: `repeat(${facts.length}, minmax(0, 1fr))` }}
                  dir={locale === "en" ? "ltr" : "rtl"}
                >
                  {facts.map((f) => (
                    <div
                      key={f.label}
                      className="rounded-2xl bg-black/35 backdrop-blur-sm border border-white/15 px-2 py-2.5"
                    >
                      <dt className="text-[0.65rem] text-white/65">{f.label}</dt>
                      <dd className="mt-0.5 text-xs sm:text-sm font-semibold text-white leading-snug">{f.value}</dd>
                    </div>
                  ))}
                </motion.dl>
              )}

              {/* Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9, duration: 0.5 }}
                className="flex flex-col gap-3 w-full max-w-md"
                dir={locale === "en" ? "ltr" : "rtl"}
              >
                <button
                  onClick={() => { setActionVoice("reveal-explore"); onExplore(); }}
                  onMouseEnter={() => setActionVoice("reveal-explore")}
                  className="w-full py-4 px-6 bg-[#91b149] hover:bg-[#a3c45a] text-[#0a0f14] font-bold text-sm rounded-full transition-all duration-300 hover:scale-[1.02] active:scale-95"
                >
                  {locale === "en" ? "Explore the journey" : "استكشف الرحلة"}
                </button>
                <div className="flex gap-3">
                  {video && (
                    <button
                      onClick={() => setVideoOpen(true)}
                      className="flex-1 py-3.5 px-4 border border-white/35 hover:border-white/60 text-white text-sm rounded-full transition-all duration-300 bg-black/25 hover:bg-white/10 flex items-center justify-center gap-2"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-[#91b149]">
                        <polygon points="6,4 20,12 6,20" />
                      </svg>
                      {locale === "en" ? "Watch the video" : "شاهد الفيديو"}
                    </button>
                  )}
                  <a
                    href={`https://wa.me/${CONTACT_PHONE_INTL}?text=${encodeURIComponent(
                      locale === "en"
                        ? `Hello, I'd like to know more about the ${nameLabel} trip`
                        : `أهلاً، عايز أعرف أكتر عن رحلة ${nameLabel}`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3.5 px-4 border border-white/35 hover:border-white/60 text-white text-sm rounded-full transition-all duration-300 bg-black/25 hover:bg-white/10 flex items-center justify-center gap-2"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#25D366]">
                      <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.400L3 20l1.200-5.100A8.500 8.500 0 1 1 21 11.500z" />
                    </svg>
                    {locale === "en" ? "Ask on WhatsApp" : "اسأل واتساب"}
                  </a>
                </div>
              </motion.div>

              {/* Share */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2, duration: 0.5 }}
                className="mt-1 flex items-center gap-2 text-xs"
                dir={locale === "en" ? "ltr" : "rtl"}
              >
              <button
                onClick={onRetry}
                className="py-2.5 px-3 text-white/70 hover:text-white flex items-center gap-1.5 transition-colors duration-300"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="1,4 1,10 7,10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
                </svg>
                {locale === "en" ? "Try again" : "جرّب تاني"}
              </button>
              <span className="w-px h-3 bg-white/25" />
              <button
                onClick={() => { setActionVoice("reveal-share"); onShare(); }}
                onMouseEnter={() => setActionVoice("reveal-share")}
                className="py-2.5 px-3 text-white/70 hover:text-white flex items-center gap-1.5 transition-colors duration-300"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                </svg>
                {locale === "en" ? "Share your result" : "شارك نتيجتك"}
              </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {videoOpen && video && (
          <motion.div
            key="video"
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setVideoOpen(false)}
            role="dialog"
            aria-modal="true"
          >
            <div className="relative w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setVideoOpen(false)}
                className="absolute -top-12 end-0 h-10 px-4 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm"
              >
                {locale === "en" ? "Close" : "إغلاق"}
              </button>
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black">
                <iframe
                  src={bunnyEmbedUrl(video).replace("autoplay=false", "autoplay=true").replace("muted=false", "muted=true")}
                  title={nameLabel}
                  allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full border-0"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
