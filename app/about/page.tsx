"use client";

import Link from "next/link";
import SiteLayout from "@/components/site/SiteLayout";
import PageHero from "@/components/site/PageHero";
import Image from "next/image";
import { useTranslations } from "@/components/site/LocaleProvider";
import { CONTACT_EMAIL, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_INTL } from "@/lib/siteMeta";
import { btnPrimary, sectionTitle, textLink, wrap } from "@/lib/ui";

const CLOUD = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/";

interface BilingualEntry {
  ar: { title: string; description: string };
  en: { title: string; description: string };
}

const AWARENESS_GOALS: BilingualEntry[] = [
  {
    ar: {
      title: "رفع الوعي بمفهوم الاستشفاء من الطبيعة",
      description:
        "تعريف الجمهور بكيفية تأثير البيئات الطبيعية المصرية على الصحة النفسية والجسدية",
    },
    en: {
      title: "Raising awareness about natural healing",
      description:
        "Helping audiences understand how Egypt's natural environments affect physical and mental health",
    },
  },
  {
    ar: {
      title: "تصحيح الفهم الخاطئ حول العلاج البيئي",
      description:
        "تقديم محتوى علمي مبسّط يفسر كيف ولماذا تعمل هذه الموارد الطبيعية",
    },
    en: {
      title: "Correcting common misconceptions about natural therapy",
      description:
        "Simplified, science-backed content explaining how and why these natural resources work",
    },
  },
  {
    ar: {
      title: "إبراز قيمة الموارد الطبيعية العلاجية في مصر",
      description: "توثيق الكنوز الطبيعية المصرية في إطار بيئي وثقافي",
    },
    en: {
      title: "Highlighting Egypt's therapeutic natural assets",
      description:
        "Documenting Egypt's natural treasures in an environmental and cultural frame",
    },
  },
];

const ENV_GOALS: BilingualEntry[] = [
  {
    ar: {
      title: "تشجيع السياحة المستدامة",
      description: "نموذج سياحة صديق للبيئة يحترم الموارد الطبيعية",
    },
    en: {
      title: "Promoting sustainable tourism",
      description: "An eco-friendly model of travel that respects natural resources",
    },
  },
  {
    ar: {
      title: "دعم الحفاظ على البيئات الطبيعية",
      description: "التركيز على حماية المحميات والمواقع الطبيعية",
    },
    en: {
      title: "Supporting the protection of natural sites",
      description: "Focused on conserving reserves and natural landscapes",
    },
  },
  {
    ar: {
      title: "احترام المجتمعات المحلية",
      description: "إبراز دور السكان المحليين في الحفاظ على هذه البيئات",
    },
    en: {
      title: "Respecting local communities",
      description: "Highlighting the role of local people in protecting these environments",
    },
  },
];

const HEALTH_FOCUS = [
  {
    ar: { condition: "الروماتيزم وآلام المفاصل", source: "الرمال العلاجية — سفاجا، سيوة" },
    en: { condition: "Rheumatism & joint pain", source: "Therapeutic sand — Safaga, Siwa" },
  },
  {
    ar: {
      condition: "الصدفية وبعض الأمراض الجلدية",
      source: "المياه المعدنية والبحرية",
    },
    en: {
      condition: "Psoriasis & some skin conditions",
      source: "Mineral and seawater therapy",
    },
  },
  {
    ar: {
      condition: "الإجهاد والتوتر المزمن",
      source: "العزلة الطبيعية — الصحراء والجبال",
    },
    en: {
      condition: "Chronic stress & anxiety",
      source: "Natural seclusion — desert and mountains",
    },
  },
  {
    ar: { condition: "الإرهاق الذهني واضطرابات النوم", source: "البيئات الهادئة" },
    en: { condition: "Mental fatigue & sleep disorders", source: "Quiet natural settings" },
  },
];

