"use client";

import { useState } from "react";
import Image from "next/image";
import Icon from "@/components/site/Icon";

interface Props {
  items: { icon: string; text: string }[];
  photos: string[];
}

/** Four photo doors: the one you point at or tap opens, the rest fold to a strip. */
export default function BenefitPanels({ items, photos }: Props) {
  const [open, setOpen] = useState(0);
  return (
    <div className="flex h-[640px] flex-col gap-2.5 md:h-[560px] md:flex-row md:gap-3">
      {items.map((b, i) => {
        const on = i === open;
        return (
          <button
            key={b.text}
            type="button"
            aria-pressed={on}
            aria-label={b.text}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
            onFocus={() => setOpen(i)}
            onClick={() => setOpen(i)}
            className={`relative min-h-0 min-w-0 basis-0 overflow-hidden rounded-3xl bg-navy text-start text-white transition-[flex-grow] duration-600 ease-out-strong motion-reduce:transition-none ${
              on ? "grow-[4.2]" : "grow"
            }`}
          >
            <span className="absolute inset-y-0 start-1/2 w-[max(100%,760px)] -translate-x-1/2 rtl:translate-x-1/2">
              <Image
                src={photos[i % photos.length]}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 760px"
                className={`object-cover transition-transform duration-700 ease-out-strong motion-reduce:transition-none ${on ? "scale-100" : "scale-110"}`}
              />
            </span>
            <span className={`absolute inset-0 bg-navy transition-opacity duration-400 ${on ? "opacity-0" : "opacity-60"}`} />
            <span className="absolute inset-0 bg-gradient-to-t from-navy via-navy/20 to-transparent" />
            <span className="absolute bottom-4 start-4 flex h-14 w-14 items-center justify-center rounded-full bg-olive text-navy md:bottom-6 md:start-6">
              <Icon name={b.icon} size={26} />
            </span>
            {/* Fixed width, so the line never re-wraps while the door moves. */}
            <span
              className={`absolute bottom-4 start-22 flex min-h-14 w-[calc(100vw-9.5rem)] md:w-[400px] items-center text-lg font-bold leading-snug transition-[opacity,transform] ease-out-strong md:bottom-6 md:start-25 md:text-2xl md:leading-snug ${
                on ? "opacity-100 delay-150 duration-400" : "translate-y-3 opacity-0 duration-150 max-md:translate-y-0 max-md:opacity-100 max-md:text-base"
              }`}
            >
              {b.text}
            </span>
          </button>
        );
      })}
    </div>
  );
}
