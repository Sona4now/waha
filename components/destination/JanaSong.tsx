"use client";

// Part of the temporary Jana page. Plays Elissa's «بدي دوب» (official
// ElissaVEVO upload) in YouTube's own player, starting on the first tap or
// key press anywhere on the page (browsers block sound before that).
// The player is driven by postMessage, so no YouTube script runs on the site.
import { useEffect, useRef, useState } from "react";

const VIDEO_ID = "3u0-pIIvghE";
const ORIGIN = "https://www.youtube-nocookie.com";

export default function JanaSong() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const send = (msg: object) =>
      frame.current?.contentWindow?.postMessage(JSON.stringify(msg), ORIGIN);

    const start = () => {
      send({ event: "command", func: "playVideo", args: [] });
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
    };
    window.addEventListener("pointerdown", start);
    window.addEventListener("keydown", start);

    // Ask the player for its state so the label can say "Now playing".
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== ORIGIN || typeof e.data !== "string") return;
      try {
        const d = JSON.parse(e.data);
        const state = d?.info?.playerState;
        if (typeof state === "number") setPlaying(state === 1);
      } catch {
        /* not a player message */
      }
    };
    window.addEventListener("message", onMessage);
    const listen = setInterval(() => send({ event: "listening" }), 1000);

    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
      window.removeEventListener("message", onMessage);
      clearInterval(listen);
    };
  }, []);

  return (
    <div className="mt-4 flex items-center justify-center gap-3">
      <iframe
        ref={frame}
        title="Baddy Doub, Elissa"
        src={`${ORIGIN}/embed/${VIDEO_ID}?enablejsapi=1&playsinline=1&rel=0`}
        allow="autoplay; encrypted-media; picture-in-picture"
        className="h-[63px] w-[112px] shrink-0 rounded-lg shadow-md"
      />
      <p
        aria-live="polite"
        className="text-start text-[12.5px] font-medium leading-snug text-[#12394d]/75 dark:text-white/75"
      >
        <span className={playing ? "inline-block animate-pulse" : "inline-block"} aria-hidden="true">♪</span>{" "}
        {playing ? (
          <>Now playing<br />Baddy Doub, Elissa</>
        ) : (
          <>Tap anywhere<br />for music</>
        )}
      </p>
    </div>
  );
}
