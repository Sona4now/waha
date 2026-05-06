"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  getSession,
  getTimings,
  localizeSession,
  type Session,
} from "@/lib/meditation/sessions";
import { getEnvironment } from "@/lib/meditation/environments";
import { useTranslations } from "@/components/site/LocaleProvider";
import { useBreathCycle } from "@/hooks/meditation/useBreathCycle";
import { useSessionTimer } from "@/hooks/meditation/useSessionTimer";
import { useSessionAudio } from "@/hooks/meditation/useSessionAudio";
import { useVoiceNarrator } from "@/hooks/meditation/useVoiceNarrator";
import BreathingOrb from "./BreathingOrb";
import AmbientParticles from "./AmbientParticles";
import SessionControls from "./SessionControls";
import AmbientMixer, { type MixerState } from "./AmbientMixer";

interface Props {
  sessionId: string;
  /** Seconds into the session to resume from (non-zero when the user
   *  is continuing an interrupted session). */
  resumeFromSec?: number;
  initialSettings: {
    voiceEnabled: boolean;
    volumeAmbient: number;
    volumeChimes: number;
    volumeVoice: number;
    sleepTimer?: boolean;
    skipIntro?: boolean;
  };
  onSettingsChange: (s: {
    voiceEnabled?: boolean;
    volumeAmbient?: number;
    volumeChimes?: number;
    volumeVoice?: number;
    sleepTimer?: boolean;
    skipIntro?: boolean;
  }) => void;
  /** Called every ~5 seconds of playback for resume-state persistence. */
  onTick?: (elapsed: number) => void;
  onComplete: (
    elapsed: number,
    fullyCompleted: boolean,
    breathCycles: number,
  ) => void;
}

/**
 * Immersive meditation experience.
 *
 * Visual layers (back → front):
 *   · Video backdrop (optional) OR cross-fading gradient
 *   · Subtle wave particle
 *   · Breathing orb (center)
 *   · Caption text (when voice muted)
 *   · Auto-hiding top bar + bottom controls
 *
 * Audio layers handled by `useSessionAudio`:
 *   · Ambient music loop (auto-ducks when VO speaks)
 *   · Timed VO clips (MP3 → Web Speech fallback)
 *   · Start/end chimes
 */
