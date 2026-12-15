"use client";

import { useState } from "react";
import { bunnyEmbedUrl, bunnyThumbnailUrl, CATEGORY_LABELS, type Video } from "@/data/videos";

/** One big screen and a playlist; picking a film wipes it onto the screen. */
export default function VideoStage({ videos, locale }: { videos: Video[]; locale: "ar" | "en" }) {
  const isEn = locale === "en";
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const title = (v: Video) => (isEn && v.titleEn) || v.title;
  const now = videos[at];
  const hidden = isEn ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";

  return (
    <div className={`mt-10 grid gap-6 lg:gap-8 ${videos.length > 1 ? "lg:grid-cols-[1fr_360px]" : ""}`}>
      <div>
        <div className="relative aspect-video overflow-hidden rounded-3xl bg-black">
          {playing && now.bunnyId ? (
            <iframe
              key={now.id}
              src={bunnyEmbedUrl(now).replace("autoplay=false", "autoplay=true")}
              title={title(now)}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="absolute inset-0 h-full w-full border-0"
            />
          ) : (
            <button
              type="button"
              disabled={!now.bunnyId}
              onClick={() => setPlaying(true)}
              aria-label={isEn ? `Play ${title(now)}` : `شغّل ${title(now)}`}
              className="group absolute inset-0"
            >
              {videos.map((v, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={v.id}
                  src={bunnyThumbnailUrl(v)}
                  alt=""
                  loading="lazy"
                  style={{ clipPath: i <= at ? "inset(0 0 0 0)" : hidden }}
                  className="absolute inset-0 h-full w-full object-cover transition-[clip-path] duration-500 ease-in-out-strong motion-reduce:transition-none"
                />
              ))}
              <span className="absolute inset-0 m-auto flex h-20 w-20 items-center justify-center md:h-28 md:w-28">
                <span className="pulse-ring absolute inset-0 rounded-full bg-white/50" />
                <span className="relative flex h-full w-full items-center justify-center rounded-full bg-white text-navy transition-transform duration-200 ease-out-strong group-hover:scale-106 group-active:scale-95">
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 4.5v15l12.5-7.5z" /></svg>
                </span>
              </span>
            </button>
          )}
        </div>
        <div key={now.id} className="swap-in mt-5">
          <h3 className="text-2xl font-bold leading-snug md:text-3xl">{title(now)}</h3>
          <p className="mt-2 max-w-2xl leading-relaxed text-white/80">{(isEn && now.descriptionEn) || now.description}</p>
        </div>
      </div>

      {videos.length > 1 && (
        <ul className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto overscroll-x-contain px-5 lg:mx-0 lg:max-h-[560px] lg:flex-col lg:overflow-y-auto lg:px-0">
          {videos.map((v, i) => {
            const on = i === at;
            return (
              <li key={v.id} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setAt(i);
                    setPlaying(false);
                  }}
                  className={`press w-48 rounded-2xl p-2 text-start lg:flex lg:w-full lg:items-center lg:gap-4 ${on ? "bg-white text-navy" : "hover:bg-white/10"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={bunnyThumbnailUrl(v)} alt="" loading="lazy" className="aspect-video w-full rounded-xl object-cover lg:w-32 lg:shrink-0" />
                  <span className="block px-1 pb-1 pt-2 lg:p-0">
                    <span className="line-clamp-2 font-bold leading-snug">{title(v)}</span>
                    <span className="mt-0.5 block text-sm opacity-75">{v.bunnyId ? CATEGORY_LABELS[v.category][locale] : isEn ? "Coming soon" : "قريباً"}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
