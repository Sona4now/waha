"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import SiteLayout from "@/components/site/SiteLayout";
import { showToast } from "@/components/site/Toast";
import FAQ, { getFAQForDestination } from "@/components/site/FAQ";
import Gallery, { getGalleryForDestination } from "@/components/site/Gallery";
import DestinationCard from "@/components/site/DestinationCard";
import VideoCard from "@/components/site/VideoCard";
import JsonLd from "@/components/site/JsonLd";
import LeadCaptureForm from "@/components/destination/LeadCaptureForm";
import RelatedArticles from "@/components/destination/RelatedArticles";
import { useTranslations } from "@/components/site/LocaleProvider";
import { DESTINATIONS, getDestById, type DestinationFull } from "@/data/siteData";
import { PLACE_PHOTOS } from "@/data/placePhotos";
import { videosByDestination } from "@/data/videos";
import {
  BAHARIYA_SITES,
  DESTINATION_UX,
  FAYOUM_SITES,
  SAFAGA_CENTERS,
  SAFAGA_DISEASES,
  SAFAGA_ELEMENTS,
  SINAI_SITES,
  SIWA_SITES,
  getExperienceRhythm,
  localizeSafagaCenter,
  localizeSafagaDisease,
  localizeSafagaElement,
  localizeTherapeuticSite,
  pickText,
  type LocalText,
  type TherapeuticSite,
} from "@/data/destinationDetails";
import { localizeDestination } from "@/lib/localize";
import { formatMonths } from "@/lib/season";
import { SITE_URL } from "@/lib/siteMeta";
import { breadcrumbSchema, destinationSchema, faqSchema } from "@/lib/structuredData";
import { btnPrimary, sectionTitle, swipeRow, textLink, wrap } from "@/lib/ui";

type Locale = "ar" | "en";

const SITES: Record<string, TherapeuticSite[]> = {
  siwa: SIWA_SITES,
  sinai: SINAI_SITES,
  fayoum: FAYOUM_SITES,
  bahariya: BAHARIYA_SITES,
};

const FAVORITES_KEY = "waaha_favorites";

