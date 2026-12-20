"use client";

// Temporary joke page shown at /destination/safaga.
// To bring the real Safaga page back, delete this file, the
// `id === "safaga"` lines in app/destination/[id]/page.tsx and the
// .jana-note footer rule in app/globals.css.
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import SiteLayout from "@/components/site/SiteLayout";
import JanaSong from "@/components/destination/JanaSong";

const REASONS = [
  <>LinkedIn has your boss and coworkers. Not the place for &ldquo;<bdi lang="ar">مليش غيرك</bdi>&rdquo;.</>,
  <>I can&apos;t endorse you for &ldquo;Understanding me.&rdquo;</>,
  <>Instagram has stories. LinkedIn has &ldquo;Excited to announce&hellip;&rdquo;</>,
  <>Amr Diab isn&apos;t on LinkedIn.</>,
  <>Promise: I won&apos;t like a photo from 2016.</>,
];

const HEARTS = [
  { left: "8%", size: 14, delay: 0, duration: 9 },
  { left: "22%", size: 10, delay: 3, duration: 11 },
  { left: "71%", size: 16, delay: 1.5, duration: 10 },
  { left: "86%", size: 11, delay: 5, duration: 12 },
  { left: "50%", size: 9, delay: 7, duration: 13 },
];

const ease = [0.22, 1, 0.36, 1] as const;

/** "in" badge that turns into the Instagram badge once. */
function SwapBadge() {
  const [ig, setIg] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setIg(true), 1300);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="relative mx-auto h-12 w-12" aria-hidden="true">
      <AnimatePresence mode="wait" initial={false}>
        {ig ? (
          <motion.div
            key="ig"
            initial={{ rotateY: -90, scale: 0.8 }}
            animate={{ rotateY: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="absolute inset-0 grid place-items-center rounded-2xl bg-[radial-gradient(circle_at_30%_110%,#fdf497_0%,#fd5949_45%,#d6249f_60%,#285AEB_90%)] shadow-lg"
          >
            <svg viewBox="0 0 24 24" className="h-7 w-7 fill-none stroke-white" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" className="fill-white stroke-none" />
            </svg>
          </motion.div>
        ) : (
          <motion.div
            key="in"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ rotateY: 90, scale: 0.8 }}
            transition={{ duration: 0.25, ease }}
            className="absolute inset-0 grid place-items-center rounded-2xl bg-[#0a66c2] text-xl font-bold text-white shadow-lg"
          >
            in
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function JanaNote() {
  const audio = useRef<HTMLAudioElement>(null);
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);

  // The tap that clears the blur is the gesture browsers need for sound.
  const open = () => {
    audio.current?.play().catch(() => {});
    setOpened(true);
  };

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  };

  return (
    <SiteLayout>
      <MotionConfig reducedMotion="user">
        <section
          dir="ltr"
          lang="en"
          className="jana-note relative overflow-hidden min-h-[calc(100dvh-72px)] flex items-center justify-center px-4 py-5 bg-[#f5efe3] dark:bg-[#0a151f]"
        >
          {/* Slow floating hearts, decoration only */}
          {HEARTS.map((h, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 text-[#d6249f]/40 dark:text-[#fd5949]/40"
              style={{ left: h.left, fontSize: h.size }}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: -700, opacity: [0, 1, 1, 0] }}
              transition={{ duration: h.duration, delay: h.delay, repeat: Infinity, ease: "linear" }}
            >
              ♥
            </motion.span>
          ))}

          <motion.article
            key={opened ? "open" : "closed"} // replay the entrance once the blur clears
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease }}
            className="relative w-full max-w-md rounded-3xl bg-[#fffaf0] dark:bg-[#12394d] border border-[#e4d9c3] dark:border-white/10 shadow-[0_20px_60px_-30px_rgba(18,57,77,0.45)] px-5 py-6 sm:px-8"
          >
            <SwapBadge />

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.5, ease }}
              className="mt-4 text-center text-[26px] font-bold leading-tight text-[#12394d] dark:text-white"
            >
              LinkedIn? Really,{" "}
              <motion.span
                className="inline-block bg-gradient-to-r from-[#fd5949] via-[#d6249f] to-[#285AEB] bg-clip-text text-transparent"
                animate={{ rotate: [0, -6, 6, -3, 0] }}
                transition={{ delay: 1.6, duration: 0.6 }}
              >
                Jana?
              </motion.span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="mt-2 text-center text-[14px] text-[#12394d]/80 dark:text-white/80"
            >
              Thanks for the LinkedIn. Here&apos;s why Instagram is better:
            </motion.p>

            <ol className="mt-4 space-y-2">
              {REASONS.map((r, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.75 + i * 0.12, duration: 0.45, ease }}
                  className="flex gap-3 rounded-2xl bg-[#f5efe3] dark:bg-white/5 px-3.5 py-2.5 text-[13.5px] leading-snug text-[#12394d] dark:text-white/90"
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#12394d] dark:bg-[#91b149] text-xs font-bold text-white dark:text-[#0a151f]">
                    {i + 1}
                  </span>
                  <span>{r}</span>
                </motion.li>
              ))}
            </ol>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5, duration: 0.5, ease }}
              className="mt-5 text-center"
            >
              <motion.p
                animate={{ scale: [1, 1.04, 1] }}
                transition={{ delay: 2.2, duration: 1.2, repeat: 2 }}
                className="rounded-2xl bg-gradient-to-r from-[#fd5949] via-[#d6249f] to-[#285AEB] px-4 py-3 text-[15px] font-semibold text-white shadow-lg"
              >
                Send your username in the same chat on twostranger{" "}
                <motion.span
                  className="inline-block"
                  animate={{ x: [0, 3, -3, 0] }}
                  transition={{ delay: 2.4, duration: 0.8, repeat: Infinity, repeatDelay: 2 }}
                >
                  👀
                </motion.span>
              </motion.p>
              <p className="mt-3 text-[13px] text-[#12394d]/70 dark:text-white/70">
                Not now? That&apos;s fine, LinkedIn is nice too.
              </p>
            </motion.div>
            <JanaSong playing={playing} onToggle={toggle} />
          </motion.article>
        </section>

        <audio
          ref={audio}
          src="/jana/rouhi.mp3"
          loop
          preload="auto"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />

        {/* Blur over the whole site until Jana taps: the tap starts the song */}
        <AnimatePresence>
          {!opened && (
            <motion.button
              type="button"
              autoFocus
              onClick={open}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
              transition={{ duration: 0.7, ease }}
              className="fixed inset-0 z-[150] flex flex-col items-center justify-center gap-4 bg-[#f5efe3]/45 dark:bg-[#0a151f]/55 backdrop-blur-xl text-center outline-none"
              style={{ WebkitBackdropFilter: "blur(24px)" }}
            >
              <motion.span
                aria-hidden="true"
                className="text-6xl"
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
              >
                💌
              </motion.span>
              <span lang="en" className="text-2xl font-bold text-[#12394d] dark:text-white">
                Jana, tap to open
              </span>
              <span lang="en" className="text-[13px] font-medium text-[#12394d]/75 dark:text-white/75">
                Turn your sound on 🔊
              </span>
            </motion.button>
          )}
        </AnimatePresence>
      </MotionConfig>
    </SiteLayout>
  );
}
