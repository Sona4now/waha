"use client";

import { useEffect, useState, useRef } from "react";

// Launch: May 8, 2026 at 22:00 Cairo time (UTC+2)
const LAUNCH_TIME = new Date("2026-05-08T22:00:00+02:00").getTime();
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
  return { hours, minutes, seconds, total: diff };
}

export default function TherapyRoomGate({ children }: { children: React.ReactNode }) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);
  const [unlocked, setUnlocked] = useState(false);
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Countdown tick
  useEffect(() => {
    if (unlocked) return;
    const id = setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);
    return () => clearInterval(id);
  }, [unlocked]);

  // Restore session from sessionStorage
  useEffect(() => {
    if (sessionStorage.getItem("therapy_unlocked") === "1") {
      setUnlocked(true);
    }
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (input.trim().toUpperCase() === PASSWORD) {
      sessionStorage.setItem("therapy_unlocked", "1");
      setUnlocked(true);
    } else {
      setError(true);
      setShake(true);
      setInput("");
      setTimeout(() => setShake(false), 600);
      inputRef.current?.focus();
    }
  }

  if (unlocked) return <>{children}</>;

  // --- Countdown screen ---
  if (timeLeft) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center bg-[#070d15] px-4 text-center"
        dir="rtl"
      >
        {/* Glow orb */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#1d5770]/20 blur-[100px]" />
        </div>

        <div className="relative z-10 flex flex-col items-center gap-8 max-w-lg">
          {/* Icon */}
          <div className="w-20 h-20 rounded-full bg-[#1d5770]/30 border border-[#1d5770]/50 flex items-center justify-center text-4xl">
            🌿
          </div>

          <div>
            <p className="text-[#91b149] text-xs font-bold tracking-[0.3em] uppercase mb-3">
              واحة ميديا
            </p>
            <h1 className="text-white font-display font-black text-3xl md:text-4xl mb-3">
              غرفة العلاج
            </h1>
            <p className="text-white/40 text-sm leading-relaxed">
              تفتح أبوابها قريبًا — استعد لتجربة استشفائية فريدة
            </p>
          </div>

          {/* Countdown */}
          <div className="flex items-center gap-4 md:gap-6">
            {[
              { label: "ساعة", value: timeLeft.hours },
              { label: "دقيقة", value: timeLeft.minutes },
              { label: "ثانية", value: timeLeft.seconds },
            ].map(({ label, value }) => (
              <div key={label} className="flex flex-col items-center gap-1">
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-[#0e1e2e] border border-[#1e3a5f] flex items-center justify-center">
                  <span className="text-white font-display font-black text-3xl md:text-4xl tabular-nums">
                    {pad(value)}
                  </span>
                </div>
                <span className="text-white/30 text-[10px] font-bold tracking-wider">
                  {label}
                </span>
              </div>
            ))}
          </div>

          <p className="text-white/20 text-xs">
            يفتح يوم ٨ مايو ٢٠٢٦ الساعة ١٠ مساءً بتوقيت مصر
          </p>
        </div>
      </div>
    );
  }

  // --- Password screen ---
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center bg-[#070d15] px-4 text-center"
      dir="rtl"
    >
      {/* Glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#1d5770]/20 blur-[100px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-6 max-w-sm w-full">
        <div className="w-20 h-20 rounded-full bg-[#1d5770]/30 border border-[#1d5770]/50 flex items-center justify-center text-4xl">
          🌿
        </div>

        <div>
          <p className="text-[#91b149] text-xs font-bold tracking-[0.3em] uppercase mb-3">
            واحة ميديا
          </p>
          <h1 className="text-white font-display font-black text-3xl mb-2">
            غرفة العلاج
          </h1>
          <p className="text-white/40 text-sm">
            أدخل كلمة المرور للدخول
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className={`w-full flex flex-col gap-3 ${shake ? "animate-[shake_0.5s_ease]" : ""}`}
        >
          <input
            ref={inputRef}
            type="password"
            value={input}
            onChange={(e) => { setInput(e.target.value); setError(false); }}
            placeholder="••••••"
            autoFocus
            className={`w-full text-center text-white bg-[#0e1e2e] border rounded-xl px-4 py-3 text-lg font-bold tracking-widest outline-none transition-colors ${
              error
                ? "border-red-500/60 placeholder-red-500/30"
                : "border-[#1e3a5f] focus:border-[#1d5770] placeholder-white/20"
            }`}
          />
          {error && (
            <p className="text-red-400 text-xs font-bold">
              كلمة المرور غير صحيحة
            </p>
          )}
          <button
            type="submit"
            className="w-full bg-[#1d5770] hover:bg-[#246585] text-white font-bold py-3 rounded-xl transition-colors duration-200"
          >
            دخول
          </button>
        </form>
      </div>

      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-6px); }
          80% { transform: translateX(6px); }
        }
      `}</style>
    </div>
  );
}
