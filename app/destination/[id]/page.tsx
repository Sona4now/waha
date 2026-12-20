"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import SiteLayout from "@/components/site/SiteLayout";
import { showToast } from "@/components/site/Toast";
import { getFAQForDestination, getLocalFAQ } from "@/components/site/FAQ";
import Gallery, { getGalleryForDestination } from "@/components/site/Gallery";
import DestinationCard from "@/components/site/DestinationCard";
import Icon from "@/components/site/Icon";
import JsonLd from "@/components/site/JsonLd";
import AskThread from "@/components/destination/AskThread";
import BenefitPanels from "@/components/destination/BenefitPanels";
import FitCheck, { PackingRing } from "@/components/destination/FitCheck";
import HeroScene from "@/components/destination/HeroScene";
import JourneyPath from "@/components/destination/JourneyPath";
import ReasonStack from "@/components/destination/ReasonStack";
import StoryScroll from "@/components/destination/StoryScroll";
import VideoStage from "@/components/destination/VideoStage";
import { ScrollTrigger } from "@/lib/gsap";
import SeasonPicker from "@/components/destination/SeasonPicker";
import SectionTabs, { type SectionTab } from "@/components/destination/SectionTabs";
import SiteExplorer, { type ExplorerItem } from "@/components/destination/SiteExplorer";
import LeadCaptureForm from "@/components/destination/LeadCaptureForm";
import FromJourney from "@/components/destination/FromJourney";
import JanaNote from "@/components/destination/JanaNote";
import RelatedArticles from "@/components/destination/RelatedArticles";
import { useTranslations } from "@/components/site/LocaleProvider";
import { DESTINATIONS, getDestById, type DestinationFull } from "@/data/siteData";
import { PLACE_PHOTOS, TEXT_PHOTOS } from "@/data/placePhotos";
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
  localizeSiwaQuickStat,
  localizeTherapeuticSite,
  SIWA_QUICK_STATS,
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

/** Reasons that rest on claims still waiting for a source (Safaga: WHO recognition, cure rates). */
const UNSOURCED_REASONS: Record<string, number[]> = { safaga: [0, 1, 2] };

const FAVORITES_KEY = "waaha_favorites";

