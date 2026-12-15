"use client";

import Link from "next/link";
import { wrap } from "@/lib/ui";

interface Props {
  title: string;
  subtitle?: string;
  breadcrumb?: { label: string; href?: string }[];
}

export default function PageHero({ title, subtitle, breadcrumb }: Props) {
  return (
    <section className="bg-surface pt-[72px] text-ink">
      <div className={`${wrap} pb-8 pt-12 md:pb-12 md:pt-20`}>
        {breadcrumb && (
          <nav className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted">
            {breadcrumb.map((b, i) => (
              <span key={b.label} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden>/</span>}
                {b.href ? (
                  <Link href={b.href} className="text-muted no-underline hover:text-ink hover:underline">
                    {b.label}
                  </Link>
                ) : (
                  <span>{b.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1 className="max-w-4xl font-display text-4xl leading-[1.25] text-balance md:text-6xl">{title}</h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted md:text-xl">{subtitle}</p>
        )}
      </div>
    </section>
  );
}
