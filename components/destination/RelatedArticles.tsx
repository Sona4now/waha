"use client";

import Image from "next/image";
import Link from "next/link";
import { sectionTitle, swipeRow, wrap } from "@/lib/ui";
import { BLOG_POSTS, type BlogPost } from "@/data/siteData";
import { localizeBlogPost } from "@/lib/localize";
import { useTranslations } from "@/components/site/LocaleProvider";
import type { Locale } from "@/lib/i18n";

interface Props {
  destinationId: string;
  destinationName: string;
}

/**
 * Surface blog articles that mention this destination.
 *
 * Two SEO wins from this:
 *   1. Internal anchor distribution — destination pages now receive
 *      links from every article that talks about them, lifting their
 *      crawl priority and topical authority.
 *   2. Dwell-time boost — a user who lands on the destination page can
 *      keep reading in-context, which pushes ranking signals up.
 */
function findArticlesAboutDestination(
  destinationId: string,
  destinationName: string,
): BlogPost[] {
  const nameLower = destinationName.toLowerCase();
  const idLower = destinationId.toLowerCase();

  const scored = BLOG_POSTS.map((post) => {
    const haystack = (
      post.title +
      " " +
      post.excerpt +
      " " +
      (post.content?.flatMap((s) => s.paragraphs).join(" ") ?? "")
    ).toLowerCase();

    let score = 0;
    if (post.title.toLowerCase().includes(nameLower)) score += 5;
    if (post.id.includes(idLower)) score += 4; // e.g. "siwa-sulfur-springs"
    if (haystack.includes(nameLower)) score += 1;
    return { post, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((x) => x.post);
}

function fmtDate(iso: string, locale: Locale): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const monthsAr = [
    "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
  ];
  const monthsEn = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const months = locale === "en" ? monthsEn : monthsAr;
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export default function RelatedArticles({
  destinationId,
  destinationName,
}: Props) {
  const { locale } = useTranslations();
  // Find candidates against canonical AR data, then localize each post
  // before rendering so titles/excerpts/categories render in the active
  // locale.
  const articles = findArticlesAboutDestination(
    destinationId,
    destinationName,
  ).map((p) => localizeBlogPost(p, locale));

  if (articles.length === 0) return null;

  return (
    <section className="py-16 md:py-24">
      <div className={wrap}>
        <h2 className={sectionTitle}>{locale === "en" ? "Read more" : "اقرا أكتر"}</h2>
        <div className={`mt-10 ${swipeRow} sm:grid-cols-2 md:grid-cols-3`}>
          {articles.map((post) => (
            <Link key={post.id} href={`/blog/${post.id}`} className="group block text-ink no-underline">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-raised">
                <Image
                  src={post.image}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <h3 className="mt-4 text-xl font-bold leading-snug">{post.title}</h3>
              <p className="mt-2 text-sm text-muted">
                {fmtDate(post.date, locale)}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
