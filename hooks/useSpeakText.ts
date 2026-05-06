"use client";

import { useEffect } from "react";
import { useTranslations } from "@/components/site/LocaleProvider";
import { duckAmbient, restoreAmbient } from "@/lib/audioOrchestrator";

/**
 * Speaks arbitrary dynamic text via Web Speech — for strings that can't
 * be pre-recorded (e.g. the personalised "why" line on RevealScreen).
 */
export function useSpeakText(
  text: string | null,
  opts: { delay?: number; rate?: number; volume?: number } = {},
) {
  const { locale } = useTranslations();

  useEffect(() => {
    if (!text || typeof window === "undefined" || !("speechSynthesis" in window))
      return;

    let cancelled = false;
    const timer = setTimeout(() => {
      if (cancelled) return;
      try {
        window.speechSynthesis.cancel();
        const u     = new SpeechSynthesisUtterance(text);
        u.lang      = locale === "ar" ? "ar-EG" : "en-US";
        u.rate      = opts.rate   ?? 0.82;
        u.pitch     = 0.95;
        u.volume    = opts.volume ?? 0.85;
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
    }, opts.delay ?? 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
      restoreAmbient();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, locale]);
}
