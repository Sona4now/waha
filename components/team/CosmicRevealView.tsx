"use client";

import { useState, useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { TEAM_MEMBERS } from "@/data/team";
import { useTranslations } from "@/components/site/LocaleProvider";

/* ─── Fibonacci-spiral galaxy positions ─── */
const GA = Math.PI * (3 - Math.sqrt(5));
const STARS = TEAM_MEMBERS.map((_, i) => {
  const n = TEAM_MEMBERS.length;
  const r = 5 + (i / n) * 42;
  const θ = i * GA;
  return {
    x: Math.max(8, Math.min(92, 50 + r * Math.cos(θ))),
    y: Math.max(8, Math.min(90, 50 + r * Math.sin(θ) * 0.85)),
    size: 32 + (i % 5) * 3,
    delay: i * 0.09,
  };
});

/* ─── Constellation lines (nearby stars only) ─── */
const LINES: [number, number][] = [];
for (let i = 0; i < STARS.length; i++)
  for (let j = i + 1; j < STARS.length; j++) {
    const d = Math.hypot(STARS[i].x - STARS[j].x, STARS[i].y - STARS[j].y);
    if (d < 17) LINES.push([i, j]);
  }

/* ─── Background dust particles ─── */
const DUST = Array.from({ length: 120 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  r: 0.3 + Math.random() * 1.2,
  dur: 2 + Math.random() * 4,
  del: Math.random() * 6,
}));

