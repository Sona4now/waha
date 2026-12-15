"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/site/Icon";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";

interface Step {
  time: string;
  icon: string;
  title: string;
  description: string;
}

/** A trail that draws itself between the stops while a marker walks along it. */
export default function JourneyPath({ steps }: { steps: Step[] }) {
  const root = useRef<HTMLOListElement>(null);
  const [trail, setTrail] = useState("");
  const [reached, setReached] = useState(steps.length);

  // The trail goes through the real position of every stop, at any width.
  useEffect(() => {
    const list = root.current;
    if (!list) return;
    const measure = () => {
      const pts = [...list.querySelectorAll<HTMLElement>("[data-stop]")].map((el) => {
        let x = el.offsetWidth / 2, y = el.offsetHeight / 2;
        for (let n: HTMLElement | null = el; n && n !== list; n = n.offsetParent as HTMLElement | null) {
          x += n.offsetLeft;
          y += n.offsetTop;
        }
        return { x, y };
      });
      if (pts.length < 2) return;
      const amp = Math.min(60, list.offsetWidth * 0.05);
      setTrail(
        pts.slice(1).reduce((d, p, i) => {
          const a = pts[i];
          const mid = (p.y - a.y) / 2;
          const bend = Math.abs(p.x - a.x) < 80 ? (i % 2 ? -amp : amp) : 0;
          return `${d} C ${a.x + bend} ${a.y + mid}, ${p.x + bend} ${p.y - mid}, ${p.x} ${p.y}`;
        }, `M ${pts[0].x} ${pts[0].y}`),
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [steps.length]);

  useGSAP(
    () => {
      if (!trail) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top 60%", end: "bottom 60%", scrub: 0.4 }, defaults: { ease: "none", duration: 1 } })
          .fromTo("[data-trail]", { drawSVG: "0%" }, { drawSVG: "100%" }, 0)
          .fromTo("[data-walker]", { autoAlpha: 1 }, { motionPath: { path: trail } }, 0);

        const stops = gsap.utils.toArray<HTMLElement>("[data-stop]");
        const sync = () => setReached(stops.filter((s) => s.getBoundingClientRect().top < window.innerHeight * 0.62).length);
        const st = ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onUpdate: sync, onRefresh: sync });
        return () => {
          st.kill();
          setReached(steps.length);
        };
      });
    },
    { scope: root, dependencies: [trail], revertOnUpdate: true },
  );

  return (
    <ol ref={root} className="relative mt-12 space-y-16 md:mt-20 md:space-y-28">
      <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" fill="none" aria-hidden>
        <path d={trail} stroke="var(--w-line)" strokeWidth="4" strokeDasharray="2 12" strokeLinecap="round" />
        <path data-trail d={trail} stroke="var(--color-olive)" strokeWidth="5" strokeLinecap="round" />
        <g data-walker style={{ visibility: "hidden" }}>
          <circle r="22" fill="var(--color-olive)" fillOpacity=".3" />
          <circle r="9" fill="var(--w-ink)" />
        </g>
      </svg>
      {steps.map((s, i) => {
        const on = i < reached;
        const flip = i % 2 === 1;
        return (
          <li
            key={s.title}
            className={`relative flex items-center gap-5 md:w-[64%] md:gap-8 ${flip ? "md:ms-auto md:flex-row" : "md:flex-row-reverse"} ${flip ? "max-md:ps-6" : ""}`}
          >
            <span
              data-stop
              className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 transition-[transform,background-color,border-color,color] duration-400 ease-out-strong md:h-24 md:w-24 ${
                on ? "scale-100 border-olive bg-olive text-navy" : "scale-90 border-line bg-raised text-muted"
              }`}
            >
              <Icon name={s.icon} size={30} />
            </span>
            <div
              className={`flex-1 transition-[opacity,transform] duration-500 ease-out-strong ${on ? "opacity-100" : "translate-y-4 opacity-40 motion-reduce:translate-y-0"}`}
            >
              <p className="font-semibold text-link">{s.time}</p>
              <h3 className="mt-1 font-display text-3xl leading-[1.3] md:text-4xl">{s.title}</h3>
              <p className="mt-2 max-w-md text-lg leading-relaxed">{s.description}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
