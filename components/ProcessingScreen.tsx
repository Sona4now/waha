"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import Particles from "./Particles";
import { useTranslations } from "@/components/site/LocaleProvider";

interface Props {
  onDone: () => void;
}

type Phase = "in" | "out" | "found";

const TEXT: Record<Phase, { ar: string; en: string }> = {
  in: { ar: "خد نفس عميق...", en: "Breathe in..." },
  out: { ar: "وطلّعه على مهلك...", en: "And slowly let it go..." },
  found: { ar: "لقينا مكانك", en: "We found your place" },
};

const INHALE_MS = 2200;
const EXHALE_MS = 2400;
const FOUND_MS = 900;

/** One guided breath while the recommendation "loads". Tap anywhere to skip. */
export default function ProcessingScreen({ onDone }: Props) {
  const { locale } = useTranslations();
  const [phase, setPhase] = useState<Phase>("in");

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase("out"), INHALE_MS),
      setTimeout(() => setPhase("found"), INHALE_MS + EXHALE_MS),
      setTimeout(onDone, INHALE_MS + EXHALE_MS + FOUND_MS),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  const scale = phase === "in" ? 1.9 : phase === "out" ? 1 : 1.15;
  const duration =
    phase === "in" ? INHALE_MS / 1000 : phase === "out" ? EXHALE_MS / 1000 : 0.6;

  return (
    <motion.div
      className="fixed inset-0 flex flex-col items-center justify-center bg-[#060b12] grain"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      onClick={onDone}
    >
      <Particles type="stars" count={45} color="rgba(145,177,73,0.3)" />

      <div className="relative w-40 h-40 mb-14 flex items-center justify-center">
        <motion.div
          className="absolute w-20 h-20 rounded-full bg-[#91b149]/15 border border-[#91b149]/40"
          initial={{ scale: 1 }}
          animate={{ scale }}
          transition={{ duration, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute w-20 h-20 rounded-full bg-[#91b149]/25"
          initial={{ scale: 0.6 }}
          animate={{ scale: scale * 0.6 }}
          transition={{ duration, ease: "easeInOut" }}
        />
        <div className="w-4 h-4 rounded-full bg-[#91b149]" />
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={phase}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.35 }}
          className="font-display text-2xl md:text-3xl text-white/90 font-light text-center px-6"
        >
          {TEXT[phase][locale === "en" ? "en" : "ar"]}
        </motion.p>
      </AnimatePresence>

      <p className="absolute bottom-8 text-white/60 text-xs tracking-widest pointer-events-none">
        {locale === "en" ? "tap to skip" : "اضغط للتخطي"}
      </p>
    </motion.div>
  );
}