function readFavorites(): string[] {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function DestinationDetailPage() {
  const { locale } = useTranslations();
  const isEn = locale === "en";
  const id = useParams()?.id as string;
  const rawDest = getDestById(id);

  // Feeds the "recently viewed" list on /destinations.
  useEffect(() => {
    if (!id) return;
    try {
      const list: string[] = JSON.parse(localStorage.getItem("waaha_recent_destinations") || "[]");
      localStorage.setItem(
        "waaha_recent_destinations",
        JSON.stringify([id, ...list.filter((x) => x !== id)].slice(0, 5)),
      );
    } catch {}
  }, [id]);

  if (!rawDest) {
    return (
      <SiteLayout>
        <div className={`${wrap} flex min-h-[80svh] flex-col items-start justify-center gap-6`}>
          <h1 className={sectionTitle}>{isEn ? "We could not find this place" : "المكان ده مش موجود"}</h1>
          <Link href="/destinations" className={btnPrimary}>
            {isEn ? "See all places" : "شوف كل الأماكن"}
          </Link>
        </div>
      </SiteLayout>
    );
  }

  const dest = localizeDestination(rawDest, locale);
  const profile = DESTINATION_UX[dest.id];
  const sites = (SITES[dest.id] ?? []).map((s) => localizeTherapeuticSite(s, locale));
  const gallery = getGalleryForDestination(dest.id);
  const videos = videosByDestination(dest.id);
  const rhythm = getExperienceRhythm(dest.id, locale, []);
  const nearby = DESTINATIONS.filter((d) => d.id !== dest.id)
    .sort((a, b) => shared(b, rawDest) - shared(a, rawDest) || (a.distanceKm ?? 0) - (b.distanceKm ?? 0))
    .slice(0, 3);

  const facts = [
    dest.distanceKm != null && {
      label: isEn ? "From Cairo" : "من القاهرة",
      value: isEn ? `${dest.distanceKm} km` : `${dest.distanceKm} كم`,
    },
    dest.duration && { label: isEn ? "Suggested stay" : "المدة المقترحة", value: dest.duration },
    { label: isEn ? "Best months" : "أحسن شهور", value: formatMonths(dest.bestMonths, locale) },
    dest.difficulty && { label: isEn ? "Effort" : "المجهود", value: dest.difficulty },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <SiteLayout>
      <JsonLd
        data={[
          destinationSchema(dest),
          breadcrumbSchema([
            { name: isEn ? "Home" : "الرئيسية", url: `${SITE_URL}/home` },
            { name: isEn ? "Destinations" : "الوجهات", url: `${SITE_URL}/destinations` },
            { name: dest.name, url: `${SITE_URL}/destination/${dest.id}` },
          ]),
          faqSchema(getFAQForDestination(dest.id)),
        ]}
      />

      <div className="bg-surface text-ink">
        {/* Hero */}
        <section className="relative flex min-h-[78svh] items-end bg-navy text-white">
          <Image
            src={PLACE_PHOTOS[dest.id] ?? dest.image}
            alt={isEn ? `${dest.name}, Egypt` : `${dest.name}، مصر`}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/25 to-navy/45" />
          <div className={`relative ${wrap} pb-12 pt-32 md:pb-16`}>
            <h1 className="font-display text-6xl leading-[1.15] md:text-8xl">{dest.name}</h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/90 md:text-xl">{dest.description}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#ask" className={btnPrimary}>
                {isEn ? `Ask about ${dest.name}` : `اسأل عن ${dest.name}`}
              </a>
              <SaveAndShare id={dest.id} name={dest.name} locale={locale} />
            </div>
          </div>
        </section>

        {/* Facts */}
        <dl className={`${wrap} grid grid-cols-2 gap-x-6 gap-y-8 border-b border-line py-10 md:grid-cols-4`}>
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="text-sm text-muted">{f.label}</dt>
              <dd className="mt-1.5 text-lg font-bold leading-snug md:text-xl">{f.value}</dd>
            </div>
          ))}
        </dl>

        {/* Story */}
        <section className="py-16 md:py-24">
          <div className={wrap}>
            <p className="max-w-4xl text-xl leading-[1.9] md:text-2xl md:leading-[1.9]">
              {dest.longDescription || dest.description}
            </p>
          </div>
        </section>

        {/* Suitability */}
        {profile && (
          <section className="bg-raised py-16 md:py-24">
            <div className={wrap}>
              <h2 className={sectionTitle}>{isEn ? `Is ${dest.name} right for you?` : `${dest.name} مناسبة ليك؟`}</h2>
              <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-12">
                <PlainList title={isEn ? "A good fit for" : "مناسبة لـ"} items={profile.goodFor} locale={locale} />
                <PlainList title={isEn ? "Think twice if" : "فكّر تاني لو"} items={profile.notFor} locale={locale} />
                <PlainList title={isEn ? "Before you go" : "قبل ما تسافر"} items={profile.preparation} locale={locale} />
              </div>
              <p className="mt-12 max-w-3xl border-s-4 border-olive ps-5 leading-loose">
                {pickText(profile.caution, locale)}
              </p>
            </div>
          </section>
        )}

        {/* What people come for */}
        <section className="py-16 md:py-24">
          <div className={wrap}>
            <h2 className={sectionTitle}>{isEn ? "What people come for" : "الناس بتروح ليه؟"}</h2>
            <ul className="mt-8 grid gap-x-12 md:grid-cols-2">
              {dest.benefits.map((b) => (
                <li key={b.text} className="border-t border-line py-5 text-lg leading-relaxed">
                  {b.text}
                </li>
              ))}
            </ul>
            {sites.length > 0 && <SiteExplorer sites={sites} locale={locale} />}
            {dest.id === "safaga" && <SafagaDetails locale={locale} />}
          </div>
        </section>

        {/* Photos */}
        {gallery.length > 0 && (
          <section className="pb-16 md:pb-24">
            <div className={wrap}>
              <h2 className={`${sectionTitle} mb-10`}>{isEn ? `${dest.name} in photos` : `${dest.name} بالصور`}</h2>
              <Gallery images={gallery} />
            </div>
          </section>
        )}

        {/* How a visit unfolds */}
        {rhythm.length > 0 && (
          <section className="bg-raised py-16 md:py-24">
            <div className={wrap}>
              <h2 className={sectionTitle}>{isEn ? "How a visit unfolds" : "الرحلة ماشية إزاي"}</h2>
              <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {rhythm.map((step) => (
                  <li key={step.title} className="border-t-2 border-olive pt-5">
                    <p className="text-sm text-muted">{step.time}</p>
                    <h3 className="mt-1.5 text-xl font-bold">{step.title}</h3>
                    <p className="mt-2 leading-relaxed">{step.description}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* Videos */}
        {videos.length > 0 && (
          <section className="bg-navy py-16 text-white md:py-24">
            <div className={wrap}>
              <h2 className={`${sectionTitle} !text-white`}>{isEn ? `Watch ${dest.name}` : `اتفرّج على ${dest.name}`}</h2>
              <div className={`mt-10 ${swipeRow} sm:grid-cols-2 lg:grid-cols-3`}>
                {videos.slice(0, 6).map((v) => (
                  <VideoCard key={v.id} video={v} />
                ))}
              </div>
              {videos.length > 6 && (
                <Link
                  href="/videos"
                  className="mt-10 inline-block py-2 font-semibold text-olive-light underline decoration-1 underline-offset-8 hover:decoration-2"
                >
                  {isEn ? "All videos" : "كل الفيديوهات"}
                </Link>
              )}
            </div>
          </section>
        )}

        {/* Questions */}
        <section className="py-16 md:py-24">
          <div className={`${wrap} grid gap-8 md:grid-cols-12 md:gap-12`}>
            <h2 className={`${sectionTitle} md:col-span-4`}>{isEn ? "Common questions" : "أسئلة بتتكرر"}</h2>
            <div className="md:col-span-8">
              <FAQ destId={dest.id} items={getFAQForDestination(dest.id)} />
            </div>
          </div>
        </section>

        {/* Ask */}
        <section id="ask" className="scroll-mt-20 bg-raised py-16 md:py-24">
          <div className="mx-auto max-w-3xl px-5 sm:px-6">
            <LeadCaptureForm destinationId={dest.id} destinationName={dest.name} />
          </div>
        </section>

        <RelatedArticles destinationId={dest.id} destinationName={rawDest.name} />

        {/* Other places */}
        <section className="border-t border-line py-16 md:py-24">
          <div className={wrap}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className={sectionTitle}>{isEn ? "Places like it" : "أماكن قريبة منها في الطبع"}</h2>
              <Link href="/destinations" className={textLink}>
                {isEn ? "All places" : "كل الأماكن"}
              </Link>
            </div>
            <div className={`mt-10 ${swipeRow} sm:grid-cols-2 md:grid-cols-3`}>
              {nearby.map((d) => (
                <DestinationCard key={d.id} dest={d} />
              ))}
            </div>
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}

/** How alike two places are: shared treatments, then the same environment. */
function shared(a: DestinationFull, b: DestinationFull) {
  return (
    a.treatments.filter((t) => b.treatments.includes(t)).length * 2 +
    (a.environment === b.environment ? 1 : 0)
  );
}

function PlainList({ title, items, locale }: { title: string; items: LocalText[]; locale: Locale }) {
  return (
    <div>
      <h3 className="text-xl font-bold">{title}</h3>
      <ul className="mt-4">
        {items.map((item) => (
          <li key={item.ar} className="border-t border-ink/15 py-3.5 leading-relaxed">
            {pickText(item, locale)}
          </li>
        ))}
      </ul>
    </div>
  );
}

function SaveAndShare({ id, name, locale }: { id: string; name: string; locale: Locale }) {
  const isEn = locale === "en";
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSaved(readFavorites().includes(id)), 0);
    return () => clearTimeout(t);
  }, [id]);

  function toggleSave() {
    const next = saved ? readFavorites().filter((x) => x !== id) : [...readFavorites(), id];
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
    } catch {}
    setSaved(!saved);
    showToast(
      saved
        ? isEn ? `Removed ${name}` : `شلنا ${name} من المحفوظات`
        : isEn ? `Saved ${name}` : `حفظنا ${name}`,
      saved ? "info" : "success",
    );
  }

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: name, url }).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(url);
    showToast(isEn ? "Link copied" : "اللينك اتنسخ", "success");
  }

  const cls =
    "flex h-13 w-13 items-center justify-center rounded-full border border-white/50 bg-navy/40 text-white transition-colors hover:bg-navy/70";
  return (
    <>
      <button type="button" onClick={toggleSave} aria-pressed={saved} aria-label={isEn ? "Save" : "احفظ"} className={cls}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
        </svg>
      </button>
      <button type="button" onClick={share} aria-label={isEn ? "Share" : "شارك"} className={cls}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13" />
        </svg>
      </button>
    </>
  );
}

