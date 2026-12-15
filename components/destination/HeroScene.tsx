"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import Icon from "@/components/site/Icon";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { wrap } from "@/lib/ui";

interface Props {
  name: string;
  description: string;
  photo: string;
  alt: string;
  distanceKm?: number;
  facts: { icon: string; label: string; value: string }[];
  locale: "ar" | "en";
  children: ReactNode;
}

const ARC = "M20 130 C 260 10, 620 10, 980 96";

/** Full-screen photo that pulls away on scroll, then the road from Cairo draws itself. */
export default function HeroScene({ name, description, photo, alt, distanceKm, facts, locale, children }: Props) {
  const isEn = locale === "en";
  const root = useRef<HTMLDivElement>(null);
  const long = name.length > 8;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true }, defaults: { ease: "none" } })
          .to("[data-photo]", { yPercent: 14, scale: 1.12 }, 0)
          .to("[data-title]", { yPercent: -35 }, 0)
          .to("[data-copy]", { yPercent: -20, autoAlpha: 0 }, 0);

        if (distanceKm == null) return;
        const km = { n: 0 };
        const out = root.current?.querySelector("[data-km]");
        gsap
          .timeline({ scrollTrigger: { trigger: "[data-route]", start: "top 88%", once: true }, defaults: { duration: 1.6, ease: "power2.inOut" } })
          .from("[data-arc]", { drawSVG: 0 }, 0)
          .fromTo("[data-traveller]", { x: 20, y: 130 }, { motionPath: { path: ARC } }, 0)
          .to(km, { n: distanceKm, onUpdate: () => { if (out) out.textContent = String(Math.round(km.n)); } }, 0)
          .from("[data-arrive]", { autoAlpha: 0, scale: 0.9, duration: 0.45, ease: "back.out(1.6)" }, 1.35);
      });
    },
    { scope: root, dependencies: [distanceKm] },
  );

  return (
    <div ref={root} className="bg-navy text-white">
      <section data-hero className="relative flex h-[100svh] min-h-[600px] items-end overflow-clip">
        <div data-photo className="absolute inset-0 will-change-transform">
          <Image src={photo} alt={alt} fill priority sizes="100vw" className="hero-settle object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/20 to-navy/40" />
        <div className={`relative ${wrap} pb-28 md:pb-16`}>
          <div data-title>
            <h1
              className={`hero-wipe font-display leading-[1.3] ${
                long ? "text-[clamp(3rem,12.5vw,11rem)]" : isEn ? "text-[clamp(4.5rem,20vw,16rem)]" : "text-[clamp(6.5rem,23vw,19rem)]"
              }`}
            >
              {name}
            </h1>
          </div>
          <div data-copy className="flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
            <p style={{ "--delay": "380ms" } as React.CSSProperties} className="hero-rise max-w-xl text-lg leading-relaxed md:text-2xl md:leading-relaxed">
              {description}
            </p>
            <div style={{ "--delay": "460ms" } as React.CSSProperties} className="hero-rise flex flex-wrap items-center gap-3">
              {children}
            </div>
          </div>
        </div>
      </section>

      <div data-route className={`${wrap} pb-14 pt-6 md:pb-20`}>
        {distanceKm != null && (
          <div className="grid grid-cols-[auto_1fr_auto] items-end gap-4 md:gap-8">
            <p className="pb-1 text-lg font-bold md:text-3xl">{isEn ? "Cairo" : "القاهرة"}</p>
            <div className="relative">
              <p className="absolute inset-x-0 -bottom-1 text-center text-lg font-bold tabular-nums md:bottom-0 md:text-4xl">
                <span data-km>{distanceKm}</span> {isEn ? "km" : "كم"}
              </p>
              <svg viewBox="0 0 1000 150" className={`w-full overflow-visible ${isEn ? "" : "-scale-x-100"}`} fill="none" aria-hidden>
                <path d={ARC} stroke="currentColor" strokeOpacity=".25" strokeWidth="3" strokeDasharray="2 14" strokeLinecap="round" />
                <path data-arc d={ARC} stroke="var(--color-olive)" strokeWidth="6" strokeLinecap="round" />
                <circle cx="20" cy="130" r="10" fill="currentColor" />
                <circle data-traveller r="15" fill="var(--color-olive-light)" stroke="var(--color-navy)" strokeWidth="5" transform="translate(980 96)" />
              </svg>
            </div>
            <p data-arrive className="pb-1 text-lg font-bold text-olive-light md:text-3xl">{name}</p>
          </div>
        )}
        <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-6 md:mt-14 md:justify-between">
          {facts.map((f) => (
            <div key={f.label} className="flex items-center gap-4">
              <Icon name={f.icon} size={30} className="text-olive-light" />
              <div>
                <dt className="text-sm text-white/75">{f.label}</dt>
                <dd className="text-lg font-bold md:text-xl">{f.value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
