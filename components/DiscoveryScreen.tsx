"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useTranslations } from "@/components/site/LocaleProvider";
import { useIntroVoice } from "@/hooks/useIntroVoice";
import type { IntroVoId } from "@/lib/introAudio";

interface Props {
  onDone: (environment: string) => void;
  onBack?: () => void;
}

const panels: {
  id: string;
  word: string;
  wordEn: string;
  voId: IntroVoId;
  image: string;
  color: string;
}[] = [
  {
    id: "sea",
    word: "البحر",
    wordEn: "The sea",
    voId: "discovery-sea",
    image: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778096848/website_sea_2_yq0fmt.png",
    color: "#0e7490",
  },
  {
    id: "desert",
    word: "الصحراء",
    wordEn: "The desert",
    voId: "discovery-desert",
    image: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778095181/website_desert_tyakdl.png",
    color: "#d97706",
  },
  {
    id: "mountains",
    word: "الجبال",
    wordEn: "The mountains",
    voId: "discovery-mountains",
    image: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778080690/ChatGPT_Image_May_6_2026_03_35_38_PM_xmfiu9.png",
    color: "#78716c",
  },
  {
    id: "oasis",
    word: "الواحات",
    wordEn: "The oases",
    voId: "discovery-oasis",
    image: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777813873/siwa_oasis_uit0zr.png",
    color: "#16a34a",
  },
];

export default function DiscoveryScreen({ onDone, onBack }: Props) {
  const { locale } = useTranslations();
  const isEn = locale === "en";
  const [focused, setFocused] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [voiceId, setVoiceId] = useState<IntroVoId | null>(null);
  useIntroVoice("discovery-question", { delay: 400 });
  useIntroVoice(voiceId, { delay: 150 });

  useEffect(() => {
    panels.forEach((p) => {
      const img = new window.Image();
      img.src = p.image;
    });
  }, []);

  function handleSelect(p: (typeof panels)[number]) {
    if (selected) return;
    if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(40);
    setSelected(p.id);
    setVoiceId(p.voId);
    setTimeout(() => onDone(p.id), 750);
  }

  const backdropId = selected ?? focused;

  return (
    <motion.div
      className="fixed inset-0 overflow-hidden bg-[#070d15]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Blurred backdrop follows the hovered / chosen card */}
      {panels.map((p) => (
        <div
          key={p.id}
          className="absolute inset-0 bg-cover bg-center blur-2xl scale-110 transition-opacity duration-700"
          style={{
            backgroundImage: `url('${p.image}')`,
            opacity: backdropId === p.id ? (selected ? 0.7 : 0.4) : 0,
          }}
        />
      ))}
      <div className="absolute inset-0 bg-black/45 pointer-events-none" />

      <div className="relative z-10 h-full flex flex-col items-center px-4 pt-20 pb-6 sm:pb-10 gap-5 sm:gap-8">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="text-center"
        >
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl text-white font-bold">
            {isEn ? "Where do you find peace?" : "أين تكون راحتك؟"}
          </h2>
          <p className="mt-2 text-sm text-white/70">
            {isEn ? "Pick the place that calls you" : "اختار المكان اللي بيناديك"}
          </p>
        </motion.div>

        <div className="flex-1 min-h-0 w-full max-w-5xl grid grid-cols-2 grid-rows-2 md:grid-cols-4 md:grid-rows-1 gap-3 md:gap-4 md:max-h-[520px] md:my-auto">
          {panels.map((p, i) => {
            const isSelected = selected === p.id;
            const dimmed = !!selected && !isSelected;
            return (
              <motion.button
                key={p.id}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: dimmed ? 0.25 : 1, y: 0, scale: isSelected ? 1.03 : 1 }}
                transition={{ delay: selected ? 0 : 0.25 + i * 0.07, duration: 0.4 }}
                whileTap={!selected ? { scale: 0.97 } : undefined}
                onClick={() => handleSelect(p)}
                onMouseEnter={() => {
                  if (selected) return;
                  setFocused(p.id);
                  setVoiceId(p.voId);
                }}
                onMouseLeave={() => setFocused(null)}
                onFocus={() => !selected && setFocused(p.id)}
                onBlur={() => setFocused(null)}
                disabled={!!selected}
                className="group relative overflow-hidden rounded-3xl border-2 text-start transition-[border-color,box-shadow] duration-300 focus-visible:outline-none focus-visible:border-white"
                style={{
                  borderColor: isSelected ? p.color : "rgba(255,255,255,0.18)",
                  boxShadow: isSelected ? `0 0 60px ${p.color}99` : "none",
                }}
              >
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                  style={{ backgroundImage: `url('${p.image}')` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                {isSelected && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-3 end-3 w-8 h-8 rounded-full flex items-center justify-center text-white"
                    style={{ background: p.color }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20,6 9,17 4,12" />
                    </svg>
                  </motion.span>
                )}

                <span
                  className="absolute bottom-0 inset-x-0 p-4 md:p-5 font-display text-xl sm:text-3xl font-bold text-white leading-tight"
                  style={{ textShadow: "0 2px 16px rgba(0,0,0,0.7)" }}
                >
                  {isEn ? p.wordEn : p.word}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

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
    </motion.div>
  );
}
