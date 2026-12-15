"use client";

import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "./LocaleProvider";
import { getSeasonLabel } from "@/lib/season";
import { localizeDestination } from "@/lib/localize";
import { PLACE_PHOTOS } from "@/data/placePhotos";
import type { DestinationFull } from "@/data/siteData";

interface Props {
  dest: DestinationFull;
  isRecommended?: boolean;
}

export default function DestinationCard({ dest: rawDest, isRecommended }: Props) {
  const { locale } = useTranslations();
  const isEn = locale === "en";
  const dest = localizeDestination(rawDest, locale);
  const inSeason = getSeasonLabel(dest.bestMonths, dest.okMonths) === "best";
  const tag = isRecommended
    ? isEn ? "Suggested for you" : "مقترحة ليك"
    : inSeason
      ? isEn ? "In season now" : "في موسمها دلوقتي"
      : null;
  const meta = [
    dest.environment,
    dest.distanceKm != null && (isEn ? `${dest.distanceKm} km from Cairo` : `${dest.distanceKm} كم من القاهرة`),
    dest.duration,
  ].filter(Boolean);

  return (
    <Link href={`/destination/${dest.id}`} className="group block text-ink no-underline">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-raised">
        <Image
          src={PLACE_PHOTOS[dest.id] ?? dest.image}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
        {tag && (
          <span className="absolute start-3 top-3 rounded-full bg-white px-3.5 py-1.5 text-sm font-bold text-navy">
            {tag}
          </span>
        )}
      </div>
      <h3 className="mt-5 font-display text-3xl">{dest.name}</h3>
      <p className="mt-1 text-sm text-muted">{meta.join(isEn ? ", " : "، ")}</p>
      <p className="mt-3 line-clamp-2 leading-relaxed">{dest.description}</p>
    </Link>
  );
}
