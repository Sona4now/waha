"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { Video } from "@/data/videos";
import { bunnyEmbedUrl, bunnyThumbnailUrl, CATEGORY_LABELS } from "@/data/videos";
import { useTranslations } from "@/components/site/LocaleProvider";

interface Props {
  video: Video;
  className?: string;
}

/** Thumbnail and title; opens the player in a dialog. Colours follow the parent. */
export default function VideoCard({ video, className = "" }: Props) {
  const { locale } = useTranslations();
  const isEn = locale === "en";
  const [open, setOpen] = useState(false);

  const title = isEn && video.titleEn ? video.titleEn : video.title;
  const description = isEn && video.descriptionEn ? video.descriptionEn : video.description;
  const category = CATEGORY_LABELS[video.category][isEn ? "en" : "ar"];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        disabled={!video.bunnyId}
        onClick={() => setOpen(true)}
        className={`group block w-full text-start ${className}`}
      >
        <span className="relative block aspect-video overflow-hidden rounded-2xl bg-navy">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={bunnyThumbnailUrl(video)}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <span className="absolute bottom-3 start-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-navy">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M7 4.5v15l12.5-7.5z" />
            </svg>
          </span>
        </span>
        <span className="mt-4 block text-lg font-bold leading-snug">{title}</span>
        <span className="mt-1 block text-sm leading-relaxed opacity-75">
          {video.bunnyId ? category : isEn ? "Coming soon" : "قريباً"}
        </span>
      </button>

      {open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            dir={isEn ? "ltr" : "rtl"}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[150] flex items-center justify-center bg-black/90 p-4"
          >
            <div className="w-full max-w-5xl text-white" onClick={(e) => e.stopPropagation()}>
              <div className="mb-3 flex items-center justify-between gap-4">
                <p className="text-lg font-bold">{title}</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setOpen(false)}
                  className="rounded-full bg-white/15 px-5 py-2.5 text-sm font-semibold hover:bg-white/25"
                >
                  {isEn ? "Close" : "إغلاق"}
                </button>
              </div>
              <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
                <iframe
                  src={bunnyEmbedUrl(video).replace("autoplay=false", "autoplay=true")}
                  title={title}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full border-0"
                />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-white/80">{description}</p>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
