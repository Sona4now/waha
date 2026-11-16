"use client";

import { motion, AnimatePresence } from "framer-motion";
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
    image: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778095124/website_oasiis_cdrjim.png",
    color: "#16a34a",
  },
];

export default function DiscoveryScreen({ onDone, onBack }: Props) {
  const { locale } = useTranslations();
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  const [voiceId, setVoiceId] = useState<IntroVoId | null>(null);
  useIntroVoice("discovery-question", { delay: 650 });
  useIntroVoice(voiceId, { delay: 200 });

  // Preload all images on mount so background transitions are instant (no network fetch on cycle).
  useEffect(() => {
    panels.forEach((p) => {
      const img = new window.Image();
      img.src = p.image;
    });
  }, []);

  // Auto-cycle backgrounds so the user sees all options even before tapping.
  useEffect(() => {
    if (selected) return;
    const t = setInterval(() => {
      setCurrent((c) => (c + 1) % panels.length);
    }, 2600);
    return () => clearInterval(t);
  }, [selected]);

  function handleSelect(id: string) {
    if (selected) return;
    const idx = panels.findIndex((p) => p.id === id);
    setSelected(id);
    setCurrent(idx);
    setFlash(true);
    setVoiceId(panels[idx].voId);
    setTimeout(() => setFlash(false), 350);
    setTimeout(() => onDone(id), 700);
  }

  const activePanel = panels[current];

  return (
    <motion.div
      className="fixed inset-0 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      {/* All backgrounds rendered simultaneously — opacity-only crossfade eliminates
          per-cycle network fetches that caused the visible freeze. */}
      {panels.map((p, i) => (
        <motion.div
          key={p.id}
          className="absolute inset-0 bg-cover bg-center will-change-transform"
          style={{ backgroundImage: `url('${p.image}')` }}
          animate={{
            opacity: i === current ? 1 : 0,
            scale: i === current ? 1 : 1.06,
          }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
        />
      ))}

      {/* Selection flash */}
      <AnimatePresence>
        {flash && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{ background: activePanel.color }}
            initial={{ opacity: 0.35 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          />
        )}
      </AnimatePresence>

      {/* Vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/75 pointer-events-none" />

      {/* Label */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-full px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.7 }}
          className="font-display text-xl sm:text-2xl md:text-3xl text-white font-semibold"
          style={{ textShadow: "0 2px 24px rgba(0,0,0,0.8)" }}
        >
          {locale === "en" ? "Where do you find peace?" : "أين تكون راحتك؟"}
        </motion.p>
      </div>

      {/* Big word */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`word-${current}`}
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.7, delay: 0.3 }}
        >
          <span
            className="font-display text-6xl sm:text-7xl md:text-9xl font-bold text-white/90 tracking-wide"
            style={{
              textShadow: `0 0 80px ${activePanel.color}88, 0 4px 40px rgba(0,0,0,0.8)`,
            }}
          >
            {locale === "en" ? activePanel.wordEn : activePanel.word}
          </span>
        </motion.div>
      </AnimatePresence>

      {/* Choice buttons */}
      <motion.div
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-2.5"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.7 }}
      >
        {panels.map((p) => {
          const isActive = p.id === panels[current].id;
          const isSelected = p.id === selected;
          return (
            <motion.button
              key={p.id}
              onClick={() => handleSelect(p.id)}
              onMouseEnter={() => !selected && setVoiceId(p.voId)}
              disabled={!!selected}
              animate={{
                scale: isActive ? 1.08 : 1,
                opacity: selected && !isSelected ? 0.35 : 1,
              }}
              transition={{ duration: 0.3 }}
              className={`
                px-4 py-2 rounded-full text-xs font-bold tracking-wide transition-all duration-300 border
                ${isActive
                  ? "bg-white/20 border-white/60 text-white"
                  : "bg-white/[0.06] border-white/20 text-white/55 hover:bg-white/15 hover:text-white/80"}
              `}
              style={isSelected ? { background: `${p.color}cc`, borderColor: p.color, color: "#fff" } : {}}
            >
              {locale === "en" ? p.wordEn : p.word}
            </motion.button>
          );
        })}
      </motion.div>

      {/* Tap hint — fades out once a selection is made */}
      <AnimatePresence>
        {!selected && (
          <motion.p
            className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-white/60 tracking-widest"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.6, 1] }}
            exit={{ opacity: 0 }}
            transition={{ delay: 1.5, duration: 1.2 }}
          >
            {locale === "en" ? "tap to choose" : "اضغط للاختيار"}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Back button */}
      {onBack && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          onClick={onBack}
          className="absolute top-5 left-5 text-white/30 hover:text-white/70 transition-colors duration-200 flex items-center gap-1 text-sm z-20"
          dir={locale === "en" ? "ltr" : "rtl"}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {locale === "en"
              ? <polyline points="15,18 9,12 15,6"/>
              : <polyline points="9,18 15,12 9,6"/>}
          </svg>
          {locale === "en" ? "Back" : "رجوع"}
        </motion.button>
      )}
    </motion.div>
  );
}
