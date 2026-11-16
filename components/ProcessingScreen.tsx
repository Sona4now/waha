"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import Particles from "./Particles";
import { useTranslations } from "@/components/site/LocaleProvider";
import { useIntroVoice } from "@/hooks/useIntroVoice";

interface Props {
  onDone: () => void;
}

const LINES_AR = [
  "بنحلل إجاباتك...",
  "بنشوف البيئة اللي تناسبك...",
  "لقينا مكانك...",
];
const LINES_EN = [
  "Analysing your answers...",
  "Finding the right environment...",
  "We found your place...",
];

export default function ProcessingScreen({ onDone }: Props) {
  const { locale } = useTranslations();
  const isEn = locale === "en";
  const lines = isEn ? LINES_EN : LINES_AR;
  const [lineIndex, setLineIndex] = useState(0);

  useIntroVoice("processing", { delay: 500 });

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(setTimeout(() => setLineIndex(1), 1600));
    timers.push(setTimeout(() => setLineIndex(2), 3200));
    timers.push(setTimeout(onDone, 5000));
    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 flex flex-col items-center justify-center bg-[#060b12] grain"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <Particles type="stars" count={45} color="rgba(145,177,73,0.3)" />

      {/* Animated rings */}
      <div className="relative w-28 h-28 mb-12">
        <motion.div
          className="absolute inset-0 rounded-full border border-[#91b149]/20"
          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute inset-3 rounded-full border border-[#91b149]/35"
          animate={{ scale: [1, 1.3, 1], opacity: [0.7, 0.15, 0.7] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: 0.35 }}
        />
        <motion.div
          className="absolute inset-9 rounded-full bg-[#91b149]/60"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* Changing text lines */}
      <AnimatePresence mode="wait">
        <motion.p
          key={lineIndex}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.6 }}
          className="font-display text-2xl md:text-3xl text-white/75 font-light text-center"
        >
          {lines[lineIndex]}
        </motion.p>
      </AnimatePresence>

      {/* Progress dots */}
      <div className="flex gap-2 mt-8">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="rounded-full bg-[#91b149]"
            animate={{
              width: i === lineIndex ? 20 : 6,
              opacity: i <= lineIndex ? 1 : 0.2,
            }}
            style={{ height: 6 }}
            transition={{ duration: 0.4 }}
          />
        ))}
      </div>
    </motion.div>
  );
}