const VISION_CARDS: BilingualEntry[] = [
  {
    ar: { title: "مياه كبريتية ومعدنية", description: "عيون وبحيرات ليها استخدام علاجي قديم" },
    en: { title: "Sulfuric & mineral waters", description: "Springs and lakes with a long history of healing use" },
  },
  {
    ar: { title: "رمال غنية بالمعادن", description: "خاصة الرمال السوداء في سفاجا وسيوة" },
    en: { title: "Mineral-rich sand", description: "Especially the black sand of Safaga and Siwa" },
  },
  {
    ar: { title: "بيئات صحراوية وبحرية", description: "ذات تأثير إيجابي على الصحة النفسية والجسدية" },
    en: { title: "Desert & marine environments", description: "Documented positive effects on mental and physical wellbeing" },
  },
  {
    ar: { title: "ربط الإنسان بالطبيعة", description: "فهم العلاقة بين البيئة والثقافة المحلية والصحة" },
    en: { title: "Reconnecting people with nature", description: "Understanding the link between environment, local culture, and health" },
  },
];

// Top-level page strings — kept here so the page reads top-down.
const COPY = {
  ar: {
    intro:
      "منصة محتوى رقمية تختص بالتوعية حول السياحة البيئية المستدامة في مصر، والاستشفاء من الطبيعة كنهج داعم للصحة، والعلاقة بين البيئة والإنسان والثقافة المحلية — من خلال محتوى بصري وتجريبي يهدف إلى رفع الوعي والتوثيق وإعادة تقديم الموارد الطبيعية المصرية في إطار غير تجاري ومسؤول بيئياً.",
    visionTitle: "لماذا واحة؟",
    visionLead:
      "تتمتع مصر بموارد طبيعية ذات قيمة علاجية معترف بها تاريخياً، لكن لا يوجد طرح إعلامي متخصص يقدّم هذه الموارد في إطار بيئي مستدام.",
    awarenessTitle: "ما نسعى إليه",
    envTitle: "سياحة مستدامة ومسؤولة",
    envLead: "نؤمن أن السياحة الحقيقية هي التي تحترم الموارد والمجتمعات",
    healthTitle: "نركّز على التوعية بحالات صحية محددة",
    healthLead: "المحتوى توعوي وتجريبي ولا يُقدَّم كبديل طبي",
    contactTitle: "تواصل معنا",
    contactLead:
      "نرحب باقتراحاتك وأسئلتك. واحة تسعى دائماً لإثراء المحتوى وخدمة قضايا الإنسان والطبيعة والاستدامة.",
    emailLabel: "البريد الإلكتروني",
    phoneLabel: "للتواصل المباشر",
    blog: "المدونة",
  },
  en: {
    intro:
      "Waha is a digital editorial platform dedicated to eco-tourism in Egypt, healing from nature as a supportive approach to health, and the relationship between people, environment, and local culture — through visual and experiential content that raises awareness, documents Egypt's natural assets, and presents them in a non-commercial, environmentally-responsible frame.",
    visionTitle: "Why Waha?",
    visionLead:
      "Egypt has natural resources with historically recognised therapeutic value — yet there's no specialised editorial platform presenting them within a sustainable environmental frame.",
    awarenessTitle: "What we work toward",
    envTitle: "Sustainable, responsible tourism",
    envLead: "We believe real tourism respects both resources and communities",
    healthTitle: "We focus on raising awareness about specific conditions",
    healthLead:
      "All content is awareness-based and experiential — not a medical substitute",
    contactTitle: "Contact us",
    contactLead:
      "We welcome suggestions and questions. Waha is always working to enrich its content in service of people, nature, and sustainability.",
    emailLabel: "Email",
    phoneLabel: "Direct line",
    blog: "Blog",
  },
};

