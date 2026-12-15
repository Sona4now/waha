"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import SiteLayout from "@/components/site/SiteLayout";
import Reveal from "@/components/site/Reveal";
import { useTranslations } from "@/components/site/LocaleProvider";
import { DESTINATIONS } from "@/data/siteData";
import { VIDEOS, bunnyEmbedUrl } from "@/data/videos";
import { localizeDestination } from "@/lib/localize";
import { PLACE_PHOTOS } from "@/data/placePhotos";
import { btnPrimary, sectionTitle, wrap } from "@/lib/ui";

const CLOUD = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/";

const PHOTOS = {
  hero: `${CLOUD}v1778076063/digital_detox_gv5x6j.png`,
  film: `${CLOUD}v1777996886/siwa_amun_j1ziw6.png`,
  close: `${CLOUD}v1778001096/safaaga_sunset_funcog.png`,
};

const TREATMENTS = [
  {
    href: "/destination/bahariya",
    photo: `${CLOUD}v1777995684/bber_segam_cqnqvb.png`,
    ar: { name: "المياه الكبريتية", place: "عيون دافية في الواحات البحرية" },
    en: { name: "Sulphur springs", place: "Warm wells in Bahariya" },
  },
  {
    href: "/destination/siwa",
    photo: `${CLOUD}v1778076062/hal_el_estshfa2_bdel_el_teb_ouw2ee.png`,
    ar: { name: "الدفن في الرمال", place: "رمال سيوة الساخنة" },
    en: { name: "Sand bathing", place: "The hot sands of Siwa" },
  },
  {
    href: "/destination/siwa",
    photo: `${CLOUD}v1777996886/siwa_salts_raicad.png`,
    ar: { name: "الملح", place: "بحيرات وكهوف سيوة" },
    en: { name: "Salt", place: "Siwa's lakes and caves" },
  },
  {
    href: "/destination/safaga",
    photo: `${CLOUD}v1778001097/safagaa_corals_vqqesi.png`,
    ar: { name: "البحر والشمس", place: "شواطئ سفاجا" },
    en: { name: "Sea and sun", place: "The shores of Safaga" },
  },
];

/** Order and width of each tile on the 12-column desktop grid. */
const PLACES: { id: string; span: string }[] = [
  { id: "siwa", span: "md:col-span-7" },
  { id: "safaga", span: "md:col-span-5" },
  { id: "sinai", span: "md:col-span-4" },
  { id: "bahariya", span: "md:col-span-4" },
  { id: "fayoum", span: "md:col-span-4" },
  { id: "wadi-degla", span: "md:col-span-7" },
  { id: "shagie-farms", span: "md:col-span-5" },
];

const FAQ = {
  ar: [
    {
      q: "يعني إيه سياحة استشفائية؟",
      a: "سفر بيعتمد على موارد الطبيعة زي المياه المعدنية والرمال الساخنة والهواء الجاف والشمس، وبيلجأ له ناس بتعاني من حالات زي الروماتيزم والصدفية والتوتر.",
    },
    {
      q: "لازم أسأل دكتور قبل السفر؟",
      a: "أيوه، خصوصاً لو عندك مرض مزمن. حاجات زي الدفن في الرمال أو الحمامات الكبريتية مش مناسبة لكل الحالات.",
    },
    {
      q: "إيه أحسن وقت في السنة؟",
      a: "من أكتوبر لأبريل الجو معتدل في أغلب الأماكن. وكل وجهة في الموقع مكتوب عليها أنسب شهور ليها.",
    },
    {
      q: "واحة بتنظّم رحلات؟",
      a: "لأ. واحة منصة توعوية بتعرّفك على الأماكن وتساعدك تختار، ومش بتنظّم ولا بتحجز رحلات.",
    },
  ],
  en: [
    {
      q: "What is wellness tourism?",
      a: "Travel built around natural resources such as mineral water, hot sand, dry air and sunshine. People often turn to it for conditions like rheumatism, psoriasis and stress.",
    },
    {
      q: "Should I ask a doctor first?",
      a: "Yes, especially if you have a chronic condition. Sand bathing and sulphur baths do not suit everyone.",
    },
    {
      q: "When is the best time to go?",
      a: "October to April is mild in most places. Each destination page lists its own best months.",
    },
    {
      q: "Does Waha organise trips?",
      a: "No. Waha is an awareness platform. It helps you learn about the places and choose, and does not organise or book trips.",
    },
  ],
};