function SiteExplorer({ sites, locale }: { sites: TherapeuticSite[]; locale: Locale }) {
  const isEn = locale === "en";
  const [activeId, setActiveId] = useState(sites[0].id);
  const site = sites.find((s) => s.id === activeId) ?? sites[0];

  return (
    <div className="mt-16 md:mt-20">
      <h3 className="font-display text-2xl md:text-4xl">{isEn ? "Places to visit there" : "هتزور إيه هناك"}</h3>
      <div className="mt-8 grid gap-8 md:grid-cols-12 md:gap-12">
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:col-span-4 md:mx-0 md:flex-col md:gap-0 md:overflow-visible md:border-t md:border-line md:px-0">
          {sites.map((s) => {
            const active = s.id === site.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveId(s.id)}
                className={`shrink-0 rounded-full border px-5 py-2.5 text-start font-semibold transition-colors md:rounded-none md:border-0 md:border-b md:border-line md:px-4 md:py-4 ${
                  active
                    ? "border-navy bg-navy text-white"
                    : "border-line text-ink hover:bg-raised"
                }`}
              >
                {s.name}
              </button>
            );
          })}
        </div>

        <div className="md:col-span-8">
          <h4 className="text-2xl font-bold md:text-3xl">{site.name}</h4>
          <p className="mt-1 text-muted">{site.subtitle}</p>
          <dl className="mt-6 grid grid-cols-2 gap-5 border-y border-line py-5 sm:grid-cols-4">
            {site.quickFacts.map((f) => (
              <div key={f.label}>
                <dt className="text-sm text-muted">{f.label}</dt>
                <dd className="mt-1 font-bold">{f.value}</dd>
              </div>
            ))}
          </dl>
          {site.sections.map((sec) => (
            <div key={sec.title} className="mt-8">
              <h5 className="text-lg font-bold">{sec.title}</h5>
              <ul className="mt-2 list-disc space-y-2 ps-5 leading-loose marker:text-olive">
                {sec.content.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          ))}
          {!!site.warnings?.length && <Warning title={isEn ? "Take care" : "خد بالك"} lines={site.warnings} />}
        </div>
      </div>
    </div>
  );
}

