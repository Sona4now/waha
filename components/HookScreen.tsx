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
  "مش كل علاج بيبدأ من دواء",
  "أحياناً... يبدأ من مكان",
];

const LINES_EN = [
  "Not every cure starts with medicine",
  "Sometimes… it starts with a place",
];

const QUESTION_AR = "امتى آخر مرة حسيت بالراحة الحقيقية؟";
const QUESTION_EN = "When did you last truly feel at rest?";

const OPTIONS_AR = [
  { id: "long", label: "زمان خالص" },
  { id: "remember", label: "من قريب" },
  { id: "forgot", label: "نسيت الإحساس" },
];
const OPTIONS_EN = [
  { id: "long", label: "A long time ago" },
  { id: "remember", label: "Not long ago" },
  { id: "forgot", label: "I forgot the feeling" },
];

type Phase = "line0" | "line1" | "question";

export default function HookScreen({ onDone }: Props) {
  const { locale } = useTranslations();
  const isEn = locale === "en";
  const lines = isEn ? LINES_EN : LINES_AR;
  const options = isEn ? OPTIONS_EN : OPTIONS_AR;

  const [phase, setPhase] = useState<Phase>("line0");
  const [visible, setVisible] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);

  useIntroVoice(phase === "line0" ? "hook-1" : null, { delay: 200 });
  useIntroVoice(phase === "line1" ? "hook-2" : null, { delay: 200 });

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(setTimeout(() => setVisible(false), 2500));
    timers.push(setTimeout(() => { setPhase("line1"); setVisible(true); }, 3300));
    timers.push(setTimeout(() => setVisible(false), 5800));
    timers.push(setTimeout(() => setPhase("question"), 6400));
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSelect(id: string) {
    if (selected) return;
    if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(40);
    setSelected(id);
    setTimeout(onDone, 700);
  }

  return (
    <motion.div
      className="fixed inset-0 flex items-center justify-center bg-[#050a10] grain"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
    >
      <Particles type="stars" count={60} color="rgba(255,255,255,0.4)" />

      <AnimatePresence mode="wait">
        {/* Lines phase */}
        {phase !== "question" && visible && (
          <motion.p
            key={phase}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="font-display text-xl sm:text-2xl md:text-4xl text-white/85 font-light text-center px-6 sm:px-8 max-w-2xl leading-relaxed"
            style={{ textShadow: "0 0 80px rgba(145,177,73,0.08)" }}
          >
            {phase === "line0" ? lines[0] : lines[1]}
          </motion.p>
        )}

        {/* Interactive question phase */}
        {phase === "question" && (
          <motion.div
            key="question"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9 }}
            className="flex flex-col items-center gap-8 px-6 text-center max-w-sm w-full"
            dir={isEn ? "ltr" : "rtl"}
          >
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="font-display text-2xl sm:text-3xl text-white/80 font-light leading-snug"
            >
              {isEn ? QUESTION_EN : QUESTION_AR}
            </motion.p>

            <div className="flex flex-col gap-3 w-full">
              {options.map((opt, i) => (
                <motion.button
                  key={opt.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.1, duration: 0.5 }}
                  onClick={() => handleSelect(opt.id)}
                  disabled={!!selected}
                  className={`
                    w-full py-5 px-6 rounded-2xl border text-lg font-medium transition-all duration-300
                    ${selected === opt.id
                      ? "bg-[#91b149]/20 border-[#91b149]/60 text-[#91b149]"
                      : selected
                        ? "opacity-30 bg-white/[0.03] border-white/10 text-white/40"
                        : "bg-white/[0.05] border-white/15 text-white/70 hover:bg-white/10 hover:border-white/30 hover:text-white active:scale-[0.98]"
                    }
                  `}
                >
                  {opt.label}
                </motion.button>
              ))}
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 0.6 }}
              className="text-white/20 text-xs tracking-widest"
            >
              {isEn ? "tap to continue" : "اضغط للمتابعة"}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
