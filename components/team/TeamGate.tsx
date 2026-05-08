"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "@/components/site/LocaleProvider";

interface Props {
  children: React.ReactNode;
}

export default function TeamGate({ children: _children }: Props) {
  const { locale } = useTranslations();

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-[#070d15] overflow-hidden"
      dir={locale === "en" ? "ltr" : "rtl"}
    >
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(145,177,73,0.05)_0%,_transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_rgba(29,87,112,0.07)_0%,_transparent_60%)]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-sm px-6 text-center"
      >
        {/* Lock icon */}
        <motion.div
          animate={{
            scale: [1, 1.04, 1],
            boxShadow: [
              "0 0 30px rgba(145,177,73,0.12)",
              "0 0 50px rgba(145,177,73,0.22)",
              "0 0 30px rgba(145,177,73,0.12)",
            ],
          }}
          transition={{ duration: 3, repeat: Infinity }}
          className="w-20 h-20 mx-auto mb-8 rounded-full bg-gradient-to-br from-[#91b149]/20 to-[#6a8435]/10 border border-[#91b149]/30 flex items-center justify-center"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#91b149"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </motion.div>

        {/* Error code */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="font-display text-8xl font-black text-white/10 tracking-tight leading-none mb-2 select-none"
        >
          2004
        </motion.div>

        <div className="text-[10px] uppercase tracking-[0.4em] text-[#91b149]/70 font-bold mb-3">
          · Access Restricted ·
        </div>

        <p className="text-white/25 text-sm">
          {locale === "en"
            ? "This page is not available"
            : "هذه الصفحة غير متاحة"}
        </p>

        <div className="mt-10">
          <Link
            href="/home"
            className="text-white/20 hover:text-white/40 text-xs no-underline transition-colors"
          >
            {locale === "en" ? "← Back to home" : "← العودة للرئيسية"}
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
