"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import LanguageSwitcher from "./LanguageSwitcher";
import { useTranslations } from "./LocaleProvider";

const mainLinks = [
  { href: "/destinations", key: "nav.destinations" },
  { href: "/tours", key: "nav.tours" },
  { href: "/map", key: "nav.map" },
  { href: "/videos", key: "nav.videos" },
  { href: "/blog", key: "nav.blog" },
];

const moreLinks = [
  { href: "/therapy-room", key: "nav.therapyRoom" },
  { href: "/calendar", key: "nav.calendar" },
  { href: "/achievements", key: "nav.achievements" },
  { href: "/about", key: "nav.about" },
  { href: "/team", key: "nav.team" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLLIElement>(null);
  const pathname = usePathname();
  const { t, locale } = useTranslations();
  const overHero = pathname === "/home" && !scrolled && !menuOpen;
  const moreActive = moreLinks.some((l) => l.href === pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!moreOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMoreOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [moreOpen]);

  function openSearch() {
    const w = window as unknown as { openSearch?: () => void };
    if (typeof w.openSearch === "function") w.openSearch();
  }

  return (
    <nav
      // `dark` switches every child to its light-on-dark look over the photo.
      className={`fixed top-0 left-0 right-0 z-50 h-[72px] transition-colors duration-300 ${
        overHero ? "dark text-white" : "bg-surface border-b border-line text-ink"
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-2">
        {/* Logo */}
        <Link
          href="/home"
          className="flex items-center gap-2 no-underline flex-shrink-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt=""
            className="h-[42px] md:h-[48px] w-auto object-contain"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/waaha-text.png"
            alt={locale === "en" ? "Waaha" : "واحة"}
            className={`h-[38px] md:h-[42px] w-auto object-contain ${overHero ? "brightness-0 invert" : "dark:brightness-0 dark:invert"}`}
          />
        </Link>

        <ul className="hidden lg:flex items-center gap-1 list-none">
          {mainLinks.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={pathname === l.href ? "page" : undefined}
                className={`block px-3.5 py-2 text-[0.95rem] font-semibold no-underline whitespace-nowrap underline-offset-8 decoration-2 decoration-olive hover:underline ${
                  pathname === l.href ? "underline" : ""
                }`}
              >
                {t(l.key)}
              </Link>
            </li>
          ))}
          <li ref={moreRef} className="relative">
            <button
              type="button"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((v) => !v)}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-[0.95rem] font-semibold underline-offset-8 decoration-2 decoration-olive hover:underline ${
                moreActive ? "underline" : ""
              }`}
            >
              {locale === "en" ? "More" : "المزيد"}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform ${moreOpen ? "rotate-180" : ""}`} aria-hidden>
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            {moreOpen && (
              <div className="absolute top-full start-0 mt-2 w-52 rounded-2xl border border-line bg-surface p-1.5 text-ink shadow-xl">
                {moreLinks.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setMoreOpen(false)}
                    className="block rounded-xl px-4 py-2.5 text-[0.95rem] font-semibold no-underline hover:bg-raised transition-colors"
                  >
                    {t(l.key)}
                  </Link>
                ))}
              </div>
            )}
          </li>
        </ul>

        {/* Right actions */}
        <div className="flex items-center gap-0.5 flex-shrink-0">
          <button
            onClick={openSearch}
            aria-label={t("common.search")}
            className="w-10 h-10 rounded-full flex items-center justify-center"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>

          {/* Theme toggle */}
          <ThemeToggle />

          {/* Language switcher (AR ↔ EN) */}
          <LanguageSwitcher />

          {/* Hamburger */}
          <button
            className="flex lg:hidden flex-col gap-[5px] p-2.5 cursor-pointer bg-transparent border-none"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={t("common.menu")}
            aria-expanded={menuOpen}
          >
            <span
              className={`block w-[22px] h-[2px] bg-current rounded-sm transition-all duration-300 ${
                menuOpen ? "translate-y-[7px] rotate-45" : ""
              }`}
            />
            <span
              className={`block w-[22px] h-[2px] bg-current rounded-sm transition-all duration-300 ${
                menuOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`block w-[22px] h-[2px] bg-current rounded-sm transition-all duration-300 ${
                menuOpen ? "-translate-y-[7px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[72px] max-h-[calc(100dvh-72px)] overflow-y-auto border-b border-line bg-surface px-5 pb-24 pt-2 text-ink">
          {[{ href: "/home", key: "nav.home" }, ...mainLinks, ...moreLinks].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMenuOpen(false)}
              aria-current={pathname === l.href ? "page" : undefined}
              className={`block border-b border-line py-3.5 text-lg font-semibold no-underline last:border-0 ${
                pathname === l.href ? "text-link" : ""
              }`}
            >
              {t(l.key)}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
