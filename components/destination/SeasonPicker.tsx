"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { getSeason } from "@/data/seasons";
import { sectionTitle, wrap } from "@/lib/ui";

interface Props {
  destId: string;
  best: number[];
  ok: number[];
  locale: "ar" | "en";
}

const noSubscribe = () => () => {};
const C = 200; // centre of the 400-unit dial
const SKY = { best: "bg-olive", ok: "bg-[#e8b04a]", off: "bg-[#df8a68]" };

const polar = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [+(C + r * Math.cos(a)).toFixed(2), +(C + r * Math.sin(a)).toFixed(2)];
};

/** A year as a dial: drag the sun round it, or tap a month, and the whole section changes colour. */
export default function SeasonPicker({ destId, best, ok, locale }: Props) {
  const isEn = locale === "en";
  const thisMonth = useSyncExternalStore(noSubscribe, () => new Date().getMonth() + 1, () => 1);
  // Degrees keep counting past 360, so December to January goes forward, not all the way back.
  const [angle, setAngle] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const dial = useRef<HTMLDivElement>(null);

  // Months run clockwise in English and counter-clockwise in Arabic, following the reading direction.
  const turn = isEn ? 1 : -1;
  const shown = angle ?? (thisMonth - 1) * 30 * turn;
  const month = (((Math.round((shown * turn) / 30) % 12) + 12) % 12) + 1;
  const season = getSeason(destId, month, locale);

  const long = new Intl.DateTimeFormat(isEn ? "en" : "ar-EG", { month: "long" });
  const name = (m: number) => long.format(new Date(2024, m - 1, 1));
  const rate = (m: number) => (best.includes(m) ? "best" : ok.includes(m) ? "ok" : "off");
  const verdict = {
    best: isEn ? "One of the best months" : "من أحسن الشهور",
    ok: isEn ? "A fair time to go" : "وقت مقبول",
    off: isEn ? "Better to wait" : "الأحسن تستنى",
  }[rate(month)];

  const nearest = (target: number) => shown + ((((target - shown) % 360) + 540) % 360) - 180;
  const pick = (m: number) => setAngle(nearest((m - 1) * 30 * turn));

  function follow(e: React.PointerEvent) {
    const r = dial.current?.getBoundingClientRect();
    if (!r) return;
    const deg = (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI + 90;
    setAngle(nearest(deg));
  }

  return (
    <div className={`relative overflow-clip text-navy transition-colors duration-500 ${SKY[rate(month)]}`}>
      <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full md:h-44" aria-hidden>
        <path d="M0 150 C 260 40, 460 70, 720 130 S 1180 190, 1440 70 V220 H0Z" fill="#0d2a39" fillOpacity=".1" />
        <path d="M0 190 C 300 120, 520 210, 820 170 S 1240 100, 1440 160 V220 H0Z" fill="#0d2a39" fillOpacity=".14" />
      </svg>
      <div className={`relative ${wrap} grid items-center gap-12 pb-28 pt-16 md:pb-40 md:pt-24 lg:grid-cols-2`}>
        <div aria-live="polite" className="lg:order-2">
          <h2 className={`${sectionTitle} !text-navy`}>{isEn ? "When should you go?" : "تروح إمتى؟"}</h2>
          <div key={month} className="swap-in mt-8">
            <p className="text-xl font-bold md:text-2xl">{verdict}</p>
            {season && (
              <>
                <p dir="ltr" className={`mt-2 flex items-start gap-3 font-bold leading-none tabular-nums ${isEn ? "" : "justify-end"}`}>
                  <span className="text-8xl md:text-[9rem]">{season.temp.max}°</span>
                  <span className="mt-3 text-3xl opacity-70 md:text-5xl">{season.temp.min}°</span>
                </p>
                <p className="mt-5 max-w-md text-lg font-semibold leading-relaxed">
                  {isEn
                    ? `Humidity ${season.humidity}%, and ${season.rainDays === 0 ? "almost no rain" : `about ${season.rainDays} rainy ${season.rainDays === 1 ? "day" : "days"} a month`}.`
                    : `الرطوبة ${season.humidity}%، و${season.rainDays === 0 ? "المطر شبه معدوم" : season.rainDays === 1 ? "يوم مطر واحد تقريبًا في الشهر" : season.rainDays === 2 ? "يومين مطر تقريبًا في الشهر" : `${season.rainDays} أيام مطر تقريبًا في الشهر`}.`}
                </p>
                <p className="mt-2">{isEn ? `Averages for ${season.months}.` : `متوسط ${season.months}.`}</p>
              </>
            )}
          </div>
        </div>

        <div ref={dial} className="relative mx-auto aspect-square w-full max-w-[560px]">
          <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" fill="none" aria-hidden>
            {Array.from({ length: 12 }, (_, i) => {
              const m = i + 1;
              const deg = i * 30 * turn;
              // Each ray is as long as that month is hot.
              const reach = 84 + (getSeason(destId, m, locale)?.temp.max ?? 25) * 1.05;
              const [x1, y1] = polar(84, deg);
              const [x2, y2] = polar(reach, deg);
              return (
                <path
                  key={m}
                  d={`M${x1} ${y1} L${x2} ${y2}`}
                  stroke={m === month ? "#ffffff" : "#0d2a39"}
                  strokeOpacity={m === month ? 1 : rate(m) === "best" ? 0.75 : rate(m) === "ok" ? 0.42 : 0.18}
                  strokeWidth="24"
                  strokeLinecap="round"
                  className="transition-[stroke,stroke-opacity] duration-250"
                />
              );
            })}
            <circle cx={C} cy={C} r="58" fill="#0d2a39" />
          </svg>
          <p key={month} className={`swap-in pointer-events-none absolute inset-0 flex items-center justify-center font-display text-white ${isEn ? "text-lg md:text-2xl" : "text-2xl md:text-4xl"}`}>
            {name(month)}
          </p>
          {Array.from({ length: 12 }, (_, i) => {
            const [x, y] = polar(176, i * 30 * turn);
            return (
              <button
                key={i}
                type="button"
                aria-pressed={i + 1 === month}
                aria-label={name(i + 1)}
                onClick={() => pick(i + 1)}
                style={{ left: `${x / 4}%`, top: `${y / 4}%` }}
                className="absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-lg font-bold md:h-14 md:w-14 md:text-xl"
              >
                {i + 1}
              </button>
            );
          })}
          {/* The sun: the only part that takes over touch, so the page still scrolls past the dial. */}
          <div
            className={`pointer-events-none absolute inset-0 ${dragging ? "" : "transition-transform duration-500 ease-out-strong motion-reduce:transition-none"}`}
            style={{ transform: `rotate(${shown}deg)` }}
          >
            <div
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDragging(true);
              }}
              onPointerMove={(e) => dragging && follow(e)}
              onPointerUp={() => {
                setDragging(false);
                setAngle(Math.round(shown / 30) * 30);
              }}
              onPointerCancel={() => setDragging(false)}
              style={{ touchAction: "none" }}
              className={`pointer-events-auto select-none absolute left-1/2 top-[6%] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-full bg-white shadow-lg transition-[scale] duration-200 active:cursor-grabbing md:h-18 md:w-18 ${dragging ? "scale-115" : ""}`}
            >
              <span className="text-xl font-bold md:text-2xl" style={{ transform: `rotate(${-shown}deg)` }}>{month}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
