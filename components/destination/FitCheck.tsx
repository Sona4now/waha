"use client";

import { useState } from "react";
import Link from "next/link";
import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from "framer-motion";
import Icon from "@/components/site/Icon";
import { pickText, type DestinationUxProfile } from "@/data/destinationDetails";

interface Props {
  name: string;
  profile: DestinationUxProfile;
  locale: "ar" | "en";
}

interface Answer {
  good: boolean;
  yes: boolean;
}

/** Sort the cards: right means "that's me", left means "not me". The needle follows every answer. */
export default function FitCheck({ name, profile, locale }: Props) {
  const isEn = locale === "en";
  const reduce = useReducedMotion();
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [exit, setExit] = useState({ dir: 1, velocity: 0 });

  // Alternate the two kinds, so the "right" answer is never obvious.
  const cards = profile.goodFor.flatMap((g, i) => [
    { key: g.ar, text: pickText(g, locale), good: true },
    ...(profile.notFor[i] ? [{ key: profile.notFor[i].ar, text: pickText(profile.notFor[i], locale), good: false }] : []),
  ]);
  const at = answers.length;
  const done = at >= cards.length;

  const score = answers.filter((a) => a.good === a.yes).length;
  const conflict = answers.some((a) => !a.good && a.yes);
  const matched = answers.filter((a) => a.good && a.yes).length;
  const state = !done ? "asking" : conflict ? "careful" : matched >= 2 ? "fits" : "maybe";
  // 0 is far left, 1 far right. A conflict keeps the needle out of the green.
  const raw = at === 0 ? 0.5 : 0.5 + ((score - (at - score)) / cards.length) * 0.5;
  const needle = conflict ? Math.min(raw, 0.4) : raw;

  function answer(yes: boolean, velocity = 0) {
    setExit({ dir: yes ? 1 : -1, velocity });
    setAnswers((a) => (a.length < cards.length ? [...a, { good: cards[a.length].good, yes }] : a));
  }

  const result = {
    asking: { title: isEn ? `${at} of ${cards.length} answered` : `جاوبت ${at} من ${cards.length}`, body: pickText(profile.decision, locale) },
    fits: { title: isEn ? `${name} looks right for you` : `${name} شكلها مناسبة ليك`, body: pickText(profile.caution, locale) },
    maybe: {
      title: isEn ? "It could work, but it is not an obvious match" : "ممكن تنفع، بس مش أول اختيار ليك",
      body: isEn ? "Few of these sounded like you. Compare it with another place." : "قليل من الكلام ده كان شبهك. قارنها بمكان تاني.",
    },
    careful: {
      title: isEn ? "Think it over first" : "فكّر فيها الأول",
      body: isEn ? `One of your answers may not suit ${name}. Ask us, or compare it with another place.` : `في حاجة من إجاباتك ممكن ما تناسبش ${name}. اسألنا، أو قارنها بمكان تاني.`,
    },
  }[state];

  return (
    <div className="mt-10 grid items-center gap-12 md:mt-14 lg:grid-cols-2 lg:gap-20">
      <div>
        <div className="relative mx-auto h-[340px] w-full max-w-[420px] md:h-[400px]">
          {done ? (
            <div className="swap-in absolute inset-0 flex flex-col items-center justify-center rounded-[2rem] border-2 border-dashed border-line p-8 text-center">
              <p className="text-2xl font-bold">{isEn ? "That was the last card" : "كده خلصت الكروت"}</p>
              <button type="button" onClick={() => setAnswers([])} className="press mt-5 rounded-full bg-navy px-7 py-3.5 font-bold text-white dark:bg-olive dark:text-navy">
                {isEn ? "Start again" : "ابدأ من الأول"}
              </button>
            </div>
          ) : (
            <AnimatePresence custom={exit} initial={false}>
              {cards
                .slice(at, at + 3)
                .map((c, depth) => (
                  <Card key={c.key} text={c.text} depth={depth} tone={(at + depth) % 3} reduce={!!reduce} isEn={isEn} onAnswer={answer} />
                ))
                .reverse()}
            </AnimatePresence>
          )}
        </div>

        {/* Right is always yes, in both languages, to match the swipe. */}
        <div dir="ltr" className="mt-8 flex items-center justify-center gap-4">
          <button type="button" disabled={done} onClick={() => answer(false)} className="press flex h-16 min-w-32 items-center justify-center gap-2 rounded-full border-2 border-line bg-card px-6 text-lg font-bold disabled:opacity-40">
            {isEn ? "Not me" : "مش أنا"}
          </button>
          <button
            type="button"
            disabled={at === 0}
            onClick={() => setAnswers((a) => a.slice(0, -1))}
            aria-label={isEn ? "Undo" : "رجّع الكارت"}
            className="press flex h-12 w-12 items-center justify-center rounded-full text-muted hover:bg-card disabled:opacity-30"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M3 7v6h6M3 13a9 9 0 1 0 3-7.7L3 8" />
            </svg>
          </button>
          <button type="button" disabled={done} onClick={() => answer(true)} className="press flex h-16 min-w-32 items-center justify-center gap-2 rounded-full bg-olive px-6 text-lg font-bold text-navy disabled:opacity-40">
            {isEn ? "That's me" : "ده أنا"}
          </button>
        </div>
      </div>

      <div aria-live="polite" className="text-center lg:text-start">
        <svg viewBox="0 0 320 178" className="mx-auto w-full max-w-[420px] lg:mx-0" fill="none" aria-hidden>
          <path d="M24 160 A136 136 0 0 1 91 42.5" stroke="#d9795a" strokeWidth="26" />
          <path d="M98 38.6 A136 136 0 0 1 222 38.6" stroke="#e8b04a" strokeWidth="26" />
          <path d="M229 42.5 A136 136 0 0 1 296 160" stroke="var(--color-olive)" strokeWidth="26" />
          <g
            className="transition-transform duration-700 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none"
            style={{ transformOrigin: "160px 160px", transform: `rotate(${(needle - 0.5) * 156}deg)` }}
          >
            <path d="M153 160 L160 52 L167 160Z" fill="var(--w-ink)" />
          </g>
          <circle cx="160" cy="160" r="14" fill="var(--w-ink)" />
        </svg>
        <div key={state} className="swap-in mt-6 min-h-40">
          <p className="font-display text-3xl leading-[1.35] md:text-5xl md:leading-[1.3]">{result.title}</p>
          <p className="mt-3 max-w-lg text-lg leading-relaxed text-muted max-lg:mx-auto">{result.body}</p>
          {done && (
            <Link
              href={state === "fits" ? "#ask" : "/destinations"}
              className="press mt-6 inline-flex rounded-full bg-olive px-8 py-4 font-bold text-navy no-underline"
            >
              {state === "fits" ? (isEn ? `Ask about ${name}` : `اسأل عن ${name}`) : isEn ? "Compare places" : "قارن الأماكن"}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

const TONES = ["bg-navy text-white", "bg-olive text-navy", "bg-[#e8b04a] text-navy"];

function Card({
  text, depth, tone, reduce, isEn, onAnswer,
}: {
  text: string; depth: number; tone: number; reduce: boolean; isEn: boolean;
  onAnswer: (yes: boolean, velocity?: number) => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 300], [-14, 14]);
  const yes = useTransform(x, [30, 110], [0, 1]);
  const no = useTransform(x, [-110, -30], [1, 0]);

  function onDragEnd(_: unknown, info: PanInfo) {
    // Where the throw is heading, not only where the finger let go.
    const landing = info.offset.x + info.velocity.x * 0.2;
    if (Math.abs(landing) > 130) onAnswer(landing > 0, info.velocity.x);
    else animate(x, 0, reduce ? { duration: 0 } : { type: "spring", duration: 0.45, bounce: 0.25, velocity: info.velocity.x });
  }

  return (
    <motion.div
      drag={depth === 0 ? "x" : false}
      dragMomentum={false}
      onDragEnd={onDragEnd}
      style={{ x, rotate: reduce ? 0 : rotate, touchAction: "pan-y", zIndex: 3 - depth }}
      initial={{ scale: 0.86, y: 44, opacity: 0 }}
      animate={{ scale: 1 - depth * 0.06, y: depth * 20, opacity: 1 }}
      exit="gone"
      variants={{
        gone: ({ dir, velocity }: { dir: number; velocity: number }) =>
          reduce
            ? { opacity: 0, transition: { duration: 0.15 } }
            : { x: dir * 560, opacity: 0, transition: { x: { type: "spring", duration: 0.55, bounce: 0, velocity }, opacity: { duration: 0.3, delay: 0.1 } } },
      }}
      transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.45, bounce: 0.15 }}
      aria-hidden={depth > 0}
      className={`absolute inset-x-0 top-0 flex h-[300px] items-center justify-center rounded-[2rem] p-8 text-center shadow-lg select-none md:h-[350px] ${TONES[tone]} ${
        depth === 0 ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"
      }`}
    >
      <p className={`text-3xl font-bold leading-normal text-balance transition-opacity duration-200 md:text-4xl md:leading-[1.5] ${depth ? "opacity-0" : "opacity-100"}`}>{text}</p>
      <motion.span style={{ opacity: yes }} className="absolute left-6 top-6 rounded-full bg-white px-5 py-2 font-bold text-navy" aria-hidden>
        {isEn ? "That's me" : "ده أنا"}
      </motion.span>
      <motion.span style={{ opacity: no }} className="absolute right-6 top-6 rounded-full bg-white px-5 py-2 font-bold text-navy" aria-hidden>
        {isEn ? "Not me" : "مش أنا"}
      </motion.span>
    </motion.div>
  );
}

/** Packing list with a ring that closes as you tick things off. */
export function PackingRing({ profile, locale }: { profile: DestinationUxProfile; locale: "ar" | "en" }) {
  const isEn = locale === "en";
  const [ready, setReady] = useState<string[]>([]);
  const total = profile.preparation.length;
  const all = ready.length === total;
  const LENGTH = 2 * Math.PI * 52;

  return (
    <div className="mt-20 grid items-center gap-8 md:mt-28 md:grid-cols-[auto_1fr] md:gap-16">
      <div className="flex items-center gap-6 md:flex-col md:gap-5 md:text-center">
        <div className="relative h-28 w-28 shrink-0 md:h-48 md:w-48">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" fill="none" aria-hidden>
            <circle cx="60" cy="60" r="52" stroke="var(--w-line)" strokeWidth="12" />
            <circle
              cx="60" cy="60" r="52" stroke="var(--color-olive)" strokeWidth="12" strokeLinecap="round"
              strokeDasharray={LENGTH}
              strokeDashoffset={LENGTH * (1 - ready.length / total)}
              opacity={ready.length ? 1 : 0}
              className="transition-[stroke-dashoffset] duration-600 ease-out-strong motion-reduce:transition-none"
            />
          </svg>
          <span
            className={`absolute inset-5 flex items-center justify-center rounded-full transition-[background-color,transform,color] duration-400 ease-[cubic-bezier(0.34,1.5,0.64,1)] md:inset-9 ${
              all ? "scale-100 bg-olive text-navy" : "scale-90 text-muted"
            }`}
          >
            <Icon name={all ? "check" : "compass"} size={44} />
          </span>
        </div>
        <div aria-live="polite">
          <h3 className="font-display text-3xl leading-[1.35] md:text-4xl">{all ? (isEn ? "Ready to go" : "كده جاهز تسافر") : isEn ? "Before you go" : "قبل ما تسافر"}</h3>
          <p className="mt-1 text-muted">{isEn ? `${ready.length} of ${total} done` : `خلّصت ${ready.length} من ${total}`}</p>
        </div>
      </div>
      <div className="divide-y divide-line border-y border-line">
        {profile.preparation.map((item) => {
          const on = ready.includes(item.ar);
          return (
            <button
              key={item.ar}
              type="button"
              aria-pressed={on}
              onClick={() => setReady((r) => (r.includes(item.ar) ? r.filter((k) => k !== item.ar) : [...r, item.ar]))}
              className="press flex w-full items-center gap-5 py-5 text-start text-xl font-semibold leading-snug md:py-7 md:text-2xl"
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 transition-colors duration-200 ${on ? "border-olive bg-olive" : "border-muted"}`}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M4 12l5 5L20 6" pathLength={1} stroke="var(--color-navy)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1"
                    className={`transition-[stroke-dashoffset,opacity] ease-out-strong ${on ? "opacity-100 duration-300 [stroke-dashoffset:0]" : "opacity-0 duration-150 [stroke-dashoffset:1]"}`}
                  />
                </svg>
              </span>
              <span className={`relative transition-opacity duration-200 ${on ? "opacity-55" : ""}`}>{pickText(item, locale)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
