"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";
import { wrap } from "@/lib/ui";

interface Props {
  text: string;
  features: string[];
  rows: { label: string; value: string }[];
  stats: { label: string; value: string }[];
  locale: "ar" | "en";
}

/** The story lights up word by word; its features then cross the screen in large type. */
export default function StoryScroll({ text, features, rows, stats, locale }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // Words only: splitting Arabic into letters would break the joined script.
        const split = SplitText.create("[data-story]", { type: "words", tag: "span", aria: "none" });
        gsap.from(split.words, {
          opacity: 0.22,
          stagger: 0.5,
          ease: "none",
          scrollTrigger: { trigger: "[data-story]", start: "top 72%", end: "bottom 52%", scrub: 0.3 },
        });

        const track = root.current?.querySelector<HTMLElement>("[data-ribbon]");
        if (track) {
          const travel = () => Math.max(0, track.scrollWidth - window.innerWidth);
          const forward = getComputedStyle(track).direction === "rtl" ? 1 : -1;
          gsap.fromTo(
            track,
            { x: 0 },
            {
              x: () => travel() * forward,
              ease: "none",
              scrollTrigger: { trigger: track, start: "top 85%", end: "bottom 15%", scrub: 0.4, invalidateOnRefresh: true },
            },
          );
        }

        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const target = Number(el.dataset.count);
          const v = { n: 0 };
          gsap.to(v, {
            n: target,
            duration: 1.4,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
            onUpdate: () => { el.textContent = Math.round(v.n).toLocaleString("en-US"); },
          });
        });
      });
    },
    { scope: root, dependencies: [text, locale], revertOnUpdate: true },
  );

  return (
    <div ref={root}>
      <div className={`${wrap} py-20 md:py-32`}>
        <p data-story className="max-w-5xl text-2xl font-semibold leading-[1.9] md:text-4xl md:leading-[1.8]">{text}</p>
        <dl className="mt-14 grid gap-x-10 gap-y-7 border-t border-line pt-8 md:mt-20 md:grid-cols-3">
          {rows.map((r) => (
            <div key={r.label}>
              <dt className="text-muted">{r.label}</dt>
              <dd className="mt-1 text-2xl font-bold leading-snug">{r.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {features.length > 0 && (
        <div className="overflow-clip bg-olive py-8 text-navy motion-reduce:overflow-x-auto md:py-12">
          <ul data-ribbon className="flex w-max items-center gap-10 px-6 md:gap-16 md:px-16">
            {features.map((f) => (
              <li key={f} className="whitespace-nowrap font-display text-5xl leading-[1.4] md:text-8xl md:leading-[1.4]">{f}</li>
            ))}
          </ul>
        </div>
      )}

      {stats.length > 0 && (
        <dl className={`${wrap} grid grid-cols-2 gap-x-4 gap-y-10 pt-16 md:grid-cols-3 md:pt-24`}>
          {stats.map((s) => {
            const [, num = "", unit = ""] = s.value.match(/^([\d,]+)\s*(.*)$/) ?? [];
            return (
              <div key={s.label}>
                <dd className="font-display text-4xl leading-[1.2] tabular-nums md:text-7xl">
                  <span data-count={num.replace(/,/g, "")}>{num}</span>
                  {unit && <span className="block text-lg md:ms-2 md:inline md:text-2xl">{unit}</span>}
                </dd>
                <dt className="mt-1 text-lg text-muted">{s.label}</dt>
              </div>
            );
          })}
        </dl>
      )}
    </div>
  );
}
