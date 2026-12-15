"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { animate, motion, useMotionValue, useReducedMotion, type PanInfo } from "framer-motion";
import Icon from "@/components/site/Icon";
import { SITE_PHOTOS } from "@/data/placePhotos";
import { wrap } from "@/lib/ui";

export interface ExplorerItem {
  id: string;
  name: string;
  subtitle?: string;
  facts?: { label: string; value: string; icon: string }[];
  sections: { title?: string; icon: string; content: string[] }[];
  warnings?: string[];
}

interface Props {
  title: string;
  items: ExplorerItem[];
  fallbackPhoto: string;
  locale: "ar" | "en";
}

/** Full-width photo stage: swipe, use the arrows, or tap a thumbnail to change place. */
export default function SiteExplorer({ title, items, fallbackPhoto, locale }: Props) {
  const isEn = locale === "en";
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [seen, setSeen] = useState<number[]>([0, 1]);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  // Latest position, so taps faster than a render still add up.
  const at = useRef(0);
  const item = items[index];

  function go(next: number) {
    const i = Math.max(0, Math.min(items.length - 1, next));
    at.current = i;
    setIndex(i);
    setSeen((s) => [...new Set([...s, i, i + 1, i - 1])]);
  }

  function onDragEnd(_: unknown, info: PanInfo) {
    // In Arabic the next place sits to the left, so dragging right moves forward.
    const forward = isEn ? -1 : 1;
    if (Math.abs(info.offset.x) > 70 || Math.abs(info.velocity.x) > 400) {
      go(at.current + Math.sign(info.offset.x) * forward);
    }
    animate(x, 0, reduce ? { duration: 0 } : { type: "spring", duration: 0.45, bounce: 0.15, velocity: info.velocity.x });
  }

  useEffect(() => {
    const list = thumbsRef.current;
    const el = list?.children[index] as HTMLElement | undefined;
    if (!list || !el) return;
    const a = list.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    list.scrollBy({ left: b.left + b.width / 2 - (a.left + a.width / 2), behavior: "smooth" });
  }, [index]);

  const arrow = (dir: 1 | -1) => (
    <button
      type="button"
      onClick={() => go(at.current + dir)}
      disabled={index + dir < 0 || index + dir >= items.length}
      aria-label={dir === 1 ? (isEn ? "Next place" : "المكان اللي بعده") : isEn ? "Previous place" : "المكان اللي قبله"}
      className="press flex h-13 w-13 items-center justify-center rounded-full bg-white text-navy disabled:bg-white/25 disabled:text-white/60"
    >
      <Icon name="next" className={(dir === 1) === isEn ? "" : "-scale-x-100"} />
    </button>
  );

  return (
    <section id="places" className="scroll-mt-32 bg-navy text-white">
      <div className="relative h-[78svh] max-h-[760px] min-h-[520px] overflow-hidden">
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.25}
          dragMomentum={false}
          onDragEnd={onDragEnd}
          style={{ x, touchAction: "pan-y" }}
          className="absolute -inset-x-[12%] inset-y-0 cursor-grab active:cursor-grabbing"
        >
          {items.map((it, i) =>
            seen.includes(i) ? (
              // Later places wait folded at the side they come from, so moving on unrolls them and going back rolls them up.
              <div
                key={it.id}
                style={{ clipPath: i <= index ? "inset(0 0 0 0)" : isEn ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }}
                className="pointer-events-none absolute inset-0 overflow-hidden transition-[clip-path] duration-600 ease-in-out-strong motion-reduce:transition-none"
              >
                <Image
                  src={SITE_PHOTOS[it.id] ?? fallbackPhoto}
                  alt=""
                  fill
                  draggable={false}
                  sizes="100vw"
                  className={`object-cover transition-transform duration-[900ms] ease-out-strong motion-reduce:transition-none ${
                    i === index ? "scale-100" : "scale-115"
                  }`}
                />
              </div>
            ) : null,
          )}
        </motion.div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy from-5% via-navy/35 to-navy/60" />

        <div className={`pointer-events-none relative ${wrap} flex h-full flex-col justify-between pb-24 pt-10 md:py-14`}>
          <div className="flex items-start justify-between gap-4">
            <h2 className="font-display text-3xl leading-[1.25] md:text-5xl">{title}</h2>
            <p className="mt-2 shrink-0 text-lg font-semibold tabular-nums">
              {isEn ? `${index + 1} of ${items.length}` : `${index + 1} من ${items.length}`}
            </p>
          </div>
          <div className="flex items-end justify-between gap-6">
            <div key={item.id} className="swap-in" aria-live="polite">
              <h3 className="font-display text-5xl leading-[1.15] md:text-7xl">{item.name}</h3>
              {item.subtitle && <p className="mt-3 text-lg text-white/90 md:text-xl">{item.subtitle}</p>}
            </div>
            <div className="pointer-events-auto flex shrink-0 gap-2">
              {arrow(-1)}
              {arrow(1)}
            </div>
          </div>
        </div>
      </div>

      <div className={`${wrap} pb-16 md:pb-24`}>
        <div ref={thumbsRef} className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto overscroll-x-contain px-5 py-5 sm:-mx-6 sm:px-6">
          {items.map((it, i) => {
            const on = i === index;
            return (
              <button
                key={it.id}
                type="button"
                aria-pressed={on}
                onClick={() => go(i)}
                className="press w-36 shrink-0 text-start md:w-44"
              >
                <span
                  className={`relative block h-20 overflow-hidden rounded-xl outline-3 outline-offset-2 transition-[outline-color,opacity] duration-200 md:h-24 ${
                    on ? "outline-olive opacity-100" : "outline-transparent opacity-65 hover:opacity-100"
                  }`}
                >
                  <Image src={SITE_PHOTOS[it.id] ?? fallbackPhoto} alt="" fill sizes="176px" className="object-cover" />
                </span>
                <span className={`mt-3 block text-sm font-semibold leading-snug ${on ? "text-white" : "text-white/75"}`}>{it.name}</span>
              </button>
            );
          })}
        </div>

        <div key={item.id} className="swap-in mt-4">
          {!!item.facts?.length && (
            <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {item.facts.map((f) => (
                <div key={f.label} className="flex items-center gap-4 rounded-2xl bg-white/10 p-4">
                  <Icon name={f.icon} size={26} className="text-olive-light" />
                  <div>
                    <dt className="text-sm text-white/75">{f.label}</dt>
                    <dd className="mt-0.5 font-bold leading-snug">{f.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          )}
          <SiteDetails key={item.id} item={item} isEn={isEn} />
        </div>
      </div>
    </section>
  );
}

/** One topic at a time, in large type; warnings always stay in view. */
function SiteDetails({ item, isEn }: { item: ExplorerItem; isEn: boolean }) {
  const [open, setOpen] = useState(0);
  const section = item.sections[open];
  const titled = item.sections.length > 1 && item.sections.every((s) => s.title);
  return (
    <div className="mt-8 md:mt-12">
      {titled && (
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
          {item.sections.map((s, i) => (
            <button
              key={s.title}
              type="button"
              aria-pressed={i === open}
              onClick={() => setOpen(i)}
              className={`press flex h-14 shrink-0 items-center gap-3 rounded-full px-6 text-lg font-bold ${i === open ? "bg-olive text-navy" : "bg-white/10 hover:bg-white/20"}`}
            >
              <Icon name={s.icon} />
              {s.title}
            </button>
          ))}
        </div>
      )}
      <div className={`mt-8 grid gap-8 ${item.warnings?.length ? "lg:grid-cols-[1.6fr_1fr] lg:gap-14" : ""}`}>
        <ul key={open} className="space-y-5 md:min-h-60">
          {(titled ? section.content : item.sections.flatMap((s) => s.content)).map((line, i) => (
            <li key={line} style={{ "--delay": `${[0, 50, 90, 120][i] ?? 140}ms` } as React.CSSProperties} className="swap-in flex gap-4 text-xl font-semibold leading-relaxed [transition-delay:var(--delay)] md:text-2xl md:leading-relaxed">
              <span className="mt-[0.7em] h-2.5 w-2.5 shrink-0 rounded-full bg-olive" aria-hidden />
              {line}
            </li>
          ))}
        </ul>
        {!!item.warnings?.length && (
          <div className="self-start rounded-3xl bg-[#e8b04a] p-7 text-navy">
            <div className="flex items-center gap-3">
              <Icon name="alert" size={28} />
              <h4 className="text-xl font-bold">{isEn ? "Take care" : "خد بالك"}</h4>
            </div>
            <ul className="mt-4 space-y-2.5 text-lg font-semibold leading-relaxed">
              {item.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
