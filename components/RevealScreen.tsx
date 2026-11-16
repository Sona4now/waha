"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Destination } from "@/data/destinations";
import Particles from "./Particles";
import { useTranslations } from "@/components/site/LocaleProvider";
import { useIntroVoice } from "@/hooks/useIntroVoice";
import type { IntroVoId } from "@/lib/introAudio";
import type { Answers } from "@/utils/getRecommendation";
import { useState, useEffect } from "react";

interface Props {
  destination: Destination;
  answers?: Partial<Answers>;
  onExplore: () => void;
  on360: () => void;
  onShare: () => void;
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

function buildWhy(answers: Partial<Answers> | undefined, locale: "ar" | "en"): string {
  if (!answers) return "";
  const sep = locale === "ar" ? "، " : " — ";
  return [
    answers.need        && NEED[answers.need]?.[locale],
    answers.environment && ENV[answers.environment]?.[locale],
    answers.journeyStyle && STYLE[answers.journeyStyle]?.[locale],
  ].filter(Boolean).join(sep);
}

type Phase = "blackout" | "name" | "full";

export default function RevealScreen({ destination, answers, onExplore, on360, onShare }: Props) {
  const { locale } = useTranslations();
  const why = buildWhy(answers, locale);
  const [actionVoice, setActionVoice] = useState<IntroVoId | null>(null);
  const [phase, setPhase] = useState<Phase>("blackout");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("name"), 500);
    const t2 = setTimeout(() => setPhase("full"), 3500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  useIntroVoice("reveal-suggested", { delay: 700 });
  useIntroVoice(`reveal-${destination.id}` as IntroVoId, { delay: 800 });
  useIntroVoice(why ? "reveal-why" : null, { delay: 3200 });
  useIntroVoice(`reveal-poem-${destination.id}` as IntroVoId, { delay: 3800 });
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
              className="absolute inset-0 bg-cover bg-center will-change-transform"
              style={{ backgroundImage: `url('${destination.panorama}')` }}
              initial={{ scale: 1.08 }}
              animate={{ scale: 1 }}
              transition={{ duration: 8, ease: "easeOut" }}
            />
            <div className={`absolute inset-0 bg-gradient-to-b ${destination.gradient} opacity-70`} />
            <div className="absolute inset-0 bg-black/40" />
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
            transition={{ duration: 0.8 }}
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
            className="absolute inset-0 flex flex-col items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <div className="relative z-10 flex flex-col items-center gap-4 md:gap-5 px-5 md:px-6 text-center max-w-2xl">
              {/* Label */}
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.7 }}
                className="text-[0.7rem] tracking-[0.4em] text-[#91b149]/70 uppercase"
              >
                {locale === "en" ? "Your suggested destination" : "وجهتك المقترحة"}
              </motion.p>

              {/* Name */}
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 1, ease: "easeOut" }}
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
                transition={{ delay: 0.9, duration: 1 }}
                className="font-display text-base md:text-xl text-white/60 font-light"
              >
                {locale === "en" ? (destination.subtitleEn ?? destination.subtitle) : destination.subtitle}
              </motion.p>

              {/* Personalised why */}
              {why && (
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2, duration: 0.9 }}
                  className="text-[0.8rem] sm:text-sm text-[#91b149]/75 tracking-wide"
                  dir={locale === "ar" ? "rtl" : "ltr"}
                >
                  {why}
                </motion.p>
              )}

              {/* Poem */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.6, duration: 1 }}
                className="text-sm text-white/40 italic"
              >
                &ldquo;{locale === "en" ? (destination.poemEn ?? destination.poem) : destination.poem}&rdquo;
              </motion.p>

              {/* Divider */}
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 2, duration: 0.8 }}
                className="w-14 h-px bg-[#91b149]/30 my-1"
              />

              {/* Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.2, duration: 0.8 }}
                className="flex flex-col sm:flex-row gap-3 w-full max-w-sm"
                dir={locale === "en" ? "ltr" : "rtl"}
              >
                <button
                  onClick={() => { setActionVoice("reveal-explore"); onExplore(); }}
                  onMouseEnter={() => setActionVoice("reveal-explore")}
                  className="flex-1 py-4 px-6 bg-[#91b149] hover:bg-[#a3c45a] text-[#0a0f14] font-bold text-sm rounded-full transition-all duration-300 hover:scale-[1.03] active:scale-95"
                >
                  {locale === "en" ? "Explore the journey" : "استكشف الرحلة"}
                </button>
                <button
                  onClick={() => { setActionVoice("reveal-watch-360"); on360(); }}
                  onMouseEnter={() => setActionVoice("reveal-watch-360")}
                  className="flex-1 py-4 px-6 border border-white/30 hover:border-white/60 text-white/80 hover:text-white text-sm rounded-full transition-all duration-300 hover:bg-white/[0.06] flex items-center justify-center gap-2"
                >
                  <span className="text-xs font-bold tracking-wider text-[#91b149]">360°</span>
                  {locale === "en" ? "Watch" : "شاهد"}
                </button>
              </motion.div>

              {/* Share */}
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.7, duration: 0.6 }}
                onClick={() => { setActionVoice("reveal-share"); onShare(); }}
                onMouseEnter={() => setActionVoice("reveal-share")}
                className="mt-1 text-white/30 hover:text-white/60 text-xs flex items-center gap-1.5 transition-colors duration-300"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                </svg>
                {locale === "en" ? "Share your result" : "شارك نتيجتك"}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