export default function AboutPage() {
  const { t, locale } = useTranslations();
  const isEn = locale === "en";
  const c = isEn ? COPY.en : COPY.ar;
  const pick = <T,>(e: { ar: T; en: T }) => (isEn ? e.en : e.ar);

  return (
    <SiteLayout>
      <div className="bg-surface text-ink">
        <PageHero title={isEn ? "About Waha" : t("aboutPage.title")} />

        <section className={`${wrap} pb-16 md:pb-24`}>
          <p className="max-w-4xl text-xl leading-[1.9] md:text-2xl md:leading-[1.9]">{c.intro}</p>
          <div className="relative mt-12 aspect-[4/3] overflow-hidden rounded-2xl bg-raised md:aspect-[21/9]">
            <Image
              src={`${CLOUD}v1777995683/camping_white_desert_fsruoo.png`}
              alt={isEn ? "A camp in the White Desert at dusk" : "مخيم في الصحراء البيضاء وقت الغروب"}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </div>
        </section>

        <section className={`${wrap} grid gap-10 pb-16 md:grid-cols-12 md:gap-12 md:pb-24`}>
          <div className="md:col-span-5">
            <h2 className={sectionTitle}>{c.visionTitle}</h2>
            <p className="mt-5 text-lg leading-loose text-muted">{c.visionLead}</p>
          </div>
          <ul className="md:col-span-7">
            {VISION_CARDS.map(pick).map((v) => (
              <li key={v.title} className="border-t border-line py-5">
                <h3 className="text-xl font-bold">{v.title}</h3>
                <p className="mt-1.5 leading-relaxed text-muted">{v.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-raised py-16 md:py-24">
          <div className={wrap}>
            <h2 className={sectionTitle}>{c.awarenessTitle}</h2>
            <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-12">
              {AWARENESS_GOALS.map(pick).map((g) => (
                <div key={g.title} className="border-t-2 border-olive pt-5">
                  <h3 className="text-xl font-bold leading-snug">{g.title}</h3>
                  <p className="mt-2 leading-relaxed">{g.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={`${wrap} grid items-center gap-10 py-16 md:grid-cols-2 md:gap-16 md:py-24`}>
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-raised">
            <Image
              src={`${CLOUD}v1777995683/palms_do44r8.png`}
              alt={isEn ? "A farmer harvesting dates in Bahariya" : "مزارع بيجمع البلح في الواحات البحرية"}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div>
            <h2 className={sectionTitle}>{c.envTitle}</h2>
            <p className="mt-5 text-lg leading-loose text-muted">{c.envLead}</p>
            <ul className="mt-8">
              {ENV_GOALS.map(pick).map((g) => (
                <li key={g.title} className="border-t border-line py-5">
                  <h3 className="text-lg font-bold">{g.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-muted">{g.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-raised py-16 md:py-24">
          <div className={`${wrap} grid gap-10 md:grid-cols-12 md:gap-12`}>
            <div className="md:col-span-5">
              <h2 className={sectionTitle}>{c.healthTitle}</h2>
              <p className="mt-5 text-lg leading-loose">{c.healthLead}</p>
            </div>
            <ul className="md:col-span-7">
              {HEALTH_FOCUS.map(pick).map((h) => (
                <li key={h.condition} className="border-t border-ink/15 py-5">
                  <h3 className="text-xl font-bold">{h.condition}</h3>
                  <p className="mt-1.5 leading-relaxed">{h.source}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${wrap} py-16 md:py-24`}>
          <h2 className={sectionTitle}>{c.contactTitle}</h2>
          <p className="mt-5 max-w-2xl text-lg leading-loose text-muted">{c.contactLead}</p>
          <dl className="mt-8 flex flex-wrap gap-x-16 gap-y-6">
            <div>
              <dt className="text-sm text-muted">{c.emailLabel}</dt>
              <dd className="mt-1 text-xl font-bold">
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-ink">{CONTACT_EMAIL}</a>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">{c.phoneLabel}</dt>
              <dd className="mt-1 text-xl font-bold">
                <a href={`tel:+${CONTACT_PHONE_INTL}`} dir="ltr" className="text-ink">{CONTACT_PHONE_DISPLAY}</a>
              </dd>
            </div>
          </dl>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href="/destinations" className={btnPrimary}>
              {isEn ? "See the places" : "شوف الأماكن"}
            </Link>
            <Link href="/blog" className={textLink}>
              {c.blog}
            </Link>
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
