/** Shared class strings so every page uses the same wrap, titles and buttons. */
export const wrap = "mx-auto w-full max-w-[1280px] px-5 sm:px-6";

export const sectionTitle =
  "font-display text-3xl md:text-5xl leading-[1.25] text-ink text-balance";

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-full bg-olive px-8 py-4 text-base font-bold text-navy no-underline transition-colors hover:bg-olive-light active:scale-[0.98]";

export const btnQuiet =
  "inline-flex items-center justify-center gap-2 rounded-full border border-line px-6 py-3 text-base font-semibold text-ink no-underline transition-colors hover:bg-raised";

export const textLink =
  "py-2 font-semibold text-link underline underline-offset-8 decoration-1 hover:decoration-2";

/** Three-up grid that becomes a swipeable row on phones. */
export const swipeRow =
  "no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 *:w-[80%] *:shrink-0 *:snap-start sm:mx-0 sm:grid sm:gap-x-6 sm:gap-y-10 sm:overflow-visible sm:px-0 sm:*:w-auto";