export default function CosmicRevealView() {
  const { locale } = useTranslations();
  const containerRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [flash, setFlash] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);

  /* ─── Mouse → parallax motion values ─── */
  const rawX = useMotionValue(0.5);
  const rawY = useMotionValue(0.5);
  const sx = useSpring(rawX, { stiffness: 50, damping: 30 });
  const sy = useSpring(rawY, { stiffness: 50, damping: 30 });

  const bgPx = useTransform(sx, [0, 1], [8, -8]);
  const bgPy = useTransform(sy, [0, 1], [8, -8]);
  const starsPx = useTransform(sx, [0, 1], [22, -22]);
  const starsPy = useTransform(sy, [0, 1], [22, -22]);

  /* ─── Cinematic timeline ─── */
  useEffect(() => {
    const t1 = setTimeout(() => setFlash(true), 500);
    const t2 = setTimeout(() => {
      setFlash(false);
      setRevealed(true);
    }, 1000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const onMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const r = containerRef.current.getBoundingClientRect();
    rawX.set((e.clientX - r.left) / r.width);
    rawY.set((e.clientY - r.top) / r.height);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={onMouseMove}
      className="relative w-full overflow-hidden select-none"
      style={{ height: "max(85vh, 700px)" }}
    >
      {/* ── Nebula background ── */}
      <div className="absolute inset-0 bg-[#030810]">
        <div className="absolute top-[15%] left-[25%] w-[55%] h-[55%] bg-[radial-gradient(ellipse,rgba(145,177,73,0.05),transparent_70%)]" />
        <div className="absolute bottom-[15%] right-[15%] w-[45%] h-[45%] bg-[radial-gradient(ellipse,rgba(29,87,112,0.07),transparent_70%)]" />
        <div className="absolute top-[55%] left-[5%] w-[35%] h-[35%] bg-[radial-gradient(ellipse,rgba(100,50,150,0.035),transparent_70%)]" />
      </div>

      {/* ── Twinkling dust layer (subtle parallax) ── */}
      <motion.div className="absolute inset-[-20px]" style={{ x: bgPx, y: bgPy }}>
        <svg className="w-full h-full" aria-hidden>
          {DUST.map((d) => (
            <circle key={d.id} cx={`${d.x}%`} cy={`${d.y}%`} r={d.r} fill="white">
              <animate
                attributeName="opacity"
                values="0.1;0.65;0.1"
                dur={`${d.dur}s`}
                begin={`${d.del}s`}
                repeatCount="indefinite"
              />
            </circle>
          ))}
        </svg>
      </motion.div>

      {/* ── Stars + constellation layer (stronger parallax) ── */}
      <motion.div className="absolute inset-[-30px]" style={{ x: starsPx, y: starsPy }}>
        {/* Constellation lines */}
        <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
          {revealed &&
            LINES.map(([a, b], i) => {
              const isHighlighted =
                hovered !== null && (a === hovered || b === hovered);
              return (
                <motion.line
                  key={`line-${i}`}
                  x1={`${STARS[a].x}%`}
                  y1={`${STARS[a].y}%`}
                  x2={`${STARS[b].x}%`}
                  y2={`${STARS[b].y}%`}
                  stroke={
                    isHighlighted
                      ? "rgba(145,177,73,0.55)"
                      : "rgba(145,177,73,0.1)"
                  }
                  strokeWidth={isHighlighted ? 1.5 : 0.7}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{
                    delay: 1.4 + i * 0.04,
                    duration: 0.7,
                  }}
                  style={{
                    transition: "stroke 0.3s, stroke-width 0.3s",
                  }}
                />
              );
            })}
        </svg>

        {/* Member stars */}
        {TEAM_MEMBERS.map((m, i) => {
          const s = STARS[i];
          const isHov = hovered === i;
          return (
            <motion.div
              key={m.id}
              className="absolute"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: s.size,
                height: s.size,
                marginLeft: -s.size / 2,
                marginTop: -s.size / 2,
                zIndex: isHov ? 20 : 2,
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={revealed ? { scale: 1, opacity: 1 } : {}}
              transition={{
                delay: s.delay,
                duration: 0.55,
                type: "spring",
                stiffness: 200,
                damping: 14,
              }}
              onHoverStart={() => setHovered(i)}
              onHoverEnd={() => setHovered(null)}
              onTouchStart={() =>
                setHovered((prev) => (prev === i ? null : i))
              }
            >
              {/* Glow ring */}
              <motion.div
                className="absolute inset-[-60%] rounded-full pointer-events-none"
                animate={
                  isHov
                    ? {
                        background:
                          "radial-gradient(circle, rgba(145,177,73,0.35) 0%, transparent 70%)",
                        scale: 1,
                      }
                    : {
                        background:
                          "radial-gradient(circle, rgba(145,177,73,0.08) 0%, transparent 70%)",
                        scale: [1, 1.15, 1],
                      }
                }
                transition={
                  isHov
                    ? { duration: 0.3 }
                    : { duration: 3 + (i % 3), repeat: Infinity }
                }
              />

              {/* Core */}
              <motion.div
                className={`absolute inset-0 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 ${
                  isHov
                    ? "bg-[#91b149] text-[#030810] shadow-[0_0_30px_rgba(145,177,73,0.6)]"
                    : "bg-[#91b149]/15 text-[#91b149] border border-[#91b149]/25"
                }`}
                animate={isHov ? { scale: 1.35 } : { scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <span
                  className="font-bold select-none"
                  style={{ fontSize: s.size * 0.36 }}
                >
                  {m.initial}
                </span>
              </motion.div>

              {/* Name tooltip */}
              <AnimatePresence>
                {isHov && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.95 }}
                    transition={{ duration: 0.22 }}
                    className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap pointer-events-none"
                    style={{ top: s.size + 10 }}
                  >
                    <div className="bg-[#0a1520]/95 backdrop-blur-md border border-[#91b149]/25 rounded-xl px-5 py-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
                      <div className="text-white font-bold text-sm tracking-wide">
                        {m.name}
                      </div>
                      <div className="text-[#91b149] text-[10px] font-mono mt-0.5 text-center">
                        ✦ #{String(m.id).padStart(2, "0")}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </motion.div>

      {/* ── Pre-reveal pulsing point ── */}
      <AnimatePresence>
        {!revealed && !flash && (
          <motion.div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30"
            exit={{ scale: 8, opacity: 0 }}
            transition={{ duration: 0.45 }}
          >
            <motion.div
              className="w-3 h-3 rounded-full bg-[#91b149]"
              animate={{
                scale: [1, 1.6, 1],
                boxShadow: [
                  "0 0 20px rgba(145,177,73,0.4)",
                  "0 0 60px rgba(145,177,73,0.8)",
                  "0 0 20px rgba(145,177,73,0.4)",
                ],
              }}
              transition={{ duration: 0.9, repeat: Infinity }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Big bang flash ── */}
      <AnimatePresence>
        {flash && (
          <motion.div
            className="absolute inset-0 z-30"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.7, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(145,177,73,0.7)_0%,rgba(200,230,140,0.15)_25%,transparent_55%)]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Shooting stars ── */}
      <ShootingStars />

      {/* ── Bottom caption ── */}
      <motion.div
        className="absolute bottom-6 left-0 right-0 text-center z-10 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={revealed ? { opacity: 1 } : {}}
        transition={{ delay: 2.8, duration: 1.2 }}
      >
        <div className="text-[10px] uppercase tracking-[0.5em] text-[#91b149]/50 font-bold">
          {locale === "en"
            ? "✦ 23 stars · one sky ✦"
            : "✦ ٢٣ نجمة · سماء واحدة ✦"}
        </div>
      </motion.div>
    </div>
  );
}

/* ── Shooting star sub-component ── */
function ShootingStars() {
  const [stars, setStars] = useState<
    { id: number; x: number; y: number; angle: number }[]
  >([]);

  useEffect(() => {
    const spawn = () => {
      setStars((prev) => [
        ...prev.slice(-4),
        {
          id: Date.now() + Math.random(),
          x: 5 + Math.random() * 55,
          y: 3 + Math.random() * 25,
          angle: 15 + Math.random() * 35,
        },
      ]);
    };
    const i1 = setInterval(spawn, 3500);
    const i2 = setInterval(spawn, 6200);
    const t = setTimeout(spawn, 2000);
    return () => {
      clearInterval(i1);
      clearInterval(i2);
      clearTimeout(t);
    };
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 5 }}>
      <AnimatePresence>
        {stars.map((s) => (
          <motion.div
            key={s.id}
            className="absolute"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              rotate: `${s.angle}deg`,
              width: 90,
              height: 1.5,
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.7) 40%, rgba(145,177,73,0.4) 100%)",
              borderRadius: 2,
            }}
            initial={{ opacity: 0, scaleX: 0, x: 0, y: 0 }}
            animate={{
              opacity: [0, 0.9, 0],
              scaleX: [0, 1.2, 0.3],
              x: 250,
              y: 120,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
