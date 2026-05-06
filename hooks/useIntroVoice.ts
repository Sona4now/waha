"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "@/components/site/LocaleProvider";
import { resolveIntroVo, INTRO_VO_TEXT, type IntroVoId } from "@/lib/introAudio";
import { duckAmbient, restoreAmbient } from "@/lib/audioOrchestrator";

export function useIntroVoice(
  id: IntroVoId | null,
  opts: { delay?: number; volume?: number } = {},
) {
  const { locale } = useTranslations();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!id) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      const url = await resolveIntroVo(id, locale);
      if (cancelled) return;

      if (url) {
        const audio = new Audio(url);
        audio.volume = opts.volume ?? 0.85;
        audio.preload = "auto";
        audioRef.current = audio;
        duckAmbient();
        audio.onended = () => restoreAmbient();
        audio.onerror = () => restoreAmbient();
        audio.play().catch(() => restoreAmbient());
      } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const text = INTRO_VO_TEXT[id]?.[locale];
        if (!text) return;
        try {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang    = locale === "ar" ? "ar-EG" : "en-US";
          u.rate    = 0.82;
          u.pitch   = 0.95;
          u.volume  = opts.volume ?? 0.85;
          const voices = window.speechSynthesis.getVoices();
          if (locale === "ar") {
            u.voice =
              voices.find((v) => /maged|laila|tarik|majed/i.test(v.name)) ||
              voices.find((v) => /ar[-_]eg/i.test(v.lang)) ||
              voices.find((v) => v.lang?.toLowerCase().startsWith("ar")) ||
              null;
          } else {
            u.voice =
              voices.find((v) => /en[-_]us/i.test(v.lang)) ||
              voices.find((v) => v.lang?.toLowerCase().startsWith("en")) ||
              null;
          }
          duckAmbient();
          u.onend   = () => restoreAmbient();
          u.onerror = () => restoreAmbient();
          window.speechSynthesis.speak(u);
        } catch {
          restoreAmbient();
        }
      }
    }, opts.delay ?? 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
      try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
      restoreAmbient();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, locale]);
}