function readFavorites(): string[] {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function DestinationDetailPage() {
  const id = useParams()?.id as string;
  if (id === "safaga") return <JanaNote />; // temporary joke, see JanaNote.tsx
  return <DestinationDetailContent />;
}

function DestinationDetailContent() {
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

  // Opening a panel changes the page height, so the scroll scenes below it must measure again.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let height = document.body.offsetHeight;
    const ro = new ResizeObserver(() => {
      if (Math.abs(document.body.offsetHeight - height) < 2) return;
      height = document.body.offsetHeight;
      clearTimeout(timer);
      timer = setTimeout(() => ScrollTrigger.refresh(true), 250);
    });
    ro.observe(document.body);
    return () => {
      clearTimeout(timer);
      ro.disconnect();
    };
  }, []);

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

  const photo = PLACE_PHOTOS[dest.id] ?? dest.image;
  const photosFor = (kind: "benefits" | "reasons") => {
    const urls = (TEXT_PHOTOS[dest.id]?.[kind] ?? []).map((i) => gallery[i]?.url).filter(Boolean);
    return urls.length ? urls : [photo];
  };
  const reasons = dest.reasons.filter((_, i) => !UNSOURCED_REASONS[dest.id]?.includes(i));
  const explorer: ExplorerItem[] =
    dest.id === "safaga"
      ? SAFAGA_ELEMENTS.map((e) => localizeSafagaElement(e, locale)).map((e) => ({
          id: e.id,
          name: e.name,
          sections: e.content.map((line) => ({ icon: e.icon, content: [line] })),
        }))
      : sites.map((s) => ({
          id: s.id,
          name: s.name,
          subtitle: s.subtitle,
          facts: s.quickFacts,
          sections: s.sections,
          warnings: s.warnings,
        }));

  const facts = [
    dest.duration && { icon: "clock", label: isEn ? "Suggested stay" : "المدة المقترحة", value: dest.duration },
    { icon: "calendar", label: isEn ? "Best months" : "أحسن شهور", value: formatMonths(dest.bestMonths, locale) },
    dest.difficulty && { icon: "mountain", label: isEn ? "Effort" : "المجهود", value: dest.difficulty },
  ].filter(Boolean) as { icon: string; label: string; value: string }[];

  const tabs = [
    { id: "about", icon: "leaf", label: isEn ? "About" : "نبذة" },
    profile && { id: "fit", icon: "check", label: isEn ? "Right for you?" : "تناسبك؟" },
    explorer.length > 0 && {
      id: "places",
      icon: "map",
      label: dest.id === "safaga" ? (isEn ? "Elements" : "العناصر") : isEn ? "Sites" : "هتزور إيه",
    },
    { id: "season", icon: "sun", label: isEn ? "When to go" : "تروح إمتى" },
    { id: "plan", icon: "compass", label: isEn ? "The visit" : "الرحلة" },
    gallery.length > 0 && { id: "photos", icon: "star", label: isEn ? "Photos" : "الصور" },
    videos.length > 0 && { id: "videos", icon: "next", label: isEn ? "Videos" : "فيديوهات" },
    { id: "faq", icon: "message", label: isEn ? "Questions" : "أسئلة" },
  ].filter(Boolean) as SectionTab[];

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
        <HeroScene
          key={dest.id}
          name={dest.name}
          description={dest.description}
          photo={photo}
          alt={isEn ? `${dest.name}, Egypt` : `${dest.name}، مصر`}
          distanceKm={dest.distanceKm}
          facts={facts}
          locale={locale}
        >
          <FromJourney id={dest.id} locale={locale} />
          <a href="#ask" className={btnPrimary}>
            {isEn ? `Ask about ${dest.name}` : `اسأل عن ${dest.name}`}
          </a>
          <SaveAndShare id={dest.id} name={dest.name} locale={locale} />
        </HeroScene>

        <div className="relative">
          <SectionTabs tabs={tabs} label={isEn ? "On this page" : "في الصفحة دي"} />

          {/* About */}
          <section id="about" className="scroll-mt-32">
            <StoryScroll
              text={dest.longDescription || dest.description}
              features={dest.features ?? []}
              rows={[
                { label: isEn ? "People come for" : "الناس بتروحها عشان", value: dest.treatments.join(isEn ? ", " : "، ") },
                ...(dest.audience ? [{ label: isEn ? "Popular with" : "بيحبها", value: dest.audience.split(" · ").join(isEn ? ", " : "، ") }] : []),
                { label: isEn ? "Setting" : "الطبيعة", value: dest.environment },
              ]}
              stats={dest.id === "siwa" ? SIWA_QUICK_STATS.map((x, i) => localizeSiwaQuickStat(x, i, locale)) : []}
              locale={locale}
            />

            <div className={`${wrap} py-16 md:py-24`}>
              <h2 className={`${sectionTitle} mb-10`}>{isEn ? "What the place gives you" : "المكان بيديك إيه"}</h2>
              <BenefitPanels items={dest.benefits} photos={photosFor("benefits")} />
            </div>

            {reasons.length > 1 && (
              <div className="bg-raised">
                <ReasonStack
                  title={isEn ? `Why ${dest.name}?` : `ليه ${dest.name} بالذات؟`}
                  reasons={reasons}
                  photos={photosFor("reasons")}
                />
              </div>
            )}
          </section>

          {/* Suitability */}
          {profile && (
            <section id="fit" className="scroll-mt-32 overflow-x-clip py-16 md:py-24">
              <div className={wrap}>
                <h2 className={sectionTitle}>{isEn ? `Is ${dest.name} right for you?` : `${dest.name} تناسبك؟`}</h2>
                <p className="mt-3 text-lg text-muted">{isEn ? "Swipe each card, or use the buttons." : "اسحب الكارت يمين أو شمال، أو دوس على الزراير."}</p>
                <FitCheck name={dest.name} profile={profile} locale={locale} />
                <PackingRing profile={profile} locale={locale} />
              </div>
            </section>
          )}

          {explorer.length > 0 && (
            <SiteExplorer
              title={
                dest.id === "safaga"
                  ? isEn ? "What makes the bay different" : "إيه اللي بيميّز الخليج"
                  : isEn ? "What you will visit" : "هتزور إيه هناك"
              }
              items={explorer}
              fallbackPhoto={photo}
              locale={locale}
            />
          )}

          {dest.id === "safaga" && <SafagaDetails locale={locale} />}

          {/* Season */}
          <section id="season" className="scroll-mt-32">
            <SeasonPicker destId={dest.id} best={dest.bestMonths} ok={dest.okMonths} locale={locale} />
          </section>

        {/* How a visit unfolds */}
        {rhythm.length > 0 && (
          <section id="plan" className="scroll-mt-32 bg-raised py-16 md:py-28">
            <div className={wrap}>
              <h2 className={sectionTitle}>{isEn ? "How a visit unfolds" : "الرحلة ماشية إزاي"}</h2>
              <JourneyPath steps={rhythm} />
            </div>
          </section>
        )}

        {/* Photos */}
        {gallery.length > 0 && (
          <section id="photos" className="scroll-mt-32 py-16 md:py-24">
            <div className={wrap}>
              <h2 className={`${sectionTitle} mb-10`}>{isEn ? `${dest.name} in photos` : `${dest.name} بالصور`}</h2>
            </div>
            <Gallery images={gallery} />
          </section>
        )}

        {/* Videos */}
        {videos.length > 0 && (
          <section id="videos" className="scroll-mt-32 bg-navy py-16 text-white md:py-24">
            <div className={wrap}>
              <h2 className={`${sectionTitle} !text-white`}>{isEn ? `Watch ${dest.name}` : `اتفرّج على ${dest.name}`}</h2>
              <VideoStage videos={videos} locale={locale} />
            </div>
          </section>
        )}

        {/* Questions */}
        <section id="faq" className="scroll-mt-32 py-16 md:py-24">
          <div className={`${wrap} grid gap-8 md:grid-cols-12 md:gap-12`}>
            <h2 className={`${sectionTitle} md:col-span-4`}>{isEn ? "Common questions" : "أسئلة بتتكرر"}</h2>
            <div className="md:col-span-8">
              <AskThread items={getLocalFAQ(dest.id, locale)} />
            </div>
          </div>
        </section>

        {/* Ask */}
        <section id="ask" className="scroll-mt-32 bg-raised py-16 md:py-24">
          <div className="mx-auto max-w-3xl px-5 sm:px-6">
            <LeadCaptureForm destinationId={dest.id} destinationName={dest.name} />
          </div>
        </section>

        </div>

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
    "press flex h-13 w-13 items-center justify-center rounded-full border border-white/50 bg-navy/40 text-white hover:bg-navy/70";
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

