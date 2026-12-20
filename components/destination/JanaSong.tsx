"use client";

// Part of the temporary Jana page: play/pause control for the song.
// The <audio> element (public/jana/rouhi.mp3, Amr Diab «روحي مرتاحالك»
// clip) lives in JanaNote, which starts it when the blur is tapped.

export default function JanaSong({
  playing,
  onToggle,
}: {
  playing: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="mt-4 flex items-center justify-center gap-3">
      <button
        type="button"
        onClick={onToggle}
        aria-label={playing ? "Pause music" : "Play music"}
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#fd5949] via-[#d6249f] to-[#285AEB] text-white shadow-md transition-transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d6249f]"
      >
        {playing ? (
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
            <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
          </svg>
        )}
      </button>
      <p
        aria-live="polite"
        className="text-start text-[12.5px] font-medium leading-snug text-[#12394d]/75 dark:text-white/75"
      >
        {playing ? "Now playing" : "Paused"}
        <br />
        <bdi lang="ar">روحي مرتاحالك</bdi>, Amr Diab
      </p>
      {playing && (
        <span className="flex h-5 items-end gap-[3px]" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="w-[3px] rounded-full bg-[#d6249f] motion-safe:animate-[janaBar_0.9s_ease-in-out_infinite]"
              style={{ height: "40%", animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </span>
      )}
    </div>
  );
}
