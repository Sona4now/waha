"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useTranslations } from "@/components/site/LocaleProvider";

const LAUNCH_TIME = new Date("2026-05-07T22:00:00+02:00").getTime();

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function getTimeLeft() {
  const diff = LAUNCH_TIME - Date.now();
  if (diff <= 0) return null;
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const ms = Math.floor((diff % 1000) / 10);
  return { days, hours, minutes, seconds, ms };
}

export default function GatePage() {
  const { locale } = useTranslations();
  const isEn = locale === "en";
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState<ReturnType<typeof getTimeLeft>>(null);
  const router = useRouter();

  useEffect(() => {
    setTimeLeft(getTimeLeft());
    const id = setInterval(() => setTimeLeft(getTimeLeft()), 30);
    return () => clearInterval(id);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (data.success) {
        router.push("/");
        router.refresh();
      } else {
        setError(
          data.error || (isEn ? "Incorrect password" : "كلمة المرور غير صحيحة"),
        );
      }
    } catch {
      setError(
        isEn ? "An error occurred, please try again" : "حدث خطأ، حاول مرة أخرى",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-[#070d15]"
      dir={isEn ? "ltr" : "rtl"}
    >
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=80')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#070d15] via-[#070d15]/80 to-[#070d15]" />

      {/* Glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[#1d5770]/20 blur-[120px]" />
      </div>

      {/* Card */}
      <div className="relative z-10 w-full max-w-sm mx-4">
        <div className="flex flex-col items-center gap-6 text-center">

          {/* Logo: icon on top, wordmark below */}
          <div className="flex flex-col items-center gap-2">
            <Image
              src="/logo.png"
              alt={isEn ? "Waaha" : "واحة"}
              width={160}
              height={120}
              style={{ width: 160, height: "auto" }}
            />
            <Image
              src="/waha-wordmark.png"
              alt={isEn ? "Waaha" : "واحة"}
              width={160}
              height={85}
              style={{ width: 160, height: "auto" }}
            />
          </div>

          {/* Subtitle */}
          <p className="text-white/40 text-sm -mt-2">
            {timeLeft
              ? isEn ? "Coming soon" : "قريبًا"
              : isEn ? "Enter password to continue" : "أدخل كلمة المرور للدخول"}
          </p>

          {/* Countdown */}
          {timeLeft && (
            <div className="flex flex-col items-center gap-3 w-full">
              <div className="flex items-center justify-center gap-2">
                {(isEn
                  ? [
                      { label: "Days", value: timeLeft.days },
                      { label: "Hours", value: timeLeft.hours },
                      { label: "Min", value: timeLeft.minutes },
                      { label: "Sec", value: timeLeft.seconds },
                    ]
                  : [
                      { label: "يوم", value: timeLeft.days },
                      { label: "ساعة", value: timeLeft.hours },
                      { label: "دقيقة", value: timeLeft.minutes },
                      { label: "ثانية", value: timeLeft.seconds },
                    ]
                ).map(({ label, value }) => (
                  <div key={label} className="flex flex-col items-center gap-1">
                    <div className="w-14 h-14 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
                      <span className="text-white font-bold text-xl tabular-nums">
                        {pad(value)}
                      </span>
                    </div>
                    <span className="text-white/30 text-[9px] font-bold tracking-wider">
                      {label}
                    </span>
                  </div>
                ))}

                <div className="flex flex-col items-center gap-1">
                  <div className="w-10 h-14 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
                    <span className="text-white/40 font-bold text-base tabular-nums">
                      {pad(timeLeft.ms)}
                    </span>
                  </div>
                  <span className="text-white/15 text-[9px] font-bold">
                    {isEn ? "ms" : "جزء"}
                  </span>
                </div>
              </div>

              <p className="text-white/20 text-xs">
                {isEn
                  ? "Opens May 7, 2026 at 10 PM Cairo time"
                  : "يفتح ٧ مايو ٢٠٢٦ الساعة ١٠ مساءً بتوقيت مصر"}
              </p>
            </div>
          )}

          {/* Password form — always visible */}
          <form onSubmit={handleSubmit} className="w-full space-y-3">
            <input
              type="password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
              placeholder={isEn ? "Enter password" : "أدخل كلمة المرور"}
              className="w-full px-5 py-4 bg-white/[0.06] border border-white/15 rounded-xl text-white text-center placeholder:text-white/25 focus:outline-none focus:border-[#91b149]/50 focus:bg-white/[0.08] transition-all duration-300"
              autoFocus
            />

            {error && (
              <p className="text-red-400 text-sm animate-pulse">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading || !password}
              className="w-full py-4 bg-[#91b149] hover:bg-[#a3c45a] disabled:opacity-40 disabled:hover:bg-[#91b149] text-[#0a0f14] font-bold text-sm rounded-xl transition-all duration-300"
            >
              {loading
                ? isEn ? "Verifying…" : "جاري التحقق..."
                : isEn ? "Enter" : "دخول"}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