function Warning({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div className="mt-8 rounded-2xl bg-[#fbe9d7] p-5 text-[#6b3410] dark:bg-[#3a2413] dark:text-[#f6d9bd]">
      <h5 className="font-bold">{title}</h5>
      <ul className="mt-2 list-disc space-y-1 ps-5 leading-loose">
        {lines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </div>
  );
}

function SafagaDetails({ locale }: { locale: Locale }) {
  const isEn = locale === "en";
  const sub = "font-display text-2xl md:text-4xl";
  return (
    <>
      <h3 className={`${sub} mt-16 md:mt-20`}>{isEn ? "Why this bay is different" : "إيه اللي بيميّز الخليج ده"}</h3>
      <div className="mt-8 grid gap-x-12 gap-y-10 md:grid-cols-2">
        {SAFAGA_ELEMENTS.map((e) => localizeSafagaElement(e, locale)).map((e) => (
          <div key={e.id} className="border-t border-line pt-5">
            <h4 className="text-xl font-bold">{e.name}</h4>
            <ul className="mt-3 list-disc space-y-2 ps-5 leading-loose marker:text-olive">
              {e.content.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <h3 className={`${sub} mt-16 md:mt-20`}>{isEn ? "Conditions people ask about" : "الحالات اللي الناس بتسأل عنها"}</h3>
      <div className="mt-8 grid gap-x-12 gap-y-10 md:grid-cols-2">
        {SAFAGA_DISEASES.map((d) => localizeSafagaDisease(d, locale)).map((d) => (
          <div key={d.name} className="border-t border-line pt-5">
            <h4 className="text-xl font-bold">{d.name}</h4>
            <p className="mt-3 leading-loose">{d.description}</p>
            <p className="mt-2 leading-loose">{d.treatment}</p>
            <Warning title={isEn ? "Ask your doctor first" : "اسأل دكتورك الأول"} lines={[d.warning]} />
          </div>
        ))}
      </div>

      <h3 className={`${sub} mt-16 md:mt-20`}>{isEn ? "Well-known spots" : "أماكن معروفة هناك"}</h3>
      <ul className="mt-6">
        {SAFAGA_CENTERS.map((c) => localizeSafagaCenter(c, locale)).map((c) => (
          <li key={c.name} className="grid gap-1 border-t border-line py-5 md:grid-cols-3">
            <span className="text-lg font-bold">{c.name}</span>
            <span className="leading-relaxed md:col-span-2">{c.desc}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