function SafagaDetails({ locale }: { locale: Locale }) {
  const isEn = locale === "en";
  const [open, setOpen] = useState(0);
  const topics: { name: string; icon: string; description: string; treatment?: string; warning?: string }[] = [
    ...SAFAGA_DISEASES.map((d) => localizeSafagaDisease(d, locale)),
    {
      name: isEn ? "And for the mind" : "وللنفسية كمان",
      icon: "calm",
      description: isEn
        ? "The calm there helps with meditation, breathing exercises and stress relief."
        : "الهدوء هناك بيساعد على التأمل، وتمارين التنفس، والتخلص من التوتر.",
    },
  ];
  const topic = topics[open];
  return (
    <section className="py-16 md:py-24">
      <div className={wrap}>
        <h2 className={sectionTitle}>{isEn ? "Conditions people ask about" : "الحالات اللي الناس بتسأل عنها"}</h2>
        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div className="flex flex-wrap gap-x-6 gap-y-1 lg:flex-col">
            {topics.map((t, i) => (
              <button
                key={t.name}
                type="button"
                aria-pressed={i === open}
                onClick={() => setOpen(i)}
                className={`press py-2 text-start font-display text-3xl leading-[1.4] lg:text-5xl lg:leading-[1.4] ${i === open ? "text-link" : "text-ink/55 hover:text-ink"}`}
              >
                {t.name}
              </button>
            ))}
          </div>
          <div className="min-h-[380px] rounded-3xl bg-navy p-7 text-white md:p-12" aria-live="polite">
            <div key={open} className="swap-in">
              <Icon name={topic.icon} size={48} className="text-olive-light" />
              <p className="mt-6 text-2xl font-bold leading-relaxed">{topic.description}</p>
              {topic.treatment && (
                <p className="mt-5 text-lg leading-relaxed">
                  <strong>{isEn ? "How it is done: " : "بيتعمل إزاي: "}</strong>
                  {topic.treatment}
                </p>
              )}
              {topic.warning && (
                <p className="mt-6 flex items-start gap-3 text-lg font-semibold leading-relaxed text-[#f3c48f]">
                  <Icon name="alert" className="mt-1 shrink-0" />
                  {topic.warning}
                </p>
              )}
            </div>
          </div>
        </div>

        <h2 className={`${sectionTitle} mt-16 md:mt-20`}>{isEn ? "Well-known spots" : "أماكن معروفة هناك"}</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {SAFAGA_CENTERS.map((c) => localizeSafagaCenter(c, locale)).map((c) => (
            <div key={c.name} className="flex items-start gap-4 rounded-2xl bg-card p-6">
              <Icon name={c.icon} size={26} className="text-link" />
              <div>
                <h3 className="text-xl font-bold">{c.name}</h3>
                <p className="mt-1.5 leading-relaxed">{c.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
