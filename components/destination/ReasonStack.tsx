"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { sectionTitle, wrap } from "@/lib/ui";

const LOOK = ["bg-navy text-white", "bg-olive text-navy", "bg-[#e8b04a] text-navy", "bg-[#1d5770] text-white"];

/** Reasons land on top of each other like postcards; the ones beneath sink back. */
export default function ReasonStack({ title, reasons, photos }: { title: string; reasons: string[]; photos: string[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const slots = gsap.utils.toArray<HTMLElement>("[data-slot]");
        slots.forEach((slot, i) => {
          const next = slots[i + 1];
          gsap.from(slot.querySelector("[data-photo]"), {
            scale: 1.25,
            ease: "none",
            scrollTrigger: { trigger: slot, start: "top bottom", end: "top 20%", scrub: true },
          });
          if (!next) return;
          gsap.to(slot.querySelector("[data-card]"), {
            scale: 0.92,
            ease: "none",
            scrollTrigger: { trigger: next, start: "top 85%", end: "top 20%", scrub: true },
          });
        });
      });
    },
    { scope: root, dependencies: [reasons.length] },
  );

  return (
    <div ref={root} className={`${wrap} py-16 md:py-24`}>
      <h2 className={sectionTitle}>{title}</h2>
      <ul className="mt-10 md:mt-14">
        {reasons.map((r, i) => (
          <li key={r} data-slot className="sticky mb-6 last:mb-0" style={{ top: 152 + i * 12 }}>
            <div
              data-card
              className={`grid h-[min(62svh,480px)] origin-top grid-rows-[1fr_1.1fr] overflow-hidden rounded-3xl md:grid-cols-[1.1fr_1fr] md:grid-rows-1 ${LOOK[i % LOOK.length]}`}
            >
              <p className="order-2 flex items-center p-6 text-2xl font-bold leading-normal text-balance md:order-1 md:p-14 md:text-4xl md:leading-[1.5]">{r}</p>
              <div className="relative order-1 overflow-hidden md:order-2">
                <div data-photo className="absolute inset-0">
                  <Image src={photos[i % photos.length]} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
