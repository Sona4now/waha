"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

// Launch: May 8, 2026 at 22:00 Cairo time.
const LAUNCH_TIME = new Date("2026-05-08T22:00:00+03:00").getTime();
const PASSWORD = "ROZA";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function getTimeLeft() {
  const diff = LAUNCH_TIME - Date.now();
  if (diff <= 0) return null;
  const totalSeconds = Math.floor(diff / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { hours, minutes, seconds };
}

export default function TherapyRoomGate({ children }: { children: React.ReactNode }) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);
  const [unlocked, setUnlocked] = useState(
    () => typeof window !== "undefined" && sessionStorage.getItem("therapy_unlocked") === "1",
  );
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (unlocked) return;
    const id = window.setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);
    return () => window.clearInterval(id);
  }, [unlocked]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (input.trim().toUpperCase() === PASSWORD) {
      sessionStorage.setItem("therapy_unlocked", "1");
      setUnlocked(true);
      return;
    }

    setError(true);
    setShake(true);
    setInput("");
    window.setTimeout(() => setShake(false), 600);
    inputRef.current?.focus();
  }

  if (unlocked) return <>{children}</>;

  if (timeLeft) {
    return (
      <div
        className="relative min-h-screen flex flex-col items-center justify-center bg-[#070d15] px-4 text-center overflow-hidden"
        dir="rtl"
      >
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1d5770]/20 blur-[100px]" />
        </div>

        <div className="relative z-10 flex max-w-lg flex-col items-center gap-8">
          <Image src="/waha-wordmark.png" alt="واحة" width={154} height={56} className="h-[56px] w-auto object-contain" />

          <div>
            <h1 className="mb-3 font-display text-3xl font-black text-white md:text-4xl">
              غرفة العلاج
            </h1>
            <p className="text-sm leading-relaxed text-white/40">
              تفتح أبوابها قريبًا — استعد لتجربة استشفائية فريدة
            </p>
          </div>

          <div className="flex items-center gap-4 md:gap-6">
            {[
              { label: "ساعة", value: timeLeft.hours },
              { label: "دقيقة", value: timeLeft.minutes },
              { label: "ثانية", value: timeLeft.seconds },
            ].map(({ label, value }) => (
              <div key={label} className="flex flex-col items-center gap-1">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#1e3a5f] bg-[#0e1e2e] md:h-24 md:w-24">
                  <span className="font-display text-3xl font-black tabular-nums text-white md:text-4xl">
                    {pad(value)}
                  </span>
                </div>
                <span className="text-[10px] font-bold tracking-wider text-white/30">
                  {label}
                </span>
              </div>
            ))}
          </div>

          <p className="text-xs text-white/20">
            يفتح يوم ٨ مايو ٢٠٢٦ الساعة ١٠ مساءً بتوقيت مصر
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative min-h-screen flex flex-col items-center justify-center bg-[#070d15] px-4 text-center overflow-hidden"
      dir="rtl"
    >
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1d5770]/20 blur-[100px]" />
      </div>

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center gap-6">
        <Image src="/waha-wordmark.png" alt="واحة" width={154} height={56} className="h-[56px] w-auto object-contain" />

        <div>
          <h1 className="mb-2 font-display text-3xl font-black text-white">
            غرفة العلاج
          </h1>
          <p className="text-sm text-white/40">أدخل كلمة المرور للدخول</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className={`flex w-full flex-col gap-3 ${shake ? "animate-[shake_0.5s_ease]" : ""}`}
        >
          <input
            ref={inputRef}
            type="password"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError(false);
            }}
            placeholder="••••••"
            autoFocus
            className={`w-full rounded-xl border bg-[#0e1e2e] px-4 py-3 text-center text-lg font-bold tracking-widest text-white outline-none transition-colors ${
              error
                ? "border-red-500/60 placeholder-red-500/30"
                : "border-[#1e3a5f] placeholder-white/20 focus:border-[#1d5770]"
            }`}
          />
          {error && (
            <p className="text-xs font-bold text-red-400">
              كلمة المرور غير صحيحة
            </p>
          )}
          <button
            type="submit"
            className="w-full rounded-xl bg-[#1d5770] py-3 font-bold text-white transition-colors duration-200 hover:bg-[#246585]"
          >
            دخول
          </button>
        </form>
      </div>

      <style jsx>{`
        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          20% {
            transform: translateX(-8px);
          }
          40% {
            transform: translateX(8px);
          }
          60% {
            transform: translateX(-6px);
          }
          80% {
            transform: translateX(6px);
          }
        }
      `}</style>
    </div>
  );
}
