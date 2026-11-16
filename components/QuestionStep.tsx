"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Question, localizeQuestion } from "@/data/questions";
import { useTranslations } from "@/components/site/LocaleProvider";
import { useIntroVoice } from "@/hooks/useIntroVoice";
import type { IntroVoId } from "@/lib/introAudio";

interface Props {
  question: Question;
  onAnswer: (id: string) => void;
  onBack?: () => void;
}

const bgImages: Record<string, string> = {
  sea: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=80",
  desert:
    "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1920&q=80",
  mountains:
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1920&q=80",
  oasis:
    "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1920&q=80",
  body: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1920&q=80",
  mind: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1920&q=80",
  relax:
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80",
  calm: "https://images.unsplash.com/photo-1439853949212-36089b2db9d3?w=1920&q=80",
  exploratory:
    "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=1920&q=80",
  deep: "https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?w=1920&q=80",
};

const QUESTION_VO: Record<string, IntroVoId> = {
  need: "need-question",
  journeyStyle: "style-question",
};

const OPTION_VO: Record<string, IntroVoId> = {
  body: "need-body",
  mind: "need-mind",
  relax: "need-relax",
  calm: "style-calm",
  exploratory: "style-exploratory",
  deep: "style-deep",
};

export default function QuestionStep({
  question: rawQuestion,
  onAnswer,
  onBack,
}: Props) {
  const { locale } = useTranslations();
  const question = localizeQuestion(rawQuestion, locale);
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [optionVoice, setOptionVoice] = useState<IntroVoId | null>(null);

  const activeBg = hovered || selected;

  // Speak the actual question id rather than the visual index, so the
  // narration stays correct if the flow order changes.
  const voId: IntroVoId | null = QUESTION_VO[rawQuestion.id] ?? null;
  useIntroVoice(voId, { delay: 300 });
  useIntroVoice(optionVoice, { delay: 80 });

  // Preload so the backdrop is already there when an option is tapped.
  useEffect(() => {
    rawQuestion.options.forEach((o) => {
      if (!bgImages[o.id]) return;
      const img = new window.Image();
      img.src = bgImages[o.id];
    });
  }, [rawQuestion]);

  function handleSelect(id: string) {
    if (selected) return;
    if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(40);
    setOptionVoice(OPTION_VO[id] ?? null);
    setSelected(id);
    setTimeout(() => onAnswer(id), 850);
  }

  return (
    <motion.div
      className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      {/* Dynamic background */}
      <AnimatePresence mode="sync">
        {activeBg && bgImages[activeBg] ? (
          <motion.div
            key={activeBg}
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${bgImages[activeBg]}')` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.55 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          />
        ) : (
          <motion.div
            key="default-bg"
            className="absolute inset-0 bg-gradient-to-br from-[#0a1118] to-[#141e2a]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
        )}
      </AnimatePresence>

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/55 pointer-events-none" />

      {onBack && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          onClick={onBack}
          className="absolute top-5 start-5 z-20 h-10 px-3 rounded-full bg-black/30 backdrop-blur-sm border border-white/15 text-white/80 hover:text-white hover:bg-black/45 transition-colors duration-200 flex items-center gap-1 text-sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rtl:-scale-x-100">
            <polyline points="15,18 9,12 15,6"/>
          </svg>
          {locale === "en" ? "Back" : "رجوع"}
        </motion.button>
      )}

      <div className="relative z-10 w-full max-w-xl px-6 flex flex-col items-center gap-6 md:gap-10">
        {/* Question */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="font-display text-2xl sm:text-3xl md:text-5xl font-bold text-white text-center leading-snug"
        >
          {question.text}
        </motion.h2>

        {/* Options */}
        <div
          className={`w-full grid gap-3 ${
            question.options.length === 4
              ? "grid-cols-2"
              : "grid-cols-1 sm:grid-cols-3"
          }`}
          dir={locale === "en" ? "ltr" : "rtl"}
        >
          {question.options.map((opt, i) => {
            const isSelected = selected === opt.id;
            const isHovered = hovered === opt.id;

            return (
              <motion.button
                key={opt.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.07, duration: 0.4 }}
                onClick={() => handleSelect(opt.id)}
                onMouseEnter={() => {
                  if (selected) return;
                  setHovered(opt.id);
                  setOptionVoice(OPTION_VO[opt.id] ?? null);
                }}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => !selected && setHovered(opt.id)}
                onBlur={() => setHovered(null)}
                disabled={!!selected}
                className={`
                  relative py-4 px-5 md:py-5 md:px-6 rounded-2xl border text-base md:text-lg font-semibold
                  flex flex-col items-center gap-1
                  transition-all duration-300
                  ${
                    isSelected
                      ? "bg-[#91b149]/90 border-[#91b149] text-[#0a0f14]"
                      : isHovered
                        ? "bg-white/12 border-white/40 text-white"
                        : "bg-white/[0.06] border-white/20 text-white/90"
                  }
                `}
                whileHover={!selected ? { scale: 1.03 } : undefined}
                whileTap={!selected ? { scale: 0.97 } : undefined}
              >
                <span>{opt.label}</span>
                {opt.desc && (
                  <span className={`text-xs font-normal ${isSelected ? "text-[#0a0f14]/75" : "text-white/65"}`}>
                    {opt.desc}
                  </span>
                )}
                {isSelected && (
                  <motion.div
                    className="absolute inset-0 rounded-2xl border-2 border-[#91b149]/60"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