const noSubscribe = () => () => {};
function readRecommendation(): string | null {
  try {
    const raw = localStorage.getItem("waaha_recommendation");
    return raw ? (JSON.parse(raw).destinationId ?? null) : null;
  } catch {
    return null;
  }
}

function Film({ isEn }: { isEn: boolean }) {
  const [playing, setPlaying] = useState(false);
  const film = VIDEOS.find((v) => v.id === "documentary-siwa");
  if (!film) return null;
  const title = isEn ? (film.titleEn ?? film.title) : film.title;

  return (
    <section className="bg-navy py-20 md:py-28 text-white">
      <div className={`${wrap} grid items-center gap-8 md:grid-cols-12 md:gap-12`}>
        <div className="md:col-span-4">
          <h2 className="font-display text-3xl md:text-5xl font-medium leading-[1.25]">{title}</h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-white/80">
            {isEn ? (film.descriptionEn ?? film.description) : film.description}
          </p>
          <Link
            href="/videos"
            className="mt-6 inline-block py-2 font-semibold text-olive-light underline underline-offset-8 decoration-1 hover:decoration-2"
          >
            {isEn ? "All videos" : "كل الفيديوهات"}
          </Link>
        </div>
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-black md:col-span-8">
          {playing ? (
            <iframe
              src={bunnyEmbedUrl(film).replace("autoplay=false", "autoplay=true")}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="absolute inset-0 h-full w-full border-0"
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={isEn ? `Play ${title}` : `شغّل ${title}`}
              className="group absolute inset-0 h-full w-full"
            >
              <Image
                src={PHOTOS.film}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 66vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
              />
              <span className="absolute inset-0 bg-black/20" />
              <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-navy transition-transform group-hover:scale-105">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M7 4.5v15l12.5-7.5z" />
                </svg>
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const { t, locale } = useTranslations();
  const isEn = locale === "en";
  const recommendedId = useSyncExternalStore(noSubscribe, readRecommendation, () => null);

  const byId = new Map(DESTINATIONS.map((d) => [d.id, localizeDestination(d, locale)]));
  const recommended = recommendedId ? byId.get(recommendedId) : undefined;

  return (
    <SiteLayout>
      <div className="bg-surface text-ink">
        {/* Hero. The Arabic layout mirrors the photo so the text sits on open water. */}
        <section className="relative bg-navy text-white md:min-h-[min(100svh,900px)] md:flex md:items-end">
          <div className="relative h-[52svh] md:absolute md:inset-0 md:h-auto">
            <Image
              src={PHOTOS.hero}
              alt={isEn ? "A traveller resting under the palms by a lake in Siwa" : "مسافر بيستريح تحت النخل على بحيرة في سيوة"}
              fill
              priority
              sizes="100vw"
              className="object-cover object-[86%_60%] md:object-center rtl:-scale-x-100"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/10 to-navy/40 md:from-navy/75 md:via-navy/5 md:to-navy/40" />
            <div className="absolute inset-0 hidden md:block ltr:bg-gradient-to-r rtl:bg-gradient-to-l from-navy/65 via-navy/10 to-transparent" />
          </div>
          <div className={`relative ${wrap} pb-12 md:pb-20`}>
            <h1 className="max-w-[16ch] text-balance font-display text-[2.6rem] font-medium leading-[1.2] sm:text-6xl md:text-7xl">
              {t("home.title")}
            </h1>
            <p className="mt-4 max-w-xl text-balance text-lg leading-relaxed text-white/90 md:text-xl">
              {isEn
                ? "Mineral springs, warm sand and clean air. Find the place that suits you."
                : "عيون معدنية ورمال دافية وهوا نقي. اعرف أنهي مكان يناسبك."}
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
              <Link href={recommended ? `/destination/${recommended.id}` : "/"} className={btnPrimary}>
                {recommended
                  ? isEn ? `Continue to ${recommended.name}` : `كمّل رحلتك: ${recommended.name}`
                  : isEn ? "Find your destination" : "اختار وجهتك"}
              </Link>
              <Link
                href={recommended ? "/" : "/destinations"}
                className="py-2 text-center font-semibold text-white underline underline-offset-8 decoration-1 hover:decoration-2"
              >
                {recommended
                  ? t("home.retake")
                  : isEn ? "See all places" : "شوف كل الأماكن"}
              </Link>
            </div>
          </div>
        </section>

        {/* What Waha is */}
        <section className="py-20 md:py-28">
          <div className={wrap}>
            <p className="max-w-4xl text-2xl font-medium leading-[1.8] text-balance md:text-[2rem]">
              {isEn
                ? "Waha introduces you to Egypt's natural healing places and helps you choose the right one. "
                : "واحة بتعرّفك على أماكن الاستشفاء الطبيعي في مصر، وتساعدك تختار الأنسب ليك. "}
              <span className="text-muted">
                {isEn
                  ? "We are an awareness platform: we do not organise or book trips."
                  : "إحنا منصة توعوية، مش بننظّم ولا بنحجز رحلات."}
              </span>
            </p>
          </div>
        </section>

        {/* Treatments */}
        <section className="pb-20 md:pb-28">
          <div className={wrap}>
            <h2 className={sectionTitle}>
              {isEn ? "Four ways people heal in nature" : "أربع طرق للاستشفاء من الطبيعة"}
            </h2>
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-6">
              {TREATMENTS.map((item, i) => (
                <Reveal key={item.en.name} delay={i * 0.06} distance={12}>
                  <Link href={item.href} className="group block text-ink no-underline">
                    <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-raised">
                      <Image
                        src={item.photo}
                        alt=""
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </div>
                    <h3 className="mt-4 text-lg font-bold md:text-xl">{isEn ? item.en.name : item.ar.name}</h3>
                    <p className="mt-1 text-sm text-muted md:text-base">{isEn ? item.en.place : item.ar.place}</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Destinations */}
        <section className="bg-raised py-20 md:py-28">
          <div className={wrap}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className={sectionTitle}>
                {isEn ? "Seven places across Egypt" : "سبع وجهات في مصر"}
              </h2>
              <Link
                href="/destinations"
                className="py-2 font-semibold text-link underline underline-offset-8 decoration-1 hover:decoration-2"
              >
                {isEn ? "Compare them all" : "قارن بينهم"}
              </Link>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-12 md:gap-5">
              {PLACES.map(({ id, span }) => {
                const d = byId.get(id);
                if (!d) return null;
                return (
                  <Link
                    key={id}
                    href={`/destination/${id}`}
                    className={`group relative block h-64 overflow-hidden rounded-2xl bg-navy text-white no-underline md:h-[400px] ${span}`}
                  >
                    <Image
                      src={PLACE_PHOTOS[id]}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, 60vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
                      <h3 className="font-display text-3xl font-medium md:text-4xl">{d.name}</h3>
                      <p className="mt-1.5 text-sm text-white/90 md:text-base">
                        {d.environment}
                        {d.distanceKm != null &&
                          (isEn ? `, ${d.distanceKm} km from Cairo` : `، ${d.distanceKm} كم من القاهرة`)}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <Film isEn={isEn} />

        {/* FAQ */}
        <section className="py-20 md:py-28">
          <div className={`${wrap} grid gap-8 md:grid-cols-12 md:gap-12`}>
            <h2 className={`${sectionTitle} md:col-span-4`}>
              {isEn ? "Before you go" : "قبل ما تسافر"}
            </h2>
            <div className="border-t border-line md:col-span-8">
              {FAQ[locale].map((item) => (
                <details key={item.q} className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-bold [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" className="shrink-0 text-link transition-transform duration-200 group-open:rotate-45" aria-hidden>
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </summary>
                  <p className="max-w-2xl pb-6 text-base leading-loose text-muted">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Close */}
        <section className="relative flex min-h-[70svh] items-end overflow-hidden bg-navy text-white">
          <Image src={PHOTOS.close} alt="" fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/50 to-transparent" />
          <div className={`relative ${wrap} py-16 md:py-20`}>
            <h2 className="font-display text-4xl font-medium leading-[1.25] md:text-6xl">
              {isEn ? "Not sure where to start?" : "مش عارف تبدأ منين؟"}
            </h2>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-white/90">
              {isEn
                ? "Answer a few short questions and we will suggest a place."
                : "جاوب على كام سؤال قصير ونرشّح لك مكان."}
            </p>
            <Link href="/" className={`${btnPrimary} mt-8`}>
              {t("home.ctaTryExperience")}
            </Link>
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
