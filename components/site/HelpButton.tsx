"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import { CONTACT_PHONE_INTL } from "@/lib/siteMeta";
import { useTranslations } from "./LocaleProvider";

const HIDDEN_PATHS = ["/", "/gate", "/therapy-room"];

/**
 * Pretty Arabic name for each destination ID — kept inline (small list,
 * doesn't justify a data-file import for the hot path of a footer FAB).
 */
const DESTINATION_NAMES: Record<string, string> = {
  safaga: "سفاجا",
  siwa: "سيوة",
  sinai: "سيناء",
  fayoum: "الفيوم",
  bahariya: "الواحات البحرية",
  "wadi-degla": "وادي دجلة",
  "shagie-farms": "مزارع شجيع",
};

const DESTINATION_NAMES_EN: Record<string, string> = {
  safaga: "Safaga",
  siwa: "Siwa",
  sinai: "Sinai",
  fayoum: "Fayoum",
  bahariya: "Bahariya",
  "wadi-degla": "Wadi Degla",
  "shagie-farms": "Shagie Farms",
};

function buildContextualMessage(path: string): string {
  // /destination/safaga → "صفحة سفاجا"
  const destMatch = path.match(/^\/destination\/([\w-]+)/);
  if (destMatch) {
    const name = DESTINATION_NAMES[destMatch[1]] || destMatch[1];
    return `أهلاً، أنا على صفحة ${name} وعايز أعرف معلومات أكتر عن الوجهة وهل ممكن تناسب احتياجي.`;
  }
  // /blog/some-slug → "قريت مقالكم"
  if (path.startsWith("/blog/")) {
    return "أهلاً، قريت مقالكم في المدونة وعايز أستفسر عن السياحة الاستشفائية في مصر.";
  }
  // /tours → ".. شفت جولات الـ 360"
  if (path.startsWith("/tours")) {
    return "أهلاً، شفت جولات 360° على موقعكم وعايز أعرف معلومات أكتر عن المكان.";
  }
  // /destinations
  if (path.startsWith("/destinations")) {
    return "أهلاً، بتفرج في الوجهات وعايز نصيحة لاختيار الأنسب لحالتي.";
  }
  // /calendar
  if (path.startsWith("/calendar")) {
    return "أهلاً، بشوف التقويم وعايز أعرف أنسب موسم للزيارة.";
  }
  // Generic
  return "أهلاً، عايز أعرف أكتر عن السياحة الاستشفائية في مصر.";
}

function buildContextualMessageEn(path: string): string {
  const destMatch = path.match(/^\/destination\/([\w-]+)/);
  if (destMatch) {
    const name = DESTINATION_NAMES_EN[destMatch[1]] || destMatch[1];
    return `Hi, I'm on the ${name} page and would like to learn more about the destination and whether it may fit my needs.`;
  }
  if (path.startsWith("/blog/")) {
    return "Hi, I just read one of your blog posts and would like to ask about wellness tourism in Egypt.";
  }
  if (path.startsWith("/tours")) {
    return "Hi, I checked the 360° virtual tours and would like to learn more about the place.";
  }
  if (path.startsWith("/destinations")) {
    return "Hi, I'm browsing the destinations and would like advice on which is best for my case.";
  }
  if (path.startsWith("/calendar")) {
    return "Hi, I'm looking at the calendar and would like to understand the best season to visit.";
  }
  return "Hi, I'd like to know more about wellness tourism in Egypt.";
}

/** The one floating button: opens a small menu with the AI assistant and WhatsApp. */
export default function HelpButton() {
  const pathname = usePathname();
  const { t, locale } = useTranslations();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const isEn = locale === "en";

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (HIDDEN_PATHS.includes(pathname)) return null;

  const message = isEn ? buildContextualMessageEn(pathname) : buildContextualMessage(pathname);
  const itemClass =
    "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-start text-sm font-semibold text-ink no-underline hover:bg-raised transition-colors";

  return (
    <div
      ref={rootRef}
      className="fixed bottom-20 md:bottom-6 left-4 md:left-6 z-[90] no-print"
      dir={isEn ? "ltr" : "rtl"}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            className="absolute bottom-full left-0 mb-3 w-60 rounded-2xl border border-line bg-surface p-1.5 shadow-xl"
          >
            <button
              type="button"
              className={itemClass}
              onClick={() => {
                setOpen(false);
                window.dispatchEvent(new Event("waaha:open-assistant"));
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="text-link" aria-hidden>
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              {isEn ? "Ask the assistant" : "اسأل المساعد الذكي"}
            </button>
            <a
              href={`https://wa.me/${CONTACT_PHONE_INTL}?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className={itemClass}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="text-link" aria-hidden>
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.800 19.800 0 0 1-8.600-3.100 19.500 19.500 0 0 1-6-6A19.800 19.800 0 0 1 2.100 4.200 2 2 0 0 1 4.100 2h3a2 2 0 0 1 2 1.700c.1 1 .4 1.900.7 2.800a2 2 0 0 1-.5 2.100L8.100 9.900a16 16 0 0 0 6 6l1.300-1.200a2 2 0 0 1 2.100-.5c.9.3 1.800.6 2.800.7a2 2 0 0 1 1.700 2z" />
              </svg>
              {t("whatsapp.label")}
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={isEn ? "Help" : "مساعدة"}
        className="flex h-13 w-13 items-center justify-center rounded-full bg-navy text-white ring-1 ring-white/20 shadow-lg transition-transform hover:scale-105 active:scale-95"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          {open ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />}
        </svg>
      </button>
    </div>
  );
}