export default function SessionPlayer({
  sessionId,
  resumeFromSec = 0,
  initialSettings,
  onSettingsChange,
  onTick,
  onComplete,
}: Props) {
  const { locale } = useTranslations();
  const session: Session = useMemo(() => getSession(sessionId), [sessionId]);
  const displaySession = useMemo(
    () => localizeSession(session, locale),
    [session, locale],
  );
  const env = useMemo(() => getEnvironment(session.env), [session.env]);
  const timings = useMemo(() => getTimings(session), [session]);
  // Short-circuit the intro for daily users who asked for it or for
  // resumed sessions (already past the "get ready" moment).
  const shouldSkipIntro =
    !!initialSettings.skipIntro || resumeFromSec > 0;
  const [playing, setPlaying] = useState(true);
  const [countdown, setCountdown] = useState(shouldSkipIntro ? 0 : 3);
  const [intro, setIntro] = useState(!shouldSkipIntro);
  const [breathCycles, setBreathCycles] = useState(0);
  const [mixer, setMixer] = useState<MixerState>({
    ambient: initialSettings.volumeAmbient,
    chimes: initialSettings.volumeChimes,
    voice: initialSettings.volumeVoice,
  });
  const [voiceEnabled, setVoiceEnabled] = useState(initialSettings.voiceEnabled);
  const [sleepTimer, setSleepTimer] = useState(!!initialSettings.sleepTimer);
  const [showMixer, setShowMixer] = useState(false);
  const [uiHidden, setUiHidden] = useState(false);
  const startChimePlayed = useRef(false);

  // Auto-hide UI after 4s of inactivity (zen mode)
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const reset = () => {
      setUiHidden(false);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => setUiHidden(true), 4000);
    };
    reset();
    window.addEventListener("pointermove", reset, { passive: true });
    window.addEventListener("touchstart", reset, { passive: true });
    return () => {
      window.removeEventListener("pointermove", reset);
      window.removeEventListener("touchstart", reset);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, []);

  const [reduceMotion, setReduceMotion] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const h = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mq.addEventListener?.("change", h);
    return () => mq.removeEventListener?.("change", h);
  }, []);

  // Persist settings — user preferences stay for next session
  useEffect(() => {
    onSettingsChange({
      voiceEnabled,
      volumeAmbient: mixer.ambient,
      volumeChimes: mixer.chimes,
      volumeVoice: mixer.voice,
      sleepTimer,
    });
  }, [voiceEnabled, mixer, sleepTimer, onSettingsChange]);

  // Web Speech narrator — primary narration source (we don't ship MP3 VO
  // files; everything runs locally through the browser's TTS).
  const { speak, stop: stopSpeech, unlock: unlockSpeech } = useVoiceNarrator({
    enabled: voiceEnabled,
    locale,
    volume: mixer.voice / 100,
  });

  // Milestone state — shows "🌟 X دورة" briefly when a round number is hit.
  const [milestone, setMilestone] = useState<number | null>(null);
  const milestoneTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    return () => {
      if (milestoneTimerRef.current) clearTimeout(milestoneTimerRef.current);
    };
  }, []);

  // Breath cycle
  const { phase } = useBreathCycle({
    active: playing && !intro,
    timings,
    onCycleComplete: () => {
      setBreathCycles((c) => {
        const next = c + 1;
        // Celebrate at 10, 25, 50, 100 breaths — hit enough numbers to
        // feel rewarded but not so many it becomes noise.
        if ([10, 25, 50, 100].includes(next)) {
          setMilestone(next);
          try {
            navigator.vibrate?.([15, 40, 15]);
          } catch {
            /* haptic not supported */
          }
          if (milestoneTimerRef.current) clearTimeout(milestoneTimerRef.current);
          milestoneTimerRef.current = setTimeout(() => setMilestone(null), 3500);
        }
        return next;
      });
    },
  });

  // Session timer
  const { elapsed, progress } = useSessionTimer({
    active: playing && !intro,
    durationSec: session.duration,
    initialElapsed: resumeFromSec,
    onTick,
    onComplete: () => {
      // In sleep mode, NEVER chime at end — the point is to not wake the user.
      // The ambient keeps running inside useSessionAudio until it's torn down.
      if (!sleepTimer) playEnd();
      onComplete(session.duration, true, breathCycles + 1);
    },
  });

  // Fully-procedural 3-layer audio engine. Zero files, zero network.
  const { currentClipIdx, playStart, playEnd, skipClip } = useSessionAudio({
    session,
    locale,
    playing,
    elapsed,
    intro,
    voiceEnabled,
    volumeAmbient: mixer.ambient,
    volumeChimes: mixer.chimes,
    volumeVoice: mixer.voice,
    speak,
    stopSpeech,
  });

  const currentCaption =
    currentClipIdx >= 0
      ? (session.voClips[currentClipIdx]?.text[locale] ?? "")
      : "";

  // 3-2-1 intro countdown.
  // The intro exists partly as UX (deep breath before we begin) and partly
  // to unlock the browser audio pipeline from the user's original tap —
  // iOS Safari drops the first speech/audio attempt otherwise.
  useEffect(() => {
    if (!intro) return;
    if (countdown === 3) {
      // We're still in the same tick as the "Start" tap → warm up speech.
      unlockSpeech();
    }
    if (countdown <= 0) {
      setTimeout(() => setIntro(false), 0);
      if (!startChimePlayed.current) {
        startChimePlayed.current = true;
        playStart();
      }
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [intro, countdown, playStart, unlockSpeech]);

  // Haptic on breath phase change
  const vibratedPhaseRef = useRef<string>("");
  useEffect(() => {
    if (!playing || intro) return;
    if (phase === vibratedPhaseRef.current) return;
    vibratedPhaseRef.current = phase;
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      try {
        navigator.vibrate(phase === "in" ? 25 : phase === "out" ? 18 : 10);
      } catch {}
    }
  }, [phase, playing, intro]);

  function togglePlay() {
    setPlaying((p) => !p);
  }

  function endNow() {
    playEnd();
    onComplete(elapsed, false, breathCycles);
  }

  // Progress-based gradient cue
  const gradientKey =
    progress < 0.2
      ? "dawn"
      : progress < 0.55
        ? "day"
        : progress < 0.85
          ? "sunset"
          : "night";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      className="fixed inset-0 overflow-hidden select-none bg-[#070d15]"
      dir={locale === "en" ? "ltr" : "rtl"}
      aria-label={locale === "en" ? `Session ${displaySession.name}` : `جلسة ${displaySession.name}`}
    >
      {/* ── Cross-fade gradient backdrop ──
           The gradient shifts slowly across the session (dawn → day → sunset
           → night) giving a sense of time passing without needing any video
           files. This is the whole visual layer — no assets loaded. */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {(["dawn", "day", "sunset", "night"] as const).map((g) => (
          <div
            key={g}
            className={`absolute inset-0 bg-gradient-to-b ${env.gradients[g]} transition-opacity duration-[4000ms] ease-in-out`}
            style={{ opacity: g === gradientKey ? 1 : 0 }}
          />
        ))}
      </div>

      {/* ── Ambient particles (canvas, env-specific motion) ── */}
      <AmbientParticles
        env={session.env}
        reduceMotion={reduceMotion}
        paused={!playing || intro}
      />

      {/* ── Top bar (auto-hides) ── */}
      <motion.div
        animate={{ opacity: uiHidden && !intro ? 0 : 1 }}
        transition={{ duration: 0.5 }}
        className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between p-4"
        style={{ paddingTop: "max(16px, env(safe-area-inset-top))" }}
      >
        <button
          onClick={endNow}
          className="text-white/70 hover:text-white text-xs bg-black/30 hover:bg-black/50 backdrop-blur-md rounded-full px-3 py-1.5 border border-white/10 transition-colors"
          aria-label={locale === "en" ? "End session" : "إنهاء الجلسة"}
        >
          {locale === "en" ? "✕ End" : "✕ إنهاء"}
        </button>
        <div className="text-white/70 text-xs font-display bg-black/30 backdrop-blur-md rounded-full px-3 py-1.5 border border-white/10">
          {env.emoji} {displaySession.name}
        </div>
        <button
          onClick={() => setShowMixer((s) => !s)}
          aria-pressed={showMixer}
          aria-label={locale === "en" ? "Audio settings" : "إعدادات الصوت"}
          className="text-white/70 hover:text-white text-xs bg-black/30 hover:bg-black/50 backdrop-blur-md rounded-full w-9 h-9 border border-white/10 flex items-center justify-center transition-colors"
        >
          🎚️
        </button>
      </motion.div>

      {/* ── Intro countdown ── */}
      {intro ? (
        <div className="absolute inset-0 flex items-center justify-center z-20">
          <motion.div
            key={countdown}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.4, opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <div className="text-white/60 text-xs uppercase tracking-[0.4em] mb-4">
              {locale === "en" ? "Get ready..." : "استعد..."}
            </div>
            <div className="text-white font-display font-black text-9xl leading-none drop-shadow-2xl">
              {countdown > 0 ? countdown : "•"}
            </div>
            <div className="text-white/60 text-sm mt-6 max-w-xs mx-auto">
              {locale === "en"
                ? "Find a comfortable position and close your eyes if you'd like"
                : "خد وضعية مريحة واغمض عينيك لو حبيت"}
            </div>
          </motion.div>
        </div>
      ) : (
        <>
          {/* ── Breathing orb ── */}
          <div className="absolute inset-0 flex items-center justify-center z-20">
            <BreathingOrb
              phase={phase}
              timings={timings}
              progress={progress}
              reduceMotion={reduceMotion}
              narrationLine={currentCaption}
              env={session.env}
              remainingSec={Math.max(0, session.duration - elapsed)}
            />
          </div>

          {/* ── Breath counter — small, unobtrusive, above the orb ── */}
          {breathCycles > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: uiHidden ? 0.3 : 0.7 }}
              transition={{ duration: 0.4 }}
              className="absolute top-[28%] left-1/2 -translate-x-1/2 z-20 text-center pointer-events-none"
              aria-live="off"
            >
              <div className="text-white/50 text-[10px] uppercase tracking-[0.3em] font-bold mb-0.5">
                {locale === "en" ? "Breaths" : "الأنفاس"}
              </div>
              <div className="text-white/80 text-lg font-display font-black tabular-nums">
                {breathCycles}
              </div>
            </motion.div>
          )}

          {/* ── Sleep mode indicator — small moon pill top-left ── */}
          {sleepTimer && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: uiHidden ? 0.35 : 0.85 }}
              transition={{ duration: 0.4 }}
              className="absolute top-20 right-4 z-20 pointer-events-none"
            >
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#91b149] bg-[#91b149]/15 border border-[#91b149]/30 rounded-full px-2.5 py-1 backdrop-blur-md">
                {locale === "en" ? "🌙 Sleep mode" : "🌙 وضع النوم"}
              </span>
            </motion.div>
          )}

          {/* ── Breath milestone celebration — fades in briefly at 10/25/50/100 ── */}
          <AnimatePresence>
            {milestone !== null && (
              <motion.div
                key={milestone}
                initial={{ opacity: 0, y: -8, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 240, damping: 22 }}
                className="absolute top-[20%] left-1/2 -translate-x-1/2 z-30 pointer-events-none"
                aria-live="polite"
              >
                <div className="px-4 py-2 rounded-full bg-[#91b149]/20 backdrop-blur-md border border-[#91b149]/40 text-[#91b149] text-xs font-bold shadow-[0_4px_16px_rgba(145,177,73,0.25)]">
                  {locale === "en"
                    ? `🌟 ${milestone} cycles — Great work`
                    : `🌟 ${milestone} دورة — أحسنت`}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Caption (always visible) ──
               Narration is delivered via Web Speech which varies by browser;
               the caption is the guaranteed reliable channel. Tint is subtle
               when voice is on (redundant with audio) and stronger when muted. */}
          <AnimatePresence mode="wait">
            {currentCaption && (
              <motion.div
                key={currentCaption}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.4 }}
                className="absolute bottom-32 md:bottom-36 left-4 right-4 z-20 text-center pointer-events-none"
              >
                <p
                  className={`text-sm md:text-base leading-relaxed max-w-md mx-auto backdrop-blur-md rounded-2xl px-5 py-3 border transition-colors ${
                    voiceEnabled
                      ? "bg-black/25 border-white/10 text-white/75"
                      : "bg-black/45 border-white/15 text-white/90"
                  }`}
                >
                  {currentCaption}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Mixer drawer ── */}
          <AnimatePresence>
            {showMixer && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="absolute top-24 right-4 z-30 w-[280px]"
              >
                <AmbientMixer
                  mixer={mixer}
                  onMixerChange={setMixer}
                  sleepTimer={sleepTimer}
                  onSleepTimerChange={setSleepTimer}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Bottom controls (auto-hide) ── */}
          <motion.div
            animate={{ opacity: uiHidden ? 0 : 1 }}
            transition={{ duration: 0.5 }}
            className="absolute bottom-8 left-0 right-0 z-30 px-4"
            style={{ paddingBottom: "max(24px, env(safe-area-inset-bottom))" }}
          >
            <SessionControls
              playing={playing}
              onToggle={togglePlay}
              onEnd={endNow}
              onSkip={skipClip}
              voiceEnabled={voiceEnabled}
              onToggleVoice={() => setVoiceEnabled((v) => !v)}
              elapsed={elapsed}
              duration={session.duration}
            />
          </motion.div>
        </>
      )}
    </motion.div>
  );
}
