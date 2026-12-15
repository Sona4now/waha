"use client";

import { useEffect, useRef, useState } from "react";
import Icon, { type IconName } from "@/components/site/Icon";

export interface SectionTab {
  id: string;
  label: string;
  icon: IconName;
}

/** Sticky section links that follow the reader down the page. */
export default function SectionTabs({ tabs, label }: { tabs: SectionTab[]; label: string }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const listRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState({ left: 0, width: 0 });
  const ids = tabs.map((t) => t.id).join(" ");

  useEffect(() => {
    const first = ids.split(" ")[0];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
          // Scrolled back above the first section.
          else if (e.target.id === first && e.boundingClientRect.top > 0) setActive(first);
        }
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    ids.split(" ").forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);

  // One pill slides between the chips; measured again when fonts or the window change its size.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const chip = list.querySelector<HTMLElement>(`[href="#${active}"]`);
      if (chip) setPill({ left: chip.offsetLeft, width: chip.offsetWidth });
    };
    const ro = new ResizeObserver(measure);
    list.querySelectorAll("a").forEach((a) => ro.observe(a));
    return () => ro.disconnect();
  }, [active]);

  // Keep the active chip in view without moving the page itself.
  useEffect(() => {
    const list = listRef.current;
    const chip = list?.querySelector<HTMLElement>(`[href="#${active}"]`);
    if (!list || !chip) return;
    const a = list.getBoundingClientRect();
    const b = chip.getBoundingClientRect();
    list.scrollBy({ left: b.left + b.width / 2 - (a.left + a.width / 2), behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label={label} className="sticky top-[72px] z-40 border-b border-line bg-surface">
      <div
        ref={listRef}
        className="no-scrollbar relative mx-auto flex max-w-[1280px] gap-1.5 overflow-x-auto overscroll-x-contain px-5 py-2.5 sm:px-6"
      >
        <span
          aria-hidden
          className={`absolute left-0 top-2.5 h-11 rounded-full bg-navy transition-[transform,width] duration-350 ease-out-strong motion-reduce:transition-none dark:bg-olive ${pill.width ? "" : "opacity-0"}`}
          style={{ width: pill.width, transform: `translateX(${pill.left}px)` }}
        />
        {tabs.map((t) => {
          const on = t.id === active;
          return (
            <a
              key={t.id}
              href={`#${t.id}`}
              aria-current={on ? "true" : undefined}
              className={`press relative flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[0.95rem] font-semibold no-underline ${
                on ? "text-white dark:text-navy" : "text-muted hover:text-ink"
              }`}
            >
              <Icon name={t.icon} size={18} />
              {t.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
