"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import SiteLayout from "@/components/site/SiteLayout";
import { showToast } from "@/components/site/Toast";
import FAQ, { getFAQForDestination } from "@/components/site/FAQ";
import QuickActions from "@/components/site/QuickActions";
import Gallery, { getGalleryForDestination } from "@/components/site/Gallery";
import DayTimeline, {
  getDayForDestination,
  type TimelineStep,
} from "@/components/site/DayTimeline";
import WeatherWidget from "@/components/site/WeatherWidget";
import FeedbackWidget from "@/components/site/FeedbackWidget";
import StickyBottomBar from "@/components/destination/StickyBottomBar";
import SectionNav from "@/components/destination/SectionNav";
import Testimonials from "@/components/destination/Testimonials";
import SmartRelated from "@/components/destination/SmartRelated";
import LeadCaptureForm from "@/components/destination/LeadCaptureForm";
import RelatedArticles from "@/components/destination/RelatedArticles";
import JsonLd from "@/components/site/JsonLd";
import { DESTINATIONS, getDestById, type DestinationFull } from "@/data/siteData";
import { SITE_URL } from "@/lib/siteMeta";
import { useTranslations } from "@/components/site/LocaleProvider";
import { localizeDestination } from "@/lib/localize";
import {
  ENVIRONMENT_LABELS,
  NEED_LABELS,
  NEED_TO_TREATMENTS,
  useRecommendation,
  type Recommendation,
} from "@/hooks/useRecommendation";
import {
  destinationSchema,
  breadcrumbSchema,
  faqSchema,
  reviewSchema,
} from "@/lib/structuredData";
import {
  TESTIMONIALS_BY_DEST,
  getDestinationRating,
} from "@/data/testimonials";
import VideoCard from "@/components/site/VideoCard";
import { videosByDestination } from "@/data/videos";

type TabDef = { key: string; label: string };

function getBaseTabs(locale: "ar" | "en"): TabDef[] {
  return [
    { key: "overview", label: locale === "en" ? "Overview" : "نبذة" },
    {
      key: "benefits",
      label: locale === "en" ? "Therapeutic Benefits" : "الفوائد العلاجية",
    },
    { key: "timing", label: locale === "en" ? "Best Time" : "أفضل وقت" },
    { key: "why", label: locale === "en" ? "Why here?" : "لماذا هنا؟" },
  ];
}

function getSpecialTab(
  destId: string,
  locale: "ar" | "en",
): TabDef | null {
  switch (destId) {
    case "sinai":
      return {
        key: "sites",
        label: locale === "en" ? "Therapeutic sites" : "المواقع الاستشفائية",
      };
    case "safaga":
      return {
        key: "elements",
        label: locale === "en" ? "Therapeutic elements" : "العناصر العلاجية",
      };
    case "siwa":
      return {
        key: "siwa-sites",
        label: locale === "en" ? "Healing sites" : "مواقع الاستشفاء",
      };
    case "fayoum":
      return {
        key: "fayoum-sites",
        label: locale === "en" ? "Natural sites" : "المواقع الطبيعية",
      };
    case "bahariya":
      return {
        key: "bahariya-sites",
        label: locale === "en" ? "Healing sites" : "مواقع الاستشفاء",
      };
    default:
      return null;
  }
}

type LocalText = { ar: string; en: string };
type JourneyStep = {
  title: LocalText;
  body: LocalText;
  tab?: string;
  href?: string;
};
type DestinationUxProfile = {
  decision: LocalText;
  goodFor: LocalText[];
  notFor: LocalText[];
  preparation: LocalText[];
  journey: JourneyStep[];
  caution: LocalText;
};
type SuitabilityView = "fit" | "avoid" | "prepare";

const DESTINATION_UX: Record<string, DestinationUxProfile> = {
  safaga: {
    decision: {
      ar: "اختيار علاجي جاد يحتاج فهم طبي قبل التجربة، خصوصا لو الهدف الجلد أو المفاصل.",
      en: "A serious wellness choice that needs medical context first, especially for skin or joint concerns.",
    },
    goodFor: [
      { ar: "من يبحث عن بيئة بحرية جافة وهادئة", en: "Dry, calm sea settings" },
      { ar: "متابعة معلومات عن الجلد والمفاصل والتنفس", en: "Learning about skin, joints, and breathing support" },
      { ar: "إقامة أطول نسبيًا بعيدًا عن الزحام", en: "A relatively longer quiet stay" },
    ],
    notFor: [
      { ar: "من يريد زيارة سريعة ليوم واحد", en: "One-day visits" },
      { ar: "من لديه حالة طبية نشطة بدون مراجعة طبيب", en: "Active medical conditions without doctor input" },
    ],
    preparation: [
      { ar: "اسأل طبيبك عن التعرض للشمس والرمال السوداء", en: "Ask your doctor about sun and black-sand exposure" },
      { ar: "راجع توقيت الزيارة ودرجات الحرارة", en: "Check timing and temperatures" },
      { ar: "تعامل مع الصفحة كمعلومات إرشادية وليست خطة علاج", en: "Use this as guidance, not a treatment plan" },
    ],
    journey: [
      {
        title: { ar: "افهم العناصر العلاجية", en: "Understand the natural elements" },
        body: { ar: "ابدأ بالرمال والمياه والهواء والشمس قبل أي قرار.", en: "Start with sand, water, air, and sun before deciding." },
        tab: "elements",
      },
      {
        title: { ar: "راجع التنبيهات الطبية", en: "Review medical cautions" },
        body: { ar: "الصفحة توضّح الاحتمالات، لكن الطبيب هو المرجع في حالتك.", en: "The page explains possibilities; your doctor is the reference." },
        href: "#faq",
      },
      {
        title: { ar: "اسأل عن المراكز", en: "Ask about centers" },
        body: { ar: "لو محتاج معلومات عن جهات أو مراكز، اسأل المساعد أو واتساب.", en: "For centers and providers, ask the assistant or WhatsApp." },
        href: "#lead-capture",
      },
    ],
    caution: {
      ar: "أي نسب تحسن أو تجارب علاجية هنا تُفهم كمعلومات عامة، وليست وعدًا بنتيجة أو بديلًا للاستشارة الطبية.",
      en: "Any improvement references here are general information, not a promised result or a medical substitute.",
    },
  },
  siwa: {
    decision: {
      ar: "اختيار مناسب لمن يريد عزلة وهدوء وتجربة طويلة نسبيًا وسط الصحراء والعيون.",
      en: "Best for quiet isolation and a longer oasis experience around springs and desert stillness.",
    },
    goodFor: [
      { ar: "هدوء نفسي وانفصال عن ضغط المدينة", en: "Mental quiet and city disconnection" },
      { ar: "محبو الواحات والعيون والبحيرات الملحية", en: "Oases, springs, and salt lakes" },
      { ar: "من يتحمل مسافة سفر طويلة", en: "Travelers comfortable with long distance" },
    ],
    notFor: [
      { ar: "من يريد مكان قريب أو سريع", en: "Short nearby escapes" },
      { ar: "من لا يناسبه السفر الطويل أو العزلة", en: "Travelers who dislike distance or isolation" },
    ],
    preparation: [
      { ar: "خطط للمسافة قبل ما تقرر", en: "Plan around the long distance" },
      { ar: "اختار موسم معتدل", en: "Choose a mild season" },
      { ar: "جهّز توقعاتك لتجربة هادئة وبطيئة", en: "Expect a slow, quiet experience" },
    ],
    journey: [
      {
        title: { ar: "اختار موقع الاستشفاء", en: "Choose the healing site" },
        body: { ar: "قارن بين العيون، البحيرات، وجبل الدكرور حسب احتياجك.", en: "Compare springs, lakes, and Dakrur mountain by need." },
        tab: "siwa-sites",
      },
      {
        title: { ar: "شوف شكل اليوم", en: "Preview the day" },
        body: { ar: "تخيل الإيقاع اليومي قبل السفر.", en: "Understand the daily rhythm before traveling." },
        href: "#day",
      },
      {
        title: { ar: "راجع الموسم", en: "Check the season" },
        body: { ar: "سيوة أجمل عندما يكون الجو لطيفًا وليس قاسيًا.", en: "Siwa works best when the weather is mild." },
        href: "#timing",
      },
    ],
    caution: {
      ar: "سيوة تجربة بعيدة وهادئة؛ قيم قدرتك على السفر والعزلة قبل الاختيار.",
      en: "Siwa is remote and quiet; consider distance and isolation before choosing it.",
    },
  },
  sinai: {
    decision: {
      ar: "سيناء ليست تجربة واحدة؛ اختر بين العيون، الجبال، المواقع التاريخية، أو الهواء الجبلي.",
      en: "Sinai is not one experience; choose between springs, mountains, history, and mountain air.",
    },
    goodFor: [
      { ar: "التنفس والهدوء والانفصال", en: "Breathing, calm, and disconnection" },
      { ar: "محبو الجبال والمشي والطبيعة البدوية", en: "Mountains, walking, and Bedouin nature" },
      { ar: "من يريد أكثر من مسار داخل وجهة واحدة", en: "Multiple paths inside one destination" },
    ],
    notFor: [
      { ar: "من يريد برنامج ثابت وبسيط جدًا", en: "Very fixed and simple plans" },
      { ar: "من لا يناسبه الحركة أو الطرق الجبلية", en: "Travelers uncomfortable with movement or mountain roads" },
    ],
    preparation: [
      { ar: "حدد الموقع داخل سيناء أولًا", en: "Pick the Sinai site first" },
      { ar: "راجع مستوى الحركة والطقس", en: "Check movement level and weather" },
      { ar: "اسأل عن الأنسب حسب حالتك", en: "Ask what fits your situation" },
    ],
    journey: [
      {
        title: { ar: "اختار موقعك داخل سيناء", en: "Choose your Sinai site" },
        body: { ar: "حمام موسى غير سرابيط، ووادي عسل غير عيون موسى.", en: "Hammam Mousa, Serabit, Wadi Asal, and Uyun Mousa differ." },
        tab: "sites",
      },
      {
        title: { ar: "افهم درجة المجهود", en: "Understand effort level" },
        body: { ar: "بعض التجارب سهلة وبعضها يحتاج حركة واستعداد.", en: "Some experiences are easy; others need more movement." },
        tab: "benefits",
      },
      {
        title: { ar: "اسأل المساعد", en: "Ask the assistant" },
        body: { ar: "خليه يقارن لك المواقع حسب احتياجك.", en: "Let it compare sites by your need." },
        href: "/ai-guide",
      },
    ],
    caution: {
      ar: "اختلاف المواقع داخل سيناء كبير؛ لا تعتبر الصفحة كلها برنامجًا واحدًا.",
      en: "Sinai sites differ widely; do not treat the page as one fixed plan.",
    },
  },
  fayoum: {
    decision: {
      ar: "اختيار خفيف وقريب، مناسب كأول تجربة طبيعة وتجدد بدون سفر طويل.",
      en: "A light nearby choice, good as a first nature reset without long travel.",
    },
    goodFor: [
      { ar: "أول تجربة استكشاف من القاهرة", en: "First nature experience from Cairo" },
      { ar: "العائلات والويكند", en: "Families and weekends" },
      { ar: "الهدوء والمناظر الطبيعية", en: "Calm views and nature" },
    ],
    notFor: [
      { ar: "من يبحث عن علاج طبي متخصص", en: "Specialized medical treatment seekers" },
      { ar: "من يريد عزلة كاملة بعيدة جدًا", en: "Deep remote isolation" },
    ],
    preparation: [
      { ar: "اختار يوم الجو فيه معتدل", en: "Choose mild weather" },
      { ar: "حدد: يوم واحد أم ويكند", en: "Decide: one day or weekend" },
      { ar: "خليها تجربة استرخاء لا علاج مباشر", en: "Treat it as relaxation, not direct treatment" },
    ],
    journey: [
      {
        title: { ar: "اختار المكان الطبيعي", en: "Pick the natural site" },
        body: { ar: "بحيرة، وادي، شلالات، أو محمية حسب مزاجك.", en: "Lake, valley, waterfalls, or reserve by mood." },
        tab: "fayoum-sites",
      },
      {
        title: { ar: "خطط ليوم بسيط", en: "Plan a simple day" },
        body: { ar: "الفيوم قوتها في السهولة والقرب.", en: "Fayoum's strength is ease and proximity." },
        href: "#day",
      },
      {
        title: { ar: "شوف الصور", en: "View the gallery" },
        body: { ar: "المشهد هنا جزء كبير من القرار.", en: "The visual setting is a big part of the choice." },
        href: "#gallery",
      },
    ],
    caution: {
      ar: "الفيوم أقرب لتجربة wellness وتجديد نفسي من كونها وجهة علاجية طبية.",
      en: "Fayoum is closer to wellness and mental reset than medical treatment.",
    },
  },
  bahariya: {
    decision: {
      ar: "اختيار صحراوي قوي: عيون حارة، صحراء بيضاء، تخييم، ومسافات تحتاج استعداد.",
      en: "A strong desert choice: hot springs, white desert, camping, and preparation.",
    },
    goodFor: [
      { ar: "محبو الصحراء والنجوم", en: "Desert and stars lovers" },
      { ar: "تجربة عيون حارة ومغامرة هادئة", en: "Hot springs and calm adventure" },
      { ar: "من يريد انفصال حقيقي عن المدينة", en: "Real city disconnection" },
    ],
    notFor: [
      { ar: "من لا يناسبه السفر الطويل أو التخييم", en: "Travelers who dislike long trips or camping" },
      { ar: "من يحتاج راحة حضرية كاملة", en: "Travelers needing full urban comfort" },
    ],
    preparation: [
      { ar: "راجع الحرارة وموسم الزيارة", en: "Check heat and season" },
      { ar: "اسأل عن مستوى الراحة والتنقل", en: "Ask about comfort and transport level" },
      { ar: "جهز توقعاتك لتجربة صحراوية", en: "Expect a desert-style experience" },
    ],
    journey: [
      {
        title: { ar: "اختار نوع الصحرا", en: "Choose the desert path" },
        body: { ar: "عيون، صحراء بيضاء، كهوف، أو جبل كريستال.", en: "Springs, white desert, caves, or crystal mountain." },
        tab: "bahariya-sites",
      },
      {
        title: { ar: "راجع التوقيت", en: "Check timing" },
        body: { ar: "الموسم هنا يفرق جدًا في الراحة.", en: "Season makes a big comfort difference here." },
        href: "#timing",
      },
      {
        title: { ar: "شوف بدائل قريبة", en: "Compare alternatives" },
        body: { ar: "لو عايز صحراء أسهل، قارن بوادي دجلة أو الفيوم.", en: "For easier desert options, compare Wadi Degla or Fayoum." },
        href: "#related-destinations",
      },
    ],
    caution: {
      ar: "الواحات البحرية جميلة، لكنها تحتاج استعداد للمسافة والطقس وطبيعة الصحراء.",
      en: "Bahariya is beautiful, but distance, weather, and desert conditions matter.",
    },
  },
  "wadi-degla": {
    decision: {
      ar: "اختيار سريع داخل القاهرة: مناسب لساعتين هدوء ومشي وديتوكس من الزحمة.",
      en: "A quick Cairo escape: good for two calm hours, walking, and city detox.",
    },
    goodFor: [
      { ar: "ديتوكس سريع بعد ضغط الشغل", en: "Quick work-stress detox" },
      { ar: "هايكنج خفيف وقريب", en: "Light nearby hiking" },
      { ar: "من يريد طبيعة بدون سفر", en: "Nature without travel" },
    ],
    notFor: [
      { ar: "من يبحث عن إقامة أو علاج متخصص", en: "Stays or specialized treatment" },
      { ar: "أوقات الحر الشديد", en: "Very hot hours" },
    ],
    preparation: [
      { ar: "روح بدري أو قبل الغروب", en: "Go early or before sunset" },
      { ar: "مياه، كاب، وحذاء مناسب", en: "Water, cap, and proper shoes" },
      { ar: "لا تعتمد على إشارة الموبايل في كل نقطة", en: "Do not rely on signal everywhere" },
    ],
    journey: [
      {
        title: { ar: "افهم اليوم السريع", en: "Understand the short visit" },
        body: { ar: "دي صفحة قرار سريع: إمتى تروح وإيه تاخد معاك.", en: "This is a quick decision page: when to go and what to bring." },
        href: "#day",
      },
      {
        title: { ar: "راجع الجو", en: "Check weather" },
        body: { ar: "الحر هو العامل الأهم هنا.", en: "Heat is the biggest factor here." },
        href: "#timing",
      },
      {
        title: { ar: "اسأل عن المسار", en: "Ask about the route" },
        body: { ar: "اختار مسار قصير أو أطول حسب طاقتك.", en: "Choose a short or longer route by energy." },
        href: "/ai-guide",
      },
    ],
    caution: {
      ar: "وادي دجلة تجربة طبيعة قصيرة وليست رحلة علاجية طويلة.",
      en: "Wadi Degla is a short nature reset, not a long therapeutic stay.",
    },
  },
  "shagie-farms": {
    decision: {
      ar: "اختيار عائلي ريفي: تجربة زراعة وطعام وطبيعة مناسبة للأطفال وتخفيف التوتر.",
      en: "A family rural choice: farming, food, and nature for kids and stress relief.",
    },
    goodFor: [
      { ar: "العائلات والأطفال", en: "Families and children" },
      { ar: "من يريد يوم ريفي خفيف", en: "A light rural day" },
      { ar: "تجربة eco-therapy وأنشطة تفاعلية", en: "Eco-therapy and interactive activities" },
    ],
    notFor: [
      { ar: "من يبحث عن عزلة صامتة", en: "Silent isolation seekers" },
      { ar: "من يريد علاج طبي مباشر", en: "Direct medical treatment seekers" },
    ],
    preparation: [
      { ar: "اسأل عن موسم المانجو والأنشطة المتاحة", en: "Ask about mango season and available activities" },
      { ar: "جهز ملابس مريحة للأطفال", en: "Prepare comfortable clothes for kids" },
      { ar: "اعتبرها تجربة عائلية لا برنامج علاج", en: "Treat it as a family experience, not treatment" },
    ],
    journey: [
      {
        title: { ar: "افهم الأنشطة", en: "Understand activities" },
        body: { ar: "القيمة هنا في المشاركة: قطف، أكل، مزرعة، وحركة.", en: "The value is participation: picking, food, farm, and movement." },
        tab: "overview",
      },
      {
        title: { ar: "خطط ليوم عائلي", en: "Plan a family day" },
        body: { ar: "اسأل عن الأنسب للأطفال والمواعيد.", en: "Ask what suits kids and timings." },
        href: "#lead-capture",
      },
      {
        title: { ar: "شوف الصور", en: "View photos" },
        body: { ar: "طبيعة التجربة بتبان من المشاهد والأنشطة.", en: "The experience is best understood visually." },
        href: "#gallery",
      },
    ],
    caution: {
      ar: "مزارع شجيع تجربة ريفية وبيئية، وليست وجهة علاج طبي مباشر.",
      en: "Shagie Farms is a rural eco experience, not direct medical treatment.",
    },
  },
};

function pickText(text: LocalText, locale: "ar" | "en") {
  return locale === "en" ? text.en : text.ar;
}

const NEED_LABELS_EN: Record<string, string> = {
  body: "physical comfort",
  mind: "mental clarity",
  relax: "relaxation",
};

const ENVIRONMENT_LABELS_EN: Record<string, string> = {
  sea: "sea",
  desert: "desert",
  mountains: "mountains",
  oasis: "oases",
};

const JOURNEY_STYLE_LABELS: Record<string, LocalText> = {
  calm: { ar: "هدوء", en: "calm" },
  exploratory: { ar: "استكشاف", en: "exploration" },
  deep: { ar: "تجربة أعمق", en: "deeper experience" },
};

function getRecommendationBits(
  recommendation: Recommendation | null,
  locale: "ar" | "en",
) {
  if (!recommendation) return [];
  const bits: string[] = [];
  if (recommendation.need) {
    bits.push(
      locale === "en"
        ? NEED_LABELS_EN[recommendation.need] ?? recommendation.need
        : NEED_LABELS[recommendation.need] ?? recommendation.need,
    );
  }
  if (recommendation.environment) {
    bits.push(
      locale === "en"
        ? ENVIRONMENT_LABELS_EN[recommendation.environment] ??
            recommendation.environment
        : ENVIRONMENT_LABELS[recommendation.environment] ??
            recommendation.environment,
    );
  }
  if (recommendation.journeyStyle) {
    const style = JOURNEY_STYLE_LABELS[recommendation.journeyStyle];
    if (style) bits.push(pickText(style, locale));
  }
  return bits;
}

function getRecMatchScore(dest: DestinationFull, rec: Recommendation | null) {
  if (!rec) return 0;
  let score = 0;
  if (dest.id === rec.destinationId) score += 20;
  if (rec.need) {
    for (const treatment of NEED_TO_TREATMENTS[rec.need] ?? []) {
      if (dest.treatments.some((t) => t.includes(treatment))) score += 4;
    }
  }
  if (rec.environment && dest.envClass) {
    const env = dest.envClass.replace(/^env-/, "");
    const normalized = rec.environment === "mountains" ? "mountain" : rec.environment;
    if (env === normalized) score += 5;
  }
  return score;
}

function parseDistance(dest: DestinationFull) {
  return dest.distanceKm ?? 9999;
}

function parseDurationDaysLabel(dest: DestinationFull) {
  const duration = dest.duration ?? "";
  if (duration.includes("يوم واحد")) return 1;
  const match = duration.match(/\d+/);
  return match ? Number(match[0]) : 999;
}

function getAlternativeReason(
  candidate: DestinationFull,
  current: DestinationFull,
  rec: Recommendation | null,
  locale: "ar" | "en",
) {
  if (parseDistance(candidate) < parseDistance(current)) {
    return locale === "en"
      ? "Closer and easier to try first."
      : "أقرب وأسهل كتجربة أولى.";
  }
  if (parseDurationDaysLabel(candidate) < parseDurationDaysLabel(current)) {
    return locale === "en"
      ? "Shorter rhythm if this place feels too long."
      : "إيقاعه أقصر لو المكان ده حاسه طويل.";
  }
  if (rec && getRecMatchScore(candidate, rec) >= getRecMatchScore(current, rec)) {
    return locale === "en"
      ? "Very close to your opening-experience direction."
      : "قريب جدًا من اتجاهك في تجربة البداية.";
  }
  const shared = candidate.treatments.filter((t) =>
    current.treatments.includes(t),
  );
  if (shared.length > 0) {
    return locale === "en"
      ? `Similar because it also supports ${shared[0]}.`
      : `مشابه لأنه مرتبط بـ ${shared[0]}.`;
  }
  return locale === "en"
    ? "A different route worth comparing before deciding."
    : "مسار مختلف يستحق المقارنة قبل القرار.";
}

function getSmartAlternatives(
  current: DestinationFull,
  rec: Recommendation | null,
  locale: "ar" | "en",
) {
  return DESTINATIONS.filter((d) => d.id !== current.id)
    .map((candidate) => {
      const sharedTreatments = candidate.treatments.filter((t) =>
        current.treatments.includes(t),
      ).length;
      const closerBonus = parseDistance(candidate) < parseDistance(current) ? 5 : 0;
      const shorterBonus =
        parseDurationDaysLabel(candidate) < parseDurationDaysLabel(current) ? 3 : 0;
      const sameEnvironment = candidate.environment === current.environment ? 3 : 0;
      const recScore = getRecMatchScore(candidate, rec);
      const score = recScore + sharedTreatments * 4 + closerBonus + shorterBonus + sameEnvironment;
      return {
        dest: localizeDestination(candidate, locale),
        reason: getAlternativeReason(candidate, current, rec, locale),
        score,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);
}

function getExperienceRhythm(
  destId: string,
  locale: "ar" | "en",
  fallback: TimelineStep[],
): TimelineStep[] {
  const rhythms: Record<string, { ar: TimelineStep[]; en: TimelineStep[] }> = {
    safaga: {
      ar: [
        { time: "قبل السفر", icon: "🩺", title: "راجع الملاءمة الطبية", description: "ابدأ بسؤال الطبيب عن الشمس والرمال والمياه المالحة حسب حالتك." },
        { time: "أول يوم", icon: "🌊", title: "افهم البيئة", description: "راقب البحر والهواء والرطوبة قبل أي تعرض طويل." },
        { time: "خلال الإقامة", icon: "☀️", title: "إيقاع بطيء وتدريجي", description: "التجربة هنا ليست زيارة خاطفة؛ الأهم هو التدرج والراحة." },
        { time: "قبل القرار", icon: "💬", title: "اسأل عن المراكز", description: "اجمع معلومات عن الجهات المتاحة ولا تعتبر الصفحة حجزًا أو برنامجًا علاجيًا." },
      ],
      en: [
        { time: "Before travel", icon: "🩺", title: "Check medical fit", description: "Ask your doctor about sun, sand, and saltwater exposure for your case." },
        { time: "First day", icon: "🌊", title: "Read the environment", description: "Notice sea, air, and humidity before any long exposure." },
        { time: "During stay", icon: "☀️", title: "Slow gradual rhythm", description: "This is not a quick visit; comfort and pacing matter most." },
        { time: "Before deciding", icon: "💬", title: "Ask about centers", description: "Collect provider information; this page is not a booking or treatment plan." },
      ],
    },
    siwa: {
      ar: [
        { time: "مرحلة التخطيط", icon: "🧭", title: "احسب المسافة", description: "سيوة بعيدة؛ القرار يبدأ من قدرتك على السفر الطويل." },
        { time: "الوصول", icon: "🌴", title: "ادخل إيقاع الواحة", description: "الإيقاع بطيء وهادئ، وده جزء أساسي من قيمة التجربة." },
        { time: "الأيام التالية", icon: "♨️", title: "اختار بين العيون والملح", description: "حدد هل تريد عيون كبريتية، بحيرات ملح، أم هدوء صحراوي." },
        { time: "قبل الرجوع", icon: "🌙", title: "قيس أثر العزلة", description: "الأهم هنا هو الهدوء والانفصال أكثر من كثرة الأنشطة." },
      ],
      en: [
        { time: "Planning", icon: "🧭", title: "Measure the distance", description: "Siwa is remote; the decision starts with long-travel comfort." },
        { time: "Arrival", icon: "🌴", title: "Enter the oasis rhythm", description: "The slow pace is a core part of the experience." },
        { time: "Next days", icon: "♨️", title: "Choose springs or salt", description: "Decide between sulfur springs, salt lakes, or desert stillness." },
        { time: "Before return", icon: "🌙", title: "Notice the isolation effect", description: "Quiet disconnection matters more than activity count here." },
      ],
    },
    sinai: {
      ar: [
        { time: "اختيار أول", icon: "⛰️", title: "حدد أي سيناء تقصد", description: "العيون، الجبال، المواقع التاريخية، والبحر تجارب مختلفة." },
        { time: "قبل الحركة", icon: "🥾", title: "راجع المجهود", description: "بعض المواقع سهلة، وبعضها يحتاج مشي أو طرق أطول." },
        { time: "أثناء التجربة", icon: "🌿", title: "استكشف بهدوء", description: "الطبيعة البدوية والهواء الجبلي هما قلب التجربة." },
        { time: "بعد المقارنة", icon: "💬", title: "اسأل عن الأنسب", description: "خلي المساعد يقارن لك المواقع حسب التنفس أو الهدوء أو الحركة." },
      ],
      en: [
        { time: "First choice", icon: "⛰️", title: "Choose which Sinai", description: "Springs, mountains, history, and sea are different experiences." },
        { time: "Before moving", icon: "🥾", title: "Check effort level", description: "Some sites are easy; others require walking or longer roads." },
        { time: "During experience", icon: "🌿", title: "Explore calmly", description: "Bedouin nature and mountain air are the core of the visit." },
        { time: "After comparing", icon: "💬", title: "Ask what fits", description: "Let the assistant compare sites by breathing, calm, or movement." },
      ],
    },
    fayoum: {
      ar: [
        { time: "صباحًا", icon: "🚗", title: "خروج قريب من القاهرة", description: "الفكرة هنا سهولة الوصول وتجربة طبيعة من غير سفر مرهق." },
        { time: "منتصف اليوم", icon: "🏞️", title: "اختار مشهدك", description: "بحيرة، وادي، شلالات، أو محمية حسب مزاج اليوم." },
        { time: "العصر", icon: "🧘", title: "راحة خفيفة", description: "الفيوم مناسبة كاستراحة نفسية أكثر من برنامج علاجي." },
        { time: "المساء", icon: "↩", title: "رجوع بسيط", description: "ينفع يوم واحد أو ويكند حسب طاقتك." },
      ],
      en: [
        { time: "Morning", icon: "🚗", title: "Nearby Cairo escape", description: "The strength is easy access to nature without exhausting travel." },
        { time: "Midday", icon: "🏞️", title: "Choose your scene", description: "Lake, valley, waterfalls, or reserve by mood." },
        { time: "Afternoon", icon: "🧘", title: "Light reset", description: "Fayoum works as mental wellness more than a medical program." },
        { time: "Evening", icon: "↩", title: "Simple return", description: "It can be one day or a weekend depending on energy." },
      ],
    },
    bahariya: {
      ar: [
        { time: "قبل السفر", icon: "🏜️", title: "استعد للصحراء", description: "المسافة والطقس وطبيعة التنقل جزء من القرار." },
        { time: "الوصول", icon: "♨️", title: "ابدأ بالعيون", description: "العيون الحارة هي نقطة فهم التجربة قبل الصحراء البيضاء." },
        { time: "الغروب", icon: "🌄", title: "الصحراء البيضاء", description: "المشهد البصري هنا عنصر علاجي نفسي بحد ذاته." },
        { time: "ليلًا", icon: "🌌", title: "هدوء النجوم", description: "التجربة تناسب من يحب الصمت والمساحات الواسعة." },
      ],
      en: [
        { time: "Before travel", icon: "🏜️", title: "Prepare for desert", description: "Distance, weather, and transport style are part of the decision." },
        { time: "Arrival", icon: "♨️", title: "Start with springs", description: "Hot springs help you understand the experience before the white desert." },
        { time: "Sunset", icon: "🌄", title: "White desert", description: "The visual scene itself is part of the mental reset." },
        { time: "Night", icon: "🌌", title: "Stars and quiet", description: "This fits people who enjoy silence and wide open spaces." },
      ],
    },
    "wadi-degla": {
      ar: [
        { time: "قبل الخروج", icon: "🎒", title: "جهز الأساسيات", description: "مياه، كاب، حذاء مريح، وتوقيت بعيد عن الحر." },
        { time: "أول 30 دقيقة", icon: "🥾", title: "مشي خفيف", description: "ابدأ بمسار سهل عشان تقيس طاقتك." },
        { time: "منتصف الزيارة", icon: "📵", title: "ديتوكس سريع", description: "قيمة وادي دجلة في الصمت وقلة التشتيت." },
        { time: "قبل الغروب", icon: "🌇", title: "خروج آمن", description: "خطط للرجوع قبل الظلام لو مش معاك مرشد." },
      ],
      en: [
        { time: "Before leaving", icon: "🎒", title: "Pack basics", description: "Water, cap, comfortable shoes, and cooler timing." },
        { time: "First 30 mins", icon: "🥾", title: "Light walk", description: "Start with an easy route to read your energy." },
        { time: "Mid visit", icon: "📵", title: "Quick detox", description: "Wadi Degla's value is silence and less distraction." },
        { time: "Before sunset", icon: "🌇", title: "Safe exit", description: "Plan to return before dark if you are without a guide." },
      ],
    },
    "shagie-farms": {
      ar: [
        { time: "قبل الحجز", icon: "🥭", title: "اسأل عن الموسم", description: "قيمة التجربة تزيد جدًا في موسم المانجو والأنشطة." },
        { time: "الوصول", icon: "👨‍👩‍👧", title: "يوم عائلي", description: "ابدأ بأنشطة خفيفة مناسبة للأطفال والكبار." },
        { time: "منتصف اليوم", icon: "🌾", title: "تفاعل مع المزرعة", description: "قطف، أكل ريفي، حيوانات، وتجربة طبيعة مباشرة." },
        { time: "قبل الرجوع", icon: "🧠", title: "راحة نفسية بسيطة", description: "دي تجربة eco-therapy خفيفة، مش برنامج علاج طبي." },
      ],
      en: [
        { time: "Before planning", icon: "🥭", title: "Ask about season", description: "The experience is strongest in mango season and active days." },
        { time: "Arrival", icon: "👨‍👩‍👧", title: "Family rhythm", description: "Start with light activities for kids and adults." },
        { time: "Midday", icon: "🌾", title: "Interact with the farm", description: "Picking, rural food, animals, and direct nature." },
        { time: "Before return", icon: "🧠", title: "Light mental reset", description: "This is gentle eco-therapy, not medical treatment." },
      ],
    },
  };

  return rhythms[destId]?.[locale] ?? fallback;
}

/* ─── Sinai Therapeutic Sites Data ─── */
interface TherapeuticSite {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  color: string;
  sections: { title: string; icon: string; content: string[] }[];
  warnings?: string[];
  quickFacts: { label: string; value: string; icon: string }[];
}

const SINAI_SITES: TherapeuticSite[] = [
  {
    id: "wadi-asal",
    name: "وادي عسل",
    subtitle: "البحيرة الكبريتية — رأس سدر",
    icon: "♨️",
    color: "#0e7490",
    sections: [
      {
        title: "النطاق الجغرافي",
        icon: "🗺️",
        content: [
          "موجود جنوب مدينة رأس سدر في جنوب سيناء، حوالي 10 كيلومتر من المدينة، في منطقة صحراوية ساحلية قريبة من خليج السويس.",
          "المكان في مستوى منخفض بسبب الصدوع الجيولوجية التي خلت المياه السخنة تطلع من باطن الأرض.",
          "البيئة صحراوية مكشوفة، اتزرع سور شجري حوالين العين لتوفير جو مناسب للاستشفاء.",
        ],
      },
      {
        title: "المياه الكبريتية",
        icon: "💧",
        content: [
          "المياه طالعة من خزان جوفي عميق جداً، حرارتها حوالي 200 درجة مئوية.",
          "حفرت لنفسها مجرى طبيعي طوله 100 متر، وتتجمع في بحيرة طبيعية مساحتها 150 م² وعمقها مترين.",
          "الحرارة أعلى عند المنبع وتقل في البحيرة، مما يسمح بالاستحمام الآمن.",
        ],
      },
      {
        title: "القيمة العلاجية",
        icon: "🏥",
        content: [
          "الحرارة تساعد على إرخاء العضلات، تخفيف الشد، تحسين الدورة الدموية، وآلام المفاصل والروماتيزم.",
          "الكبريت يُمتص عن طريق الجلد ويعالج الصدفية والإكزيما.",
          "استنشاق البخار يفيد الجهاز التنفسي في حالات الربو والجيوب الأنفية.",
        ],
      },
    ],
    warnings: ["غير مناسب للحوامل", "خطر على مرضى الضغط العالي", "غير مناسب لمرضى الفشل الكلوي"],
    quickFacts: [
      { label: "حرارة المنبع", value: "200°م", icon: "🌡️" },
      { label: "مساحة البحيرة", value: "150 م²", icon: "🏊" },
      { label: "العمق", value: "2 متر", icon: "📏" },
      { label: "التدفق اليومي", value: "20 م³", icon: "💧" },
    ],
  },
  {
    id: "serabit",
    name: "سرابيط الخادم",
    subtitle: "الهضبة الجبلية — جنوب سيناء",
    icon: "⛰️",
    color: "#92400e",
    sections: [
      {
        title: "النطاق الجغرافي",
        icon: "🗺️",
        content: [
          "في قلب جبال جنوب سيناء، على ارتفاع 1100 - 1200 متر فوق سطح البحر.",
          "مناخ جبلي: برد في الشتاء، معتدل في الصيف. الهضبة من حجر رملي وكوارتز، غنية بالفيروز والنحاس.",
        ],
      },
      {
        title: "البيئة الاستشفائية",
        icon: "🧘",
        content: [
          "استشفاء غير مباشر — العزلة والهدوء والبيئة الجبلية.",
          "علاج بالرمال في الصيف لتخفيف آلام الروماتيزم.",
          "غرف ملح من ملح صخري لتحسين التنفس.",
          "معتقدات بدوية عن طاقة أحجار الكوارتز والفيروز.",
        ],
      },
      {
        title: "القيمة التاريخية",
        icon: "🏛️",
        content: [
          "مركز تعدين الفيروز من الأسرة الرابعة في مصر القديمة.",
          "معبد الإلهة حتحور \"سيدة الفيروز\" — مغارات منحوتة ونقوش فريدة.",
          "فيه الأبجدية السينائية الأولية — أقدم نظام كتابة أبجدي معروف وأصل كل الأبجديات.",
        ],
      },
    ],
    quickFacts: [
      { label: "الارتفاع", value: "1,200 م", icon: "🏔️" },
      { label: "الصخور", value: "كوارتز + فيروز", icon: "💎" },
      { label: "التاريخ", value: "الأسرة الرابعة", icon: "🏛️" },
      { label: "أهم اكتشاف", value: "أقدم أبجدية", icon: "✍️" },
    ],
  },
  {
    id: "hammam-musa",
    name: "حمام موسى",
    subtitle: "مدينة الطور — ساحل خليج السويس",
    icon: "♨️",
    color: "#065f46",
    sections: [
      {
        title: "النطاق الجغرافي",
        icon: "🗺️",
        content: [
          "في مدينة الطور على ساحل خليج السويس — بين الجبل والواحة والخليج.",
          "ينابيع مياه كبريتية طبيعية تنبع من تحت الجبل وتصب في أحواض مجهزة.",
          "نقطة جذب رئيسية للسياحة العلاجية في المنطقة.",
        ],
      },
      {
        title: "الخصائص العلاجية",
        icon: "🏥",
        content: [
          "مياه كبريتية دافئة (37°م) متجددة طول العام، غنية بالكبريت والصوديوم والمغنيسيوم والكالسيوم.",
          "علاج الصدفية والإكزيما والروماتيزم وتنشيط الدورة الدموية.",
          "المنطقة غنية بالطحالب المفيدة للبشرة والشعر.",
          "خمس عيون رئيسية تصب في أحواض مجهزة للاستحمام.",
        ],
      },
      {
        title: "القيمة التاريخية",
        icon: "📜",
        content: [
          "مرتبط بالنبي موسى عليه السلام — مرّ بالموقع خلال خروجه من مصر مع بني إسرائيل.",
          "الروايات تقول إن قومه أصيبوا بأمراض جلدية فأرشدهم الله لهذه العيون فاغتسلوا وشُفوا.",
        ],
      },
    ],
    quickFacts: [
      { label: "حرارة المياه", value: "37°م", icon: "🌡️" },
      { label: "عدد العيون", value: "5 عيون", icon: "💧" },
      { label: "المعادن", value: "كبريت + صوديوم", icon: "⚗️" },
      { label: "التدفق", value: "طول العام", icon: "♾️" },
    ],
  },
  {
    id: "uyun-musa",
    name: "عيون موسى",
    subtitle: "ساحل خليج السويس",
    icon: "🌊",
    color: "#1d5770",
    sections: [
      {
        title: "النطاق الجغرافي",
        icon: "🗺️",
        content: [
          "منطقة سياحية وأثرية على ساحل خليج السويس، 35 كم من نفق الشهيد أحمد حمدي.",
          "أول محطة سياحية يراها المسافرون إلى شرم الشيخ.",
        ],
      },
      {
        title: "القيمة التاريخية",
        icon: "📜",
        content: [
          "بعد نجاتهم من فرعون، عانى بنو إسرائيل من العطش فضرب موسى الحجر بعصاه فانفجرت 12 عيناً.",
          "في التوراة ذُكر 12 عين و70 نخلة — ومازالت الـ 70 نخلة موجودة.",
        ],
      },
      {
        title: "جهود الدولة",
        icon: "🏗️",
        content: [
          "تم تطهير 7 عيون وتحليل المياه وتنقيتها وافتتاحها في 10 فبراير 2018.",
          "تحليل المياه أثبت أنها عذبة عن طريق المجلس الأعلى للآثار.",
        ],
      },
    ],
    quickFacts: [
      { label: "عدد العيون", value: "12 عين", icon: "💧" },
      { label: "النخيل", value: "70 نخلة", icon: "🌴" },
      { label: "الافتتاح", value: "2018", icon: "📅" },
      { label: "المسافة", value: "35 كم", icon: "🛣️" },
    ],
  },
];

/* ─── Safaga Therapeutic Elements Data ─── */
interface SafagaElement {
  id: string;
  name: string;
  icon: string;
  color: string;
  content: string[];
}

const SAFAGA_ELEMENTS: SafagaElement[] = [
  {
    id: "geography",
    name: "الموقع الجغرافي",
    icon: "🏔️",
    color: "#0e7490",
    content: [
      "سفاجا محاطة بسلاسل جبال شاهقة تعمل كسياج طبيعي — تمنع الرياح والأتربة والملوثات.",
      "الهواء هناك جاف، نقي جداً، وخالي من الشوائب.",
      "صفاء الجو بيسمح للأشعة فوق البنفسجية توصل بتركيز أعلى وثابت.",
      "العلاج الشمسي (Heliotherapy) في سفاجا أقوى من أماكن ساحلية فيها رطوبة عالية أو ضباب ملحي.",
    ],
  },
  {
    id: "sun",
    name: "الشمس",
    icon: "☀️",
    color: "#d97706",
    content: [
      "سفاجا بتتميز بكثافة أشعة فوق بنفسجية من نوع UVA و UVB — دور مهم في علاج الصدفية.",
      "الشمس بتساعد الجسم يكوّن فيتامين D3 اللي بينظم جهاز المناعة.",
      "أفضل أوقات التعرض: وقت الشروق ووقت الغروب (أشعة طويلة الموجة، أقل ضرراً).",
      "سفاجا فيها سطوع شمسي شبه دائم طول السنة.",
    ],
  },
  {
    id: "sea",
    name: "مياه البحر",
    icon: "🌊",
    color: "#0284c7",
    content: [
      "الخليج مليان جزر وشعاب مرجانية — التيار ضعيف وحركة المياه هادية.",
      "نسبة الملوحة بتوصل لحوالي 35% — رقم عالي جداً.",
      "الجسم بيطفو بسهولة، الضغط على المفاصل بيقل، والإحساس بالألم بيخف.",
      "الدورة الدموية بتتحسن والدم بيوصل للأطراف والجلد بشكل أحسن.",
      "نسبة عنصر السترونشيوم في مياه سفاجا منخفضة — أحد تفسيرات فعاليتها في علاج الصدفية.",
    ],
  },
  {
    id: "sand",
    name: "الرمال السوداء",
    icon: "🏖️",
    color: "#44403c",
    content: [
      "الرمال السوداء غنية بالمعادن وفيها عناصر مشعة طبيعية بنسب آمنة.",
      "العلاج بيتم عن طريق دفن الجسم في الرمال الساخنة لمدة 15 - 30 دقيقة.",
      "الحرارة بتساعد على توسيع الأوعية الدموية، تنشيط الدورة الدموية، تقليل الالتهاب، وتخفيف الألم.",
      "مفيد جداً في حالات الروماتويد، التهاب المفاصل، وآلام العظام.",
    ],
  },
];

const SAFAGA_DISEASES = [
  {
    name: "الصدفية",
    icon: "🩺",
    description: "مرض جلدي سببه خلل في جهاز المناعة — مش معدي ومش مرتبط بالأكل.",
    treatment: "التعرض للشمس مرتين يومياً + نزول البحر بانتظام لمدة أسبوعين لشهر.",
    improvement: "50%",
    warning: "الكورتيزون مش مسموح أثناء العلاج البيئي.",
  },
  {
    name: "الروماتويد",
    icon: "🦴",
    description: "مرض مناعي بيهاجم المفاصل وبيسبب ألم وتورم وتشوه أحياناً.",
    treatment: "الدفن في الرمال الساخنة + جلسات منتظمة لمدة أسبوعين لشهر.",
    improvement: "70-75%",
    warning: "غير مناسب لمرضى القلب والسكر والضغط.",
  },
];

const SAFAGA_CENTERS = [
  { name: "مينا فيل", desc: "رمال سوداء غنية بالمعادن — علاج المفاصل + غوص", icon: "🏨" },
  { name: "خليج أبو سوما", desc: "رمال ناعمة ومياه صافية — العلاج البحري", icon: "🏖️" },
  { name: "لوتس باي", desc: "ملوحة عالية — برامج علاجية بالمياه", icon: "💧" },
];

/* ─── Siwa Therapeutic Sites Data ─── */
const SIWA_SITES: TherapeuticSite[] = [
  {
    id: "ain-birizi",
    name: "العين بريزي",
    subtitle: "الطمي المعدني",
    icon: "♨️",
    color: "#92400e",
    sections: [
      {
        title: "الخصائص",
        icon: "💧",
        content: [
          "مياه كبريتية دافئة + طمي طبيعي غني بالمعادن والحديد.",
          "الفوائد العلاجية: علاج أمراض الجلد وتحسين نضارة البشرة.",
        ],
      },
    ],
    quickFacts: [
      { label: "النوع", value: "كبريتية", icon: "♨️" },
      { label: "الطمي", value: "غني بالحديد", icon: "🧱" },
      { label: "العلاج", value: "أمراض الجلد", icon: "🩺" },
      { label: "البشرة", value: "نضارة", icon: "✨" },
    ],
  },
  {
    id: "bir-wahid",
    name: "بئر واحد",
    subtitle: "العين الساخنة والباردة — التبادل الحراري",
    icon: "🌡️",
    color: "#dc2626",
    sections: [
      {
        title: "الخصائص",
        icon: "💧",
        content: [
          "العين الساخنة: مياه كبريتية حرارية حتى 70°م — استرخاء العضلات وعلاج الروماتيزم.",
          "العين الباردة: بحيرة واسعة للسباحة والاسترخاء النفسي.",
          "التكامل: الانتقال بين الساخنة والباردة يحدث صدمة حرارية تنشط الدورة الدموية.",
        ],
      },
    ],
    quickFacts: [
      { label: "الحرارة", value: "70°م", icon: "🌡️" },
      { label: "التكامل", value: "ساخن + بارد", icon: "🔄" },
      { label: "العلاج", value: "روماتيزم", icon: "🦴" },
      { label: "التأثير", value: "تنشيط الدورة", icon: "❤️" },
    ],
  },
  {
    id: "ain-cleopatra",
    name: "عين كليوباترا",
    subtitle: "عين جوبا — ثقافية واستجمامية",
    icon: "👑",
    color: "#7c3aed",
    sections: [
      {
        title: "الخصائص",
        icon: "💧",
        content: [
          "مياه معدنية وكبريتية مع تباين حراري — باردة صيفاً ودافئة شتاءً.",
          "قرب معبد آمون — ربط الاستشفاء بالقيمة التاريخية.",
          "كانت العروس تستحم فيها قبل الفرح — تقاليد محلية عريقة.",
          "بتساعد على ري النخيل والزيتون القريبة.",
        ],
      },
    ],
    quickFacts: [
      { label: "الحرارة", value: "ثابتة", icon: "🌡️" },
      { label: "التاريخ", value: "معبد آمون", icon: "🏛️" },
      { label: "الاستخدام", value: "سباحة", icon: "🏊" },
      { label: "الطبيعة", value: "معدنية", icon: "⚗️" },
    ],
  },
  {
    id: "salt-lakes",
    name: "بحيرات الملح",
    subtitle: "Thalassotherapy & Halotherapy",
    icon: "🧂",
    color: "#0284c7",
    sections: [
      {
        title: "الخصائص",
        icon: "💧",
        content: [
          "الملوحة تصل لحد 99% — تحتوي على 84 عنصر معدني.",
          "العناصر: المغنيسيوم، البوتاسيوم، الكالسيوم.",
          "الأمراض: الجلدية (صدفية، إكزيما)، آلام المفاصل، تنشيط الدورة الدموية.",
          "العلاج بالطفو: يقلل الضغط على العمود الفقري والمفاصل ويعيد توازن الأملاح.",
        ],
      },
    ],
    quickFacts: [
      { label: "الملوحة", value: "99%", icon: "🧂" },
      { label: "العناصر", value: "84 معدن", icon: "⚗️" },
      { label: "العلاج", value: "بالطفو", icon: "🏊" },
      { label: "الأمراض", value: "جلدية + مفاصل", icon: "🩺" },
    ],
  },
  {
    id: "salt-cave",
    name: "كهف الملح",
    subtitle: "العلاج التنفسي",
    icon: "🫁",
    color: "#065f46",
    sections: [
      {
        title: "الخصائص",
        icon: "💨",
        content: [
          "جزيئات يود وملح صخري — علاج الربو وحساسية الصدر والجيوب الأنفية.",
          "يساعد على توازن الغدة الدرقية.",
          "جلسات زمنية محددة (≈45 دقيقة) مع استرخاء نفسي.",
        ],
      },
    ],
    quickFacts: [
      { label: "المدة", value: "45 دقيقة", icon: "⏱️" },
      { label: "العلاج", value: "تنفسي", icon: "🫁" },
      { label: "المكونات", value: "يود + ملح", icon: "🧂" },
      { label: "الغدة", value: "الدرقية", icon: "⚕️" },
    ],
  },
  {
    id: "dakrour",
    name: "حمامات الرمال — جبل الدكرور",
    subtitle: "العلاج بالدفن في الرمال",
    icon: "🏜️",
    color: "#b45309",
    sections: [
      {
        title: "الخصائص",
        icon: "🏖️",
        content: [
          "دفن جسم المريض في الرمال الساخنة 10-15 دقيقة.",
          "الفوائد: علاج الروماتويد، آلام الظهر والغضاريف والنقرس.",
          "جبل الدكرور يحتفظ بالحرارة مع نشاط إشعاعي منخفض — مثالي للعلاج بالرمل.",
        ],
      },
    ],
    quickFacts: [
      { label: "المدة", value: "10-15 دقيقة", icon: "⏱️" },
      { label: "العلاج", value: "روماتويد", icon: "🦴" },
      { label: "الطريقة", value: "دفن بالرمل", icon: "🏜️" },
      { label: "الإشعاع", value: "منخفض", icon: "☢️" },
    ],
  },
];

const SIWA_QUICK_STATS = [
  { label: "عدد العيون", value: "200", icon: "💧" },
  { label: "عدد الآبار", value: "1,000", icon: "🕳️" },
  { label: "إنتاج المياه", value: "190,000 م³/يوم", icon: "🌊" },
  { label: "مساحة المحمية", value: "7,800 كم²", icon: "🌿" },
  { label: "أنواع النباتات", value: "154 نوع", icon: "🌱" },
  { label: "عدد النخيل", value: "300,000", icon: "🌴" },
];

/* ─── Fayoum Sites Data ─── */
const FAYOUM_SITES: TherapeuticSite[] = [
  {
    id: "wadi-hitan",
    name: "وادي الحيتان",
    subtitle: "تراث عالمي — محمية وادي الريان",
    icon: "🐋",
    color: "#92400e",
    sections: [
      {
        title: "الأهمية العالمية",
        icon: "🌍",
        content: [
          "سجلته اليونسكو في قائمة التراث العالمي عام 2005 — أول موقع طبيعي مصري.",
          "متحف جيولوجي مفتوح — أكثر من 400 حفرية و205 هيكل عظمي كامل.",
          "ساعد العلماء على تتبع تطور الحيتان من ثدييات برية لكائنات بحرية.",
        ],
      },
      {
        title: "التنوع البيولوجي",
        icon: "🦌",
        content: [
          "غزال أبيض ومصري، ثعالب الصحراء، ذئاب، صقر شاهين والصقر الحر.",
          "تضاريس متنوعة: سلاسل جبلية صخرية وتلال رملية — مثالية للرصد الفلكي.",
          "الهواء الجاف يساعد مصابي حساسية الرئة والأمراض التنفسية والروماتيزم.",
        ],
      },
    ],
    quickFacts: [
      { label: "التسجيل", value: "يونسكو 2005", icon: "🏆" },
      { label: "الحفريات", value: "400+", icon: "🦴" },
      { label: "الهياكل", value: "205", icon: "🐋" },
      { label: "البيئة", value: "صحراوية", icon: "🏜️" },
    ],
  },
  {
    id: "uyun-rayan",
    name: "عيون الريان",
    subtitle: "محمية وادي الريان — ينابيع كبريتية",
    icon: "♨️",
    color: "#065f46",
    sections: [
      {
        title: "الينابيع الكبريتية",
        icon: "💧",
        content: [
          "4 ينابيع كبريتية دافئة طبيعية تنبع عبر الصخور.",
          "غنية بكبريتيد الهيدروجين والمغنيسيوم والكالسيوم.",
          "محاطة بغابات نخيل ومراعي خضراء وأكثر من 100 نوع طيور.",
        ],
      },
      {
        title: "الأمراض المعالَجة",
        icon: "🩺",
        content: [
          "الروماتيزم وآلام الظهر والرقبة والمفاصل والانزلاق الغضروفي.",
          "حالات الجلد المزمنة: التهابات، جفاف الجلد، والصدفية.",
          "جلسات علاج طبيعي موسعة لاستفادة العضلات من الاحماء والتوسع الوعائي.",
        ],
      },
    ],
    quickFacts: [
      { label: "العيون", value: "4 ينابيع", icon: "♨️" },
      { label: "المعادن", value: "كبريتيد + كالسيوم", icon: "⚗️" },
      { label: "الطيور", value: "100+ نوع", icon: "🦅" },
      { label: "العلاج", value: "مفاصل + جلد", icon: "🩺" },
    ],
  },
  {
    id: "magic-lake",
    name: "البحيرة المسحورة",
    subtitle: "محمية وادي الريان — استشفاء نفسي",
    icon: "🌈",
    color: "#7c3aed",
    sections: [
      {
        title: "الخصائص",
        icon: "✨",
        content: [
          "بحيرة هادئة بعمق 35 متراً — تتغير ألوان مائها كل ساعة حسب زاوية الشمس.",
          "جبل الدوارة المحيط يحتوي على حُفر طبيعية تسمى \"حفر الملاك\".",
          "منتجع طبيعي مثالي للاسترخاء والتأمل والمشي والتزحلق.",
        ],
      },
      {
        title: "الاستشفاء",
        icon: "🧘",
        content: [
          "مزار مناسب لمن يعانون التوتر اليومي أو مشاكل جلدية بسيطة.",
          "صفاء الجو الصحراوي يجذب الباحثين عن الاسترخاء النفسي.",
        ],
      },
    ],
    quickFacts: [
      { label: "العمق", value: "35 متر", icon: "📏" },
      { label: "الظاهرة", value: "تغيّر الألوان", icon: "🌈" },
      { label: "النوع", value: "استرخاء نفسي", icon: "🧘" },
      { label: "الأنشطة", value: "تأمل + مشي", icon: "🚶" },
    ],
  },
  {
    id: "tunis-village",
    name: "قرية تونس",
    subtitle: "السياحة البيئية والعلاج التقليدي",
    icon: "🏺",
    color: "#b45309",
    sections: [
      {
        title: "البيئة",
        icon: "🌿",
        content: [
          "أراضٍ زراعية خضراء ومنازل من طين الأسواني ونخيل يظللون الطرقات.",
          "نموذج للقرية السياحية المندمجة مع الطبيعة — ورش فخار يدوية تقليدية.",
        ],
      },
      {
        title: "الاستشفاء",
        icon: "🩺",
        content: [
          "تخفيف التوتر الذهني وتحسين المناعة بفضل الهواء وأشعة الشمس.",
          "ممارسات علاجية تقليدية: الحجامة والتدليك الطبيعي لعلاج آلام الظهر والرقبة والعمود الفقري.",
        ],
      },
    ],
    quickFacts: [
      { label: "الطابع", value: "قرية بيئية", icon: "🏡" },
      { label: "الحرف", value: "فخار يدوي", icon: "🏺" },
      { label: "العلاج", value: "حجامة + تدليك", icon: "💆" },
      { label: "الهواء", value: "نقي", icon: "🌬️" },
    ],
  },
];

/* ─── Bahariya Oases Sites Data ─── */
const BAHARIYA_SITES: TherapeuticSite[] = [
  {
    id: "white-desert",
    name: "الصحراء البيضاء",
    subtitle: "محمية طبيعية — تكوينات جيرية وطباشيرية",
    icon: "🏜️",
    color: "#7b7c7d",
    sections: [
      {
        title: "الطبيعة",
        icon: "🌍",
        content: [
          "محمية طبيعية فريدة بتكوينات حجرية منحوتة بفعل الرياح على مدى ملايين السنين — تشبه مناظر كونية.",
          "أنشطة: مشي، تخييم، مراقبة الطبيعة، والتصوير الفوتوغرافي.",
        ],
      },
      {
        title: "الاستشفاء النفسي",
        icon: "🧘",
        content: [
          "الانغماس في البيئة يحفز الشعور بالرهبة (Sense of Awe) — يقلل التوتر والإجهاد النفسي.",
          "يدعم الوعي اللحظي (Mindfulness) وإزالة السموم الرقمية (Digital Detox).",
        ],
      },
    ],
    quickFacts: [
      { label: "النوع", value: "محمية طبيعية", icon: "🌿" },
      { label: "التكوينات", value: "جيرية + طباشيرية", icon: "🪨" },
      { label: "الأنشطة", value: "تخييم + مشي", icon: "⛺" },
      { label: "العلاج", value: "نفسي", icon: "🧘" },
    ],
  },
  {
    id: "black-desert",
    name: "الصحراء السوداء",
    subtitle: "تضاريس بركانية — بازلت وكوارتز",
    icon: "🌑",
    color: "#1e293b",
    sections: [
      {
        title: "الطبيعة",
        icon: "🌋",
        content: [
          "تضاريس بركانية مميزة بصخور البازلت والكوارتز مع تلال وجبال وتنوع جيولوجي واضح.",
        ],
      },
      {
        title: "الاستشفاء",
        icon: "🧘",
        content: [
          "تقليل الضغط العقلي وتعزيز التركيز الذهني والاسترخاء النفسي.",
          "البيئة النقية تتيح الابتعاد عن التلوث والضوضاء — تدعم التعافي من الاحتراق النفسي والإجهاد المزمن.",
        ],
      },
    ],
    quickFacts: [
      { label: "الصخور", value: "بازلت + كوارتز", icon: "🪨" },
      { label: "التأثير", value: "تقليل الضغط", icon: "🧠" },
      { label: "البيئة", value: "نقية وهادئة", icon: "🌬️" },
      { label: "العلاج", value: "احتراق نفسي", icon: "🔥" },
    ],
  },
  {
    id: "crystal-mountain",
    name: "جبل الكريستال",
    subtitle: "متحف طبيعي مفتوح — بلورات كوارتز",
    icon: "💎",
    color: "#7c3aed",
    sections: [
      {
        title: "الخصائص",
        icon: "✨",
        content: [
          "بلورات شفافة من الكوارتز تكشف عن تراكم الرواسب المعدنية والملحية على مدار ملايين السنين.",
          "التأمل في البلورات النادرة يساهم في إعادة التوازن النفسي والعقلي بعد فترات الإجهاد.",
          "يعزز الشعور بالاتصال بالبيئة (Grounding).",
        ],
      },
    ],
    quickFacts: [
      { label: "النوع", value: "كوارتز شفاف", icon: "💎" },
      { label: "العمر", value: "ملايين السنين", icon: "⏳" },
      { label: "العلاج", value: "توازن نفسي", icon: "⚖️" },
      { label: "التقنية", value: "Grounding", icon: "🌍" },
    ],
  },
  {
    id: "gara-cave",
    name: "كهف الجارة",
    subtitle: "تشكيلات صخرية ورسومات العصر الحجري",
    icon: "🕳️",
    color: "#92400e",
    sections: [
      {
        title: "الخصائص",
        icon: "🪨",
        content: [
          "تشكيلات صخرية هابطة وصاعدة تشبه الشلالات الحجرية.",
          "رسومات صخرية تعود للعصر الحجري الحديث.",
        ],
      },
      {
        title: "الاستشفاء",
        icon: "🧘",
        content: [
          "تعزيز التركيز الذهني الكامل والانفصال عن الواقع اليومي.",
          "تحفيز الإثارة المعرفية والجمالية — يدعم التعافي من الاحتراق النفسي.",
        ],
      },
    ],
    quickFacts: [
      { label: "التاريخ", value: "العصر الحجري", icon: "🏛️" },
      { label: "التشكيلات", value: "هابطة + صاعدة", icon: "🪨" },
      { label: "العلاج", value: "تركيز ذهني", icon: "🧠" },
      { label: "التأثير", value: "إثارة معرفية", icon: "💡" },
    ],
  },
  {
    id: "bir-sigam",
    name: "بئر سيجام",
    subtitle: "مياه كبريتية ساخنة ≈45°م",
    icon: "♨️",
    color: "#dc2626",
    sections: [
      {
        title: "الخصائص العلاجية",
        icon: "💧",
        content: [
          "مياه كبريتية ساخنة (≈45°م) لعلاج الروماتيزم والتهاب المفاصل ومشاكل الجهاز الهضمي.",
          "يسهم في الاسترخاء النفسي وتقليل التوتر مع تأثير إيجابي على توازن ميكروبات الأمعاء.",
        ],
      },
    ],
    quickFacts: [
      { label: "الحرارة", value: "45°م", icon: "🌡️" },
      { label: "العلاج", value: "روماتيزم", icon: "🦴" },
      { label: "الهضم", value: "ميكروبيوم", icon: "🦠" },
      { label: "النفسي", value: "استرخاء", icon: "🧘" },
    ],
  },
  {
    id: "sphinx-rock",
    name: "صخرة أبو الهول",
    subtitle: "تشكيل جيولوجي نادر — أيقونة الصحراء",
    icon: "🗿",
    color: "#b45309",
    sections: [
      {
        title: "الاستشفاء",
        icon: "🧠",
        content: [
          "المسار المؤدي للصخرة يتطلب مجهوداً بدنياً (Effort) يتبعه مكافأة بصرية قوية (Reward).",
          "\"حلقة التحدي والمكافأة\" تساعد في تخفيف الاحتراق النفسي وإعادة توجيه الطاقة السلبية.",
        ],
      },
    ],
    quickFacts: [
      { label: "النوع", value: "تشكيل جيولوجي", icon: "🪨" },
      { label: "النحت", value: "عوامل التعرية", icon: "🌬️" },
      { label: "التقنية", value: "Effort-Reward", icon: "🎯" },
      { label: "العلاج", value: "احتراق نفسي", icon: "🔥" },
    ],
  },
  {
    id: "palm-farms",
    name: "مزارع النخيل والنظام الغذائي",
    subtitle: "التطهير الغذائي — Nutritional Detox",
    icon: "🌴",
    color: "#065f46",
    sections: [
      {
        title: "الغذاء العلاجي",
        icon: "🍽️",
        content: [
          "التمور والزيتون وزيت الزيتون والعسل الصحراوي — غذاء طبيعي يدعم الميكروبيوم ويقلل الالتهابات.",
          "التطهير الغذائي (Nutritional Detox): استبدال الأطعمة المصنعة بمكونات طبيعية.",
          "الخبز البدوي (خبز التنور): خالٍ من الخميرة الصناعية — مناسب لمرضى القولون وحساسية الخميرة.",
          "الأعشاب المحلية: الشيح، الحسك، اليانسون الصحراوي — تدعم الاسترخاء والهضم وتهدئة الجهاز العصبي.",
        ],
      },
    ],
    quickFacts: [
      { label: "الغذاء", value: "تمور + زيتون", icon: "🫒" },
      { label: "الخبز", value: "بدوي طبيعي", icon: "🍞" },
      { label: "الأعشاب", value: "شيح + يانسون", icon: "🌿" },
      { label: "العلاج", value: "Detox غذائي", icon: "♻️" },
    ],
  },
  {
    id: "wadi-hiz",
    name: "وادي الحيز",
    subtitle: "قيمة بيئية وأثرية — أقدم كنيسة في الصحراء",
    icon: "⛪",
    color: "#1d5770",
    sections: [
      {
        title: "الخصائص",
        icon: "🏛️",
        content: [
          "جنوب الواحة بحوالي 40-45 كم — منطقة ذات قيمة بيئية وأثرية عالية.",
          "يتميز بوجود أقدم كنيسة في الصحراء الغربية.",
          "من أغنى مناطق زراعة: التمر السيوي والزيتون والرمان.",
        ],
      },
      {
        title: "الاستشفاء",
        icon: "🧘",
        content: [
          "بيئة مثالية للتمارين الخفيفة (تنفس – استطالة).",
          "يمنع الإرهاق الناتج عن الانتقال بين البيئات (Set-Jet Lag).",
          "علاج آلام المفاصل وآلام الظهر والإرهاق العصبي.",
          "الأعشاب الطبية: شيح، كركديه، نعناع بري، حلف بر، سدر.",
        ],
      },
    ],
    quickFacts: [
      { label: "المسافة", value: "40-45 كم", icon: "🛣️" },
      { label: "الأثر", value: "أقدم كنيسة", icon: "⛪" },
      { label: "العلاج", value: "مفاصل + أعصاب", icon: "🦴" },
      { label: "الزراعة", value: "تمر + زيتون", icon: "🌴" },
    ],
  },
];

type TherapeuticSiteEn = {
  name: string;
  subtitle: string;
  sections: { title: string; content: string[] }[];
  warnings?: string[];
  quickFacts: { label: string; value: string }[];
};

const THERAPEUTIC_SITE_EN: Record<string, TherapeuticSiteEn> = {
  "wadi-asal": {
    name: "Wadi Asal",
    subtitle: "Sulfur lake — Ras Sudr",
    sections: [
      {
        title: "Geographic setting",
        content: [
          "Located south of Ras Sudr in South Sinai, about 10 km from the city, in a coastal desert area near the Gulf of Suez.",
          "The site sits in a low geological zone where faults allow hot groundwater to reach the surface.",
          "The setting is open desert; a tree barrier was planted around the spring to make the wellness experience more suitable.",
        ],
      },
      {
        title: "Sulfur water",
        content: [
          "The water comes from a very deep aquifer, with source temperature reported at about 200°C.",
          "It forms a natural 100-meter channel and collects in a natural lake of about 150 m² and 2 meters deep.",
          "The temperature is highest at the source and cools in the lake, allowing safer bathing.",
        ],
      },
      {
        title: "Therapeutic value",
        content: [
          "Heat can relax muscles, reduce tension, support circulation, and ease joint and rheumatic pain.",
          "Sulfur may be absorbed through the skin and is commonly associated with psoriasis and eczema relief.",
          "Steam inhalation may support breathing in asthma and sinus cases.",
        ],
      },
    ],
    warnings: ["Not suitable for pregnancy", "Risky for high blood pressure", "Not suitable for kidney failure"],
    quickFacts: [
      { label: "Source heat", value: "200°C" },
      { label: "Lake area", value: "150 m²" },
      { label: "Depth", value: "2 m" },
      { label: "Daily flow", value: "20 m³" },
    ],
  },
  serabit: {
    name: "Serabit el-Khadim",
    subtitle: "Mountain plateau — South Sinai",
    sections: [
      {
        title: "Geographic setting",
        content: [
          "In the mountains of South Sinai, around 1,100-1,200 meters above sea level.",
          "A mountain climate: cold in winter and milder in summer. The plateau is sandstone and quartz, rich in turquoise and copper.",
        ],
      },
      {
        title: "Wellness environment",
        content: [
          "Indirect wellness through isolation, quiet, and mountain atmosphere.",
          "Summer sand therapy is locally used to ease rheumatic pain.",
          "Rock-salt rooms are used for respiratory support.",
          "Bedouin traditions connect quartz and turquoise with calming energy.",
        ],
      },
      {
        title: "Historical value",
        content: [
          "A turquoise mining center since Egypt's Fourth Dynasty.",
          "Temple of Hathor, the Lady of Turquoise, with carved caves and rare inscriptions.",
          "Home to Proto-Sinaitic inscriptions, one of the earliest known alphabetic writing systems.",
        ],
      },
    ],
    quickFacts: [
      { label: "Elevation", value: "1,200 m" },
      { label: "Rocks", value: "Quartz + turquoise" },
      { label: "History", value: "Fourth Dynasty" },
      { label: "Key find", value: "Early alphabet" },
    ],
  },
  "hammam-musa": {
    name: "Hammam Musa",
    subtitle: "El Tor — Gulf of Suez coast",
    sections: [
      {
        title: "Geographic setting",
        content: [
          "Located in El Tor on the Gulf of Suez coast, between mountain, oasis, and bay.",
          "Natural sulfur springs rise from beneath the mountain and flow into prepared bathing basins.",
          "A major therapeutic tourism point in the area.",
        ],
      },
      {
        title: "Therapeutic properties",
        content: [
          "Warm sulfur water around 37°C, renewed year-round, rich in sulfur, sodium, magnesium, and calcium.",
          "Commonly associated with psoriasis, eczema, rheumatism, and circulation support.",
          "The area contains algae valued locally for skin and hair.",
          "Five main springs flow into prepared bathing pools.",
        ],
      },
      {
        title: "Historical value",
        content: [
          "Associated in local tradition with Prophet Moses during the Exodus route from Egypt.",
          "Stories say the springs were used for skin ailments among his people.",
        ],
      },
    ],
    quickFacts: [
      { label: "Water heat", value: "37°C" },
      { label: "Springs", value: "5" },
      { label: "Minerals", value: "Sulfur + sodium" },
      { label: "Flow", value: "Year-round" },
    ],
  },
  "uyun-musa": {
    name: "Uyun Musa",
    subtitle: "Gulf of Suez coast",
    sections: [
      {
        title: "Geographic setting",
        content: [
          "A tourism and heritage area on the Gulf of Suez coast, 35 km from Ahmed Hamdy Tunnel.",
          "One of the first stops travelers see on the way to Sharm El Sheikh.",
        ],
      },
      {
        title: "Historical value",
        content: [
          "Linked to the story of Moses striking the rock and twelve springs emerging.",
          "Tradition mentions 12 springs and 70 palm trees; the palm trees remain part of the site's identity.",
        ],
      },
      {
        title: "Development work",
        content: [
          "Seven springs were cleaned, analyzed, and reopened on February 10, 2018.",
          "Water analysis by heritage authorities classified it as fresh water.",
        ],
      },
    ],
    quickFacts: [
      { label: "Springs", value: "12" },
      { label: "Palm trees", value: "70" },
      { label: "Reopened", value: "2018" },
      { label: "Distance", value: "35 km" },
    ],
  },
  "ain-birizi": {
    name: "Ain Birizi",
    subtitle: "Mineral mud",
    sections: [
      { title: "Properties", content: ["Warm sulfur water with natural mud rich in minerals and iron.", "Associated with skin wellness and fresher-looking skin."] },
    ],
    quickFacts: [
      { label: "Type", value: "Sulfuric" },
      { label: "Mud", value: "Iron-rich" },
      { label: "Focus", value: "Skin" },
      { label: "Skin", value: "Freshness" },
    ],
  },
  "bir-wahid": {
    name: "Bir Wahed",
    subtitle: "Hot and cold spring — thermal contrast",
    sections: [
      { title: "Properties", content: ["The hot spring reaches up to 70°C and is used for muscle relaxation and rheumatic pain.", "The cold lake supports swimming and psychological relaxation.", "Moving between hot and cold creates thermal contrast that can stimulate circulation."] },
    ],
    quickFacts: [
      { label: "Heat", value: "70°C" },
      { label: "Contrast", value: "Hot + cold" },
      { label: "Focus", value: "Rheumatism" },
      { label: "Effect", value: "Circulation" },
    ],
  },
  "ain-cleopatra": {
    name: "Cleopatra Spring",
    subtitle: "Juba spring — cultural and recreational",
    sections: [
      { title: "Properties", content: ["Mineral and sulfur water with seasonal temperature contrast.", "Close to the Temple of Amun, linking wellness with historical value.", "A local tradition connects the spring with bridal bathing rituals.", "The water also supports nearby palms and olive trees."] },
    ],
    quickFacts: [
      { label: "Temperature", value: "Stable" },
      { label: "History", value: "Amun temple" },
      { label: "Use", value: "Swimming" },
      { label: "Nature", value: "Mineral" },
    ],
  },
  "salt-lakes": {
    name: "Salt Lakes",
    subtitle: "Thalassotherapy and halotherapy",
    sections: [
      { title: "Properties", content: ["Salinity can reach very high levels and the water is mineral-rich.", "Key minerals include magnesium, potassium, and calcium.", "Commonly linked to skin conditions, joint pain, and circulation support.", "Floating reduces pressure on the spine and joints."] },
    ],
    quickFacts: [
      { label: "Salinity", value: "Very high" },
      { label: "Elements", value: "84 minerals" },
      { label: "Method", value: "Floating" },
      { label: "Focus", value: "Skin + joints" },
    ],
  },
  "salt-cave": {
    name: "Salt Cave",
    subtitle: "Respiratory halotherapy",
    sections: [
      { title: "Properties", content: ["Rock-salt and iodine particles are used locally for asthma, chest sensitivity, and sinus comfort.", "May support thyroid balance.", "Sessions are time-limited, usually around 45 minutes, with psychological relaxation."] },
    ],
    quickFacts: [
      { label: "Duration", value: "45 min" },
      { label: "Focus", value: "Respiratory" },
      { label: "Components", value: "Iodine + salt" },
      { label: "Thyroid", value: "Balance" },
    ],
  },
  dakrour: {
    name: "Dakrour Mountain Sand Baths",
    subtitle: "Hot sand burial therapy",
    sections: [
      { title: "Properties", content: ["The body is covered with hot sand for about 10-15 minutes.", "Used locally for rheumatism, back pain, disc issues, and gout.", "Dakrour Mountain retains heat with low natural radiation, making it suitable for sand therapy."] },
    ],
    quickFacts: [
      { label: "Duration", value: "10-15 min" },
      { label: "Focus", value: "Rheumatism" },
      { label: "Method", value: "Sand burial" },
      { label: "Radiation", value: "Low" },
    ],
  },
  "wadi-hitan": {
    name: "Wadi El Hitan",
    subtitle: "World Heritage — Wadi El Rayan Protectorate",
    sections: [
      { title: "Global significance", content: ["UNESCO listed it as a World Heritage Site in 2005, Egypt's first natural site on the list.", "An open geological museum with more than 400 fossils and 205 complete skeletons.", "It helps scientists trace whale evolution from land mammals to sea creatures."] },
      { title: "Biodiversity", content: ["Home to gazelles, desert foxes, wolves, and falcons.", "Varied terrain makes it strong for astronomy watching.", "Dry air may suit people seeking respiratory comfort and a lighter nature reset."] },
    ],
    quickFacts: [
      { label: "Listed", value: "UNESCO 2005" },
      { label: "Fossils", value: "400+" },
      { label: "Skeletons", value: "205" },
      { label: "Environment", value: "Desert" },
    ],
  },
  "uyun-rayan": {
    name: "Rayan Springs",
    subtitle: "Wadi El Rayan Protectorate — sulfur springs",
    sections: [
      { title: "Sulfur springs", content: ["Four natural warm sulfur springs emerge through the rocks.", "Rich in hydrogen sulfide, magnesium, and calcium.", "Surrounded by palms, green pasture, and more than 100 bird species."] },
      { title: "Common uses", content: ["Linked locally to rheumatism, back and neck pain, joint pain, and disc issues.", "Also used for chronic skin discomfort and dryness.", "Warmth may support muscle relaxation and circulation."] },
    ],
    quickFacts: [
      { label: "Springs", value: "4" },
      { label: "Minerals", value: "Sulfur + calcium" },
      { label: "Birds", value: "100+ species" },
      { label: "Focus", value: "Joints + skin" },
    ],
  },
  "magic-lake": {
    name: "Magic Lake",
    subtitle: "Wadi El Rayan — mental wellness",
    sections: [
      { title: "Properties", content: ["A quiet lake around 35 meters deep; its color shifts with the angle of sunlight.", "The surrounding mountain has natural pits known locally as Angel Holes.", "A natural setting for relaxation, walking, meditation, and sand activities."] },
      { title: "Wellness", content: ["Suitable for daily stress relief and light nature reset.", "Clear desert weather attracts visitors looking for psychological calm."] },
    ],
    quickFacts: [
      { label: "Depth", value: "35 m" },
      { label: "Phenomenon", value: "Color shift" },
      { label: "Type", value: "Mental reset" },
      { label: "Activities", value: "Meditation + walking" },
    ],
  },
  "tunis-village": {
    name: "Tunis Village",
    subtitle: "Eco-tourism and traditional wellness",
    sections: [
      { title: "Environment", content: ["Green farmland, mud-brick homes, and palms shading the roads.", "A village model that blends tourism with nature, known for handmade pottery workshops."] },
      { title: "Wellness", content: ["A calming environment that can reduce mental stress and support a lighter mood.", "Traditional practices include cupping and natural massage for back, neck, and spine discomfort."] },
    ],
    quickFacts: [
      { label: "Style", value: "Eco village" },
      { label: "Crafts", value: "Hand pottery" },
      { label: "Wellness", value: "Massage + cupping" },
      { label: "Air", value: "Clean" },
    ],
  },
  "white-desert": {
    name: "White Desert",
    subtitle: "Natural protectorate — limestone and chalk formations",
    sections: [
      { title: "Nature", content: ["A unique protectorate with stone formations carved by wind over millions of years.", "Activities include walking, camping, nature watching, and photography."] },
      { title: "Mental wellness", content: ["Immersion in vast scenery can trigger awe and reduce mental stress.", "Supports mindfulness and digital detox."] },
    ],
    quickFacts: [
      { label: "Type", value: "Protectorate" },
      { label: "Formations", value: "Limestone + chalk" },
      { label: "Activities", value: "Camping + walking" },
      { label: "Focus", value: "Mental" },
    ],
  },
  "black-desert": {
    name: "Black Desert",
    subtitle: "Volcanic terrain — basalt and quartz",
    sections: [
      { title: "Nature", content: ["Distinct volcanic terrain with basalt and quartz rocks, hills, and clear geological variety."] },
      { title: "Wellness", content: ["May help reduce mental pressure and support focus and relaxation.", "Clean, quiet surroundings create distance from pollution and noise."] },
    ],
    quickFacts: [
      { label: "Rocks", value: "Basalt + quartz" },
      { label: "Effect", value: "Stress relief" },
      { label: "Environment", value: "Clean + quiet" },
      { label: "Focus", value: "Burnout" },
    ],
  },
  "crystal-mountain": {
    name: "Crystal Mountain",
    subtitle: "Open natural museum — quartz crystals",
    sections: [
      { title: "Properties", content: ["Transparent quartz crystals reveal mineral and salt deposits accumulated over millions of years.", "Watching rare crystals can support mental reset after stress.", "The place strengthens a sense of grounding with the environment."] },
    ],
    quickFacts: [
      { label: "Type", value: "Clear quartz" },
      { label: "Age", value: "Millions of years" },
      { label: "Focus", value: "Mental balance" },
      { label: "Technique", value: "Grounding" },
    ],
  },
  "gara-cave": {
    name: "Gara Cave",
    subtitle: "Rock formations and Stone Age drawings",
    sections: [
      { title: "Properties", content: ["Rising and hanging rock formations that resemble stone waterfalls.", "Rock drawings date back to the Neolithic period."] },
      { title: "Wellness", content: ["Encourages deep focus and separation from daily noise.", "Cognitive and aesthetic stimulation can support recovery from burnout."] },
    ],
    quickFacts: [
      { label: "History", value: "Stone Age" },
      { label: "Formations", value: "Stalactites + stalagmites" },
      { label: "Focus", value: "Mental focus" },
      { label: "Effect", value: "Cognitive spark" },
    ],
  },
  "bir-sigam": {
    name: "Bir Sigam",
    subtitle: "Hot sulfur water around 45°C",
    sections: [
      { title: "Therapeutic properties", content: ["Hot sulfur water around 45°C, used locally for rheumatism, arthritis, and digestive discomfort.", "May help relaxation and stress reduction with possible support for gut microbiome balance."] },
    ],
    quickFacts: [
      { label: "Heat", value: "45°C" },
      { label: "Focus", value: "Rheumatism" },
      { label: "Digestion", value: "Microbiome" },
      { label: "Mental", value: "Relaxation" },
    ],
  },
  "sphinx-rock": {
    name: "Sphinx Rock",
    subtitle: "Rare geological formation — desert icon",
    sections: [
      { title: "Wellness", content: ["The route requires physical effort followed by a strong visual reward.", "This effort-reward loop can ease burnout and redirect negative energy."] },
    ],
    quickFacts: [
      { label: "Type", value: "Geological formation" },
      { label: "Sculpted by", value: "Erosion" },
      { label: "Technique", value: "Effort-reward" },
      { label: "Focus", value: "Burnout" },
    ],
  },
  "palm-farms": {
    name: "Palm Farms and Diet",
    subtitle: "Nutritional detox",
    sections: [
      { title: "Therapeutic food", content: ["Dates, olives, olive oil, and desert honey form a natural diet that may support the microbiome and reduce inflammation.", "Nutritional detox means replacing processed foods with natural ingredients.", "Bedouin bread is traditionally made without industrial yeast.", "Local herbs such as wormwood, karkade, wild mint, and sidr support digestion and calm."] },
    ],
    quickFacts: [
      { label: "Food", value: "Dates + olives" },
      { label: "Bread", value: "Natural Bedouin" },
      { label: "Herbs", value: "Wormwood + anise" },
      { label: "Focus", value: "Nutritional detox" },
    ],
  },
  "wadi-hiz": {
    name: "Wadi El Heiz",
    subtitle: "Eco and heritage value — ancient desert church",
    sections: [
      { title: "Properties", content: ["South of the oasis by about 40-45 km; an area with high environmental and heritage value.", "Known for one of the oldest churches in Egypt's Western Desert.", "One of the richest agricultural areas for Siwan dates, olives, and pomegranates."] },
      { title: "Wellness", content: ["Good for light exercises such as breathing and stretching.", "Helps reduce fatigue from moving between different environments.", "Locally associated with joint pain, back pain, and nervous exhaustion relief.", "Medicinal herbs include wormwood, hibiscus, wild mint, and sidr."] },
    ],
    quickFacts: [
      { label: "Distance", value: "40-45 km" },
      { label: "Heritage", value: "Ancient church" },
      { label: "Focus", value: "Joints + nerves" },
      { label: "Farming", value: "Dates + olives" },
    ],
  },
};

const SAFAGA_ELEMENTS_EN: Record<string, { name: string; content: string[] }> = {
  geography: {
    name: "Geographic setting",
    content: [
      "Safaga is surrounded by high mountain chains that act as a natural barrier against wind, dust, and pollutants.",
      "The air is dry, clean, and low in impurities.",
      "Clear skies allow ultraviolet rays to arrive with stronger and more stable intensity.",
      "Heliotherapy in Safaga can be stronger than humid or misty coastal locations.",
    ],
  },
  sun: {
    name: "Sunlight",
    content: [
      "Safaga is known for high UVA and UVB exposure, often discussed in relation to psoriasis care.",
      "Sunlight helps the body produce vitamin D3, which is connected to immune regulation.",
      "Best exposure times are sunrise and sunset, when rays are longer and gentler.",
      "Safaga has almost continuous sunshine throughout the year.",
    ],
  },
  sea: {
    name: "Sea water",
    content: [
      "The gulf has islands and coral reefs, so currents are weaker and water movement is calmer.",
      "Salinity is reported around 35%, a high level compared with many seas.",
      "The body floats more easily, reducing joint pressure and pain sensation.",
      "Circulation can improve, helping blood reach the skin and limbs more comfortably.",
      "Low strontium in Safaga water is one explanation often discussed for its psoriasis value.",
    ],
  },
  sand: {
    name: "Black sand",
    content: [
      "Black sand is mineral-rich and contains safe low levels of natural radioactive elements.",
      "Sand therapy is usually done by covering the body with hot sand for 15-30 minutes.",
      "Heat may expand blood vessels, stimulate circulation, reduce inflammation, and ease pain.",
      "It is commonly associated with rheumatoid conditions, arthritis, and bone pain.",
    ],
  },
};

const SAFAGA_DISEASES_EN: Record<string, { name: string; description: string; treatment: string; warning: string }> = {
  الصدفية: {
    name: "Psoriasis",
    description: "A non-contagious immune-related skin condition; it is not caused by food.",
    treatment: "Sun exposure twice daily plus regular sea bathing for two to four weeks.",
    warning: "Cortisone should not be used during environmental therapy without medical supervision.",
  },
  الروماتويد: {
    name: "Rheumatoid arthritis",
    description: "An autoimmune condition affecting joints, causing pain, swelling, and sometimes deformity.",
    treatment: "Hot sand burial with regular sessions for two to four weeks.",
    warning: "Not suitable for some heart, diabetes, or blood pressure patients.",
  },
};

const SAFAGA_CENTERS_EN: Record<string, { name: string; desc: string }> = {
  "مينا فيل": { name: "Menaville", desc: "Mineral-rich black sand — joint care + diving" },
  "خليج أبو سوما": { name: "Abu Soma Bay", desc: "Soft sand and clear water — marine therapy" },
  "لوتس باي": { name: "Lotus Bay", desc: "High salinity — water-based wellness programs" },
};

const SIWA_QUICK_STATS_EN = [
  { label: "Springs", value: "200" },
  { label: "Wells", value: "1,000" },
  { label: "Water output", value: "190,000 m³/day" },
  { label: "Reserve area", value: "7,800 km²" },
  { label: "Plant species", value: "154" },
  { label: "Palm trees", value: "300,000" },
];

function localizeTherapeuticSite(
  site: TherapeuticSite,
  locale: "ar" | "en",
): TherapeuticSite {
  if (locale !== "en") return site;
  const en = THERAPEUTIC_SITE_EN[site.id];
  if (!en) return site;
  return {
    ...site,
    name: en.name,
    subtitle: en.subtitle,
    sections: site.sections.map((section, index) => ({
      ...section,
      title: en.sections[index]?.title ?? section.title,
      content: en.sections[index]?.content ?? section.content,
    })),
    warnings: en.warnings ?? site.warnings,
    quickFacts: site.quickFacts.map((fact, index) => ({
      ...fact,
      label: en.quickFacts[index]?.label ?? fact.label,
      value: en.quickFacts[index]?.value ?? fact.value,
    })),
  };
}

function localizeSafagaElement(
  element: SafagaElement,
  locale: "ar" | "en",
): SafagaElement {
  if (locale !== "en") return element;
  const en = SAFAGA_ELEMENTS_EN[element.id];
  if (!en) return element;
  return { ...element, name: en.name, content: en.content };
}

function localizeSafagaDisease(
  disease: (typeof SAFAGA_DISEASES)[number],
  locale: "ar" | "en",
) {
  if (locale !== "en") return disease;
  const en = SAFAGA_DISEASES_EN[disease.name];
  return en ? { ...disease, ...en } : disease;
}

function localizeSafagaCenter(
  center: (typeof SAFAGA_CENTERS)[number],
  locale: "ar" | "en",
) {
  if (locale !== "en") return center;
  const en = SAFAGA_CENTERS_EN[center.name];
  return en ? { ...center, ...en } : center;
}

function localizeSiwaQuickStat(
  stat: (typeof SIWA_QUICK_STATS)[number],
  index: number,
  locale: "ar" | "en",
) {
  if (locale !== "en") return stat;
  const en = SIWA_QUICK_STATS_EN[index];
  return en ? { ...stat, ...en } : stat;
}

export default function DestinationDetailPage() {
  const { locale } = useTranslations();
  const params = useParams();
  const id = params?.id as string;
  const rawDest = getDestById(id);
  const dest = rawDest ? localizeDestination(rawDest, locale) : null;
  const [activeTab, setActiveTab] = useState("overview");
  const [suitabilityView, setSuitabilityView] =
    useState<SuitabilityView>("fit");
  const { recommendation, loaded: recommendationLoaded } = useRecommendation();

  // Track this destination as recently viewed so /destinations can surface
  // a "شفت مؤخراً" rail on next visit. Most-recent-first, max 5.
  useEffect(() => {
    if (!id || typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem("waaha_recent_destinations");
      const list: string[] = raw ? JSON.parse(raw) : [];
      const next = [id, ...list.filter((x) => x !== id)].slice(0, 5);
      localStorage.setItem("waaha_recent_destinations", JSON.stringify(next));
    } catch {}
  }, [id]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title:
            dest?.name ||
            (locale === "en" ? "Therapeutic destination" : "وجهة علاجية"),
          text: dest?.description || "",
          url,
        });
      } catch {
        /* user cancelled */
      }
    } else {
      await navigator.clipboard.writeText(url);
      showToast(
        locale === "en" ? "Link copied!" : "تم نسخ الرابط!",
        "success",
      );
    }
  };

  const [activeSiteId, setActiveSiteId] = useState(SINAI_SITES[0].id);
  const [activeSiwaId, setActiveSiwaId] = useState(SIWA_SITES[0].id);
  const [activeFayoumId, setActiveFayoumId] = useState(FAYOUM_SITES[0].id);
  const [activeBahariyaId, setActiveBahariyaId] = useState(BAHARIYA_SITES[0].id);

  if (!dest) {
    return (
      <SiteLayout>
        <div
          dir={locale === "en" ? "ltr" : "rtl"}
          className="min-h-screen flex items-center justify-center"
        >
          <div className="text-center">
            <h1
              className="text-3xl font-bold mb-4"
              style={{ color: "#12394d", fontFamily: "var(--font-display)" }}
            >
              {locale === "en" ? "Destination not found" : "الوجهة غير موجودة"}
            </h1>
            <Link
              href="/"
              className="inline-block px-6 py-3 rounded-full text-white"
              style={{ backgroundColor: "#1d5770" }}
            >
              {locale === "en" ? "Back to home" : "العودة للرئيسية"}
            </Link>
          </div>
        </div>
      </SiteLayout>
    );
  }

  const baseTabs = getBaseTabs(locale);
  const specialTab = getSpecialTab(id, locale);
  const TABS = specialTab ? [...baseTabs, specialTab] : baseTabs;
  const sinaiSites = SINAI_SITES.map((site) => localizeTherapeuticSite(site, locale));
  const safagaElements = SAFAGA_ELEMENTS.map((el) => localizeSafagaElement(el, locale));
  const safagaDiseases = SAFAGA_DISEASES.map((disease) => localizeSafagaDisease(disease, locale));
  const safagaCenters = SAFAGA_CENTERS.map((center) => localizeSafagaCenter(center, locale));
  const siwaSites = SIWA_SITES.map((site) => localizeTherapeuticSite(site, locale));
  const siwaQuickStats = SIWA_QUICK_STATS.map((stat, index) =>
    localizeSiwaQuickStat(stat, index, locale),
  );
  const fayoumSites = FAYOUM_SITES.map((site) => localizeTherapeuticSite(site, locale));
  const bahariyaSites = BAHARIYA_SITES.map((site) => localizeTherapeuticSite(site, locale));
  const activeSinaiSite = sinaiSites.find((s) => s.id === activeSiteId)!;
  const activeSiwaSite = siwaSites.find((s) => s.id === activeSiwaId)!;
  const activeFayoumSite = fayoumSites.find((s) => s.id === activeFayoumId)!;
  const activeBahariyaSite = bahariyaSites.find((s) => s.id === activeBahariyaId)!;
  const uxProfile = DESTINATION_UX[dest.id];
  const recommendationBits = getRecommendationBits(recommendation, locale);
  const isRecommendedDestination = recommendation?.destinationId === dest.id;
  const recommendationMatchScore = rawDest
    ? getRecMatchScore(rawDest, recommendation)
    : 0;
  const smartAlternatives = rawDest
    ? getSmartAlternatives(rawDest, recommendation, locale)
    : [];
  const rhythmSteps = getExperienceRhythm(
    dest.id,
    locale,
    getDayForDestination(dest.id, locale),
  );
  const heroFacts = [
    {
      label: locale === "en" ? "Distance" : "المسافة",
      value: dest.distanceKm
        ? `${dest.distanceKm} ${locale === "en" ? "km" : "كم"}`
        : "—",
      icon: "📍",
    },
    {
      label: locale === "en" ? "Rhythm" : "الإيقاع",
      value: dest.duration || "—",
      icon: "⏱️",
    },
    {
      label: locale === "en" ? "Effort" : "المجهود",
      value: dest.difficulty || (locale === "en" ? "Easy" : "سهل"),
      icon: "⚑",
    },
    {
      label: locale === "en" ? "Best start" : "أفضل بداية",
      value:
        dest.bestMonths?.[0] === 10
          ? locale === "en"
            ? "October"
            : "أكتوبر"
          : dest.bestMonths?.[0]
            ? String(dest.bestMonths[0])
            : locale === "en"
              ? "Anytime"
              : "طوال العام",
      icon: "☀️",
    },
  ];

  return (
    <SiteLayout>
      {/* SEO: TouristAttraction + Breadcrumb + FAQ schemas. Even though this
          is a client component, modern Google crawlers run JS and pick up
          JSON-LD rendered after hydration. (For perfect crawler coverage we
          could split data fetching into a server component, but the page is
          1700 lines — diminishing returns vs current setup.) */}
      <JsonLd
        data={[
          // Including aggregateRating with real review count is the
          // single biggest SERP-CTR win available — Google shows
          // ★★★★☆ stars next to the result.
          destinationSchema(dest, getDestinationRating(dest.id)),
          // Per-review schemas for individual quotes
          ...(TESTIMONIALS_BY_DEST[dest.id] ?? []).map((t) =>
            reviewSchema({
              author: t.name,
              rating: t.rating,
              body: t.quote,
              date: t.date ?? "2025-01-01",
              itemName: dest.name,
              itemUrl: `${SITE_URL}/destination/${dest.id}`,
            }),
          ),
          breadcrumbSchema([
            {
              name: locale === "en" ? "Home" : "الرئيسية",
              url: `${SITE_URL}/home`,
            },
            {
              name: locale === "en" ? "Destinations" : "الوجهات",
              url: `${SITE_URL}/destinations`,
            },
            { name: dest.name, url: `${SITE_URL}/destination/${dest.id}` },
          ]),
          faqSchema(getFAQForDestination(dest.id)),
        ]}
      />

      {/* Sticky section navigation — appears on scroll */}
      <SectionNav />
      {/* Floating bottom action bar */}
      <StickyBottomBar destName={dest.name} destId={dest.id} />

      <div dir={locale === "en" ? "ltr" : "rtl"}>
        {/* Cinematic Hero */}
        <section className="relative min-h-[calc(100svh-72px)] overflow-hidden bg-[#07111a] pt-24">
          <Image
            src={dest.image}
            alt={
              locale === "en"
                ? `${dest.name} — Therapeutic tourism in Egypt — ${dest.description}`
                : `${dest.name} — السياحة الاستشفائية في مصر — ${dest.description}`
            }
            fill
            sizes="100vw"
            className="object-cover scale-105 animate-[kenBurns_16s_ease-out_forwards]"
            priority
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,17,26,0.92),rgba(7,17,26,0.42),rgba(7,17,26,0.88))]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07111a] via-transparent to-[#07111a]/70" />
          <div
            className="absolute inset-x-0 bottom-0 h-36 bg-[repeating-linear-gradient(90deg,rgba(145,177,73,0.14)_0_1px,transparent_1px_90px)] opacity-70"
            aria-hidden
          />

          <div className="relative mx-auto flex min-h-[calc(100svh-72px)] max-w-6xl flex-col justify-end px-4 pb-8">
            <div className="grid items-end gap-6 lg:grid-cols-[1fr_380px]">
              <div className="pb-4">
                <div className="mb-5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-bold text-white backdrop-blur-xl">
                    <span>{dest.envIcon}</span>
                    <span>{dest.environment}</span>
                  </span>
                  <span className="inline-flex rounded-full bg-[#91b149] px-4 py-2 text-sm font-black text-[#07111a]">
                    {dest.treatments?.slice(0, 2).join(" · ")}
                  </span>
                </div>
                <h1
                  className="max-w-3xl text-6xl font-black leading-[0.95] text-white md:text-8xl"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {dest.name}
                </h1>
                <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/78 md:text-2xl">
                  {dest.description}
                </p>
                {dest.pitch && (
                  <p className="mt-4 max-w-2xl border-r-4 border-[#91b149] pr-4 text-sm font-bold leading-relaxed text-white/85 md:text-base">
                    {dest.pitch}
                  </p>
                )}
                {uxProfile && (
                  <div className="mt-7 flex flex-wrap gap-2">
                    <a
                      href="#decision"
                      className="inline-flex h-12 items-center rounded-full bg-[#91b149] px-6 text-sm font-black text-[#07111a] no-underline transition-all hover:-translate-y-0.5 hover:bg-[#a3c45a]"
                    >
                      {locale === "en" ? "Is it right for me?" : "هل مناسب لي؟"}
                    </a>
                    <a
                      href="#experience-path"
                      className="inline-flex h-12 items-center rounded-full border border-white/25 bg-white/10 px-6 text-sm font-bold text-white no-underline backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:bg-white/18"
                    >
                      {locale === "en" ? "Explore the path" : "استكشف المسار"}
                    </a>
                    <Link
                      href={`/ai-guide?destination=${dest.id}`}
                      className="inline-flex h-12 items-center rounded-full border border-white/25 bg-white/10 px-6 text-sm font-bold text-white no-underline backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:bg-white/18"
                    >
                      {locale === "en" ? "Ask AI" : "اسأل المساعد"}
                    </Link>
                  </div>
                )}
              </div>

              {uxProfile && (
                <div className="rounded-[1.75rem] border border-white/18 bg-[#0c1724]/70 p-4 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-2xl">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#91b149]">
                        {locale === "en" ? "Decision Console" : "لوحة القرار"}
                      </p>
                      <h2
                        className="mt-1 text-xl font-black text-white"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {locale === "en" ? "Read this place fast" : "اقرأ المكان بسرعة"}
                      </h2>
                    </div>
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-2xl">
                      {dest.envIcon}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {heroFacts.map((fact) => (
                      <div
                        key={fact.label}
                        className="rounded-2xl border border-white/10 bg-white/[0.07] p-3"
                      >
                        <div className="mb-2 text-lg">{fact.icon}</div>
                        <p className="text-[11px] font-bold text-white/45">
                          {fact.label}
                        </p>
                        <p className="mt-0.5 text-sm font-black text-white">
                          {fact.value}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 rounded-2xl bg-[#91b149]/12 p-4">
                    <p className="text-sm font-bold leading-relaxed text-white/82">
                      {pickText(uxProfile.decision, locale)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {recommendationLoaded && recommendation && uxProfile && (
          <section className="bg-[#f5f8fa] px-4 pt-8 dark:bg-[#0a151f]">
            <div className="mx-auto max-w-6xl">
              <div className="overflow-hidden rounded-2xl border border-[#d0dde4] bg-white shadow-sm dark:border-[#1e3a5f] dark:bg-[#162033]">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px]">
                  <div className="p-5 md:p-6">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#91b149]">
                      {locale === "en" ? "From your opening experience" : "من تجربة البداية"}
                    </p>
                    <h2
                      className="text-2xl font-black text-[#12394d] dark:text-white md:text-3xl"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {isRecommendedDestination
                        ? locale === "en"
                          ? `This is your main suggestion`
                          : `ده ترشيحك الأساسي`
                        : locale === "en"
                          ? `${dest.name} is an alternative path`
                          : `${dest.name} بديل ممكن تقارنه`}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#7b7c7d] dark:text-white/60">
                      {isRecommendedDestination
                        ? locale === "en"
                          ? `We suggested it because your answers pointed toward ${recommendationBits.join(" + ")}.`
                          : `رشحناه لأن إجاباتك كانت رايحة ناحية ${recommendationBits.join(" + ")}.`
                        : locale === "en"
                          ? `Your main suggestion is different, but this place still shares part of your direction. Use it for comparison before deciding.`
                          : `ترشيحك الأساسي مختلف، لكن المكان ده لسه قريب من جزء من اتجاهك. استخدمه للمقارنة قبل القرار.`}
                    </p>
                    {!isRecommendedDestination && (
                      <Link
                        href={`/destination/${recommendation.destinationId}`}
                        className="mt-4 inline-flex h-10 items-center rounded-full bg-[#1d5770] px-4 text-sm font-bold text-white no-underline transition-colors hover:bg-[#174860]"
                      >
                        {locale === "en" ? "View my main suggestion" : "شوف ترشيحي الأساسي"}
                      </Link>
                    )}
                  </div>
                  <div className="border-t border-[#d0dde4] bg-[#f5f8fa] p-5 dark:border-[#1e3a5f] dark:bg-[#0a151f] lg:border-r lg:border-t-0">
                    <p className="text-xs font-bold text-[#7b7c7d] dark:text-white/50">
                      {locale === "en" ? "Match strength" : "قوة الملاءمة"}
                    </p>
                    <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#d0dde4] dark:bg-[#1e3a5f]">
                      <div
                        className="h-full rounded-full bg-gradient-to-l from-[#91b149] to-[#1d5770]"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(22, recommendationMatchScore * 5),
                          )}%`,
                        }}
                      />
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {recommendationBits.map((bit) => (
                        <span
                          key={bit}
                          className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#12394d] dark:bg-[#162033] dark:text-white"
                        >
                          {bit}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {uxProfile && (
          <section
            id="decision"
            className="bg-[#07111a] px-4 py-10"
          >
            <div className="mx-auto max-w-6xl">
              <SuitabilityPanel
                destName={dest.name}
                locale={locale}
                profile={uxProfile}
                activeView={suitabilityView}
                onChange={setSuitabilityView}
              />
            </div>
          </section>
        )}

        {uxProfile && (
          <section
            id="experience-path"
            className="bg-[#07111a] px-4 py-10"
          >
            <div className="mx-auto max-w-6xl">
              <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#91b149]">
                    {locale === "en" ? "Experience path" : "مسار فهم المكان"}
                  </p>
                  <h2
                    className="text-2xl font-black text-white md:text-4xl"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {locale === "en"
                      ? "What should I check first?"
                      : "أبدأ أفهم المكان منين؟"}
                  </h2>
                </div>
                <Link
                  href="/destinations"
                  className="text-sm font-bold text-[#91b149] no-underline hover:text-white"
                >
                  {locale === "en" ? "Compare all places" : "قارن بكل الأماكن"}
                </Link>
              </div>

              <div className="relative grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="pointer-events-none absolute left-8 right-8 top-12 hidden h-px bg-gradient-to-l from-transparent via-[#91b149]/45 to-transparent md:block" />
                {uxProfile.journey.map((step, index) => (
                  <JourneyCard
                    key={pickText(step.title, locale)}
                    index={index}
                    step={step}
                    locale={locale}
                    onTab={(tab) => {
                      setActiveTab(tab);
                      setTimeout(() => {
                        document
                          .getElementById("overview")
                          ?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }, 0);
                    }}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {smartAlternatives.length > 0 && (
          <section className="bg-[#f5f8fa] px-4 pb-8 dark:bg-[#0a151f]">
            <div className="mx-auto max-w-6xl">
              <div className="mb-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#91b149]">
                  {locale === "en" ? "Compare before deciding" : "قارن قبل القرار"}
                </p>
                <h2
                  className="text-2xl font-black text-[#12394d] dark:text-white md:text-3xl"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {locale === "en"
                    ? "Maybe one of these fits better"
                    : "ممكن بديل من دول يناسبك أكتر"}
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {smartAlternatives.map(({ dest: alternative, reason }) => (
                  <Link
                    key={alternative.id}
                    href={`/destination/${alternative.id}`}
                    className="group grid grid-cols-[112px_1fr] overflow-hidden rounded-2xl border border-[#d0dde4] bg-white text-start no-underline shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#91b149] hover:shadow-md dark:border-[#1e3a5f] dark:bg-[#162033] sm:grid-cols-[160px_1fr]"
                  >
                    <div className="relative min-h-36 overflow-hidden">
                      <Image
                        src={alternative.image}
                        alt={alternative.name}
                        fill
                        sizes="160px"
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    </div>
                    <div className="p-4">
                      <span className="mb-2 inline-flex rounded-full bg-[#f0f7ed] px-2.5 py-1 text-[11px] font-bold text-[#6a8435] dark:bg-[#91b149]/15 dark:text-[#91b149]">
                        {alternative.envIcon} {alternative.environment}
                      </span>
                      <h3
                        className="text-lg font-black text-[#12394d] dark:text-white"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {alternative.name}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#7b7c7d] dark:text-white/60">
                        {reason}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-bold text-[#7b7c7d] dark:text-white/40">
                        {alternative.distanceKm && (
                          <span>
                            📍 {alternative.distanceKm} {locale === "en" ? "km" : "كم"}
                          </span>
                        )}
                        {alternative.duration && <span>⏱️ {alternative.duration}</span>}
                        {alternative.difficulty && <span>⚑ {alternative.difficulty}</span>}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Main Content */}
        <section id="overview" className="max-w-6xl mx-auto px-4 py-12 pt-8">
          <div className="flex flex-col lg:flex-row gap-10">
            {/* Content Area */}
            <div className="flex-1 min-w-0">
              {/* Share Button */}
              <div className="flex justify-end mb-6">
                <button
                  onClick={handleShare}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full border-2 transition-colors hover:text-white"
                  style={{
                    borderColor: "#1d5770",
                    color: "#1d5770",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#1d5770";
                    e.currentTarget.style.color = "#fff";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                    e.currentTarget.style.color = "#1d5770";
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                    />
                  </svg>
                  {locale === "en" ? "Share" : "مشاركة"}
                </button>
              </div>

              {/* Tabs */}
              <div className="flex flex-wrap gap-2 mb-8 border-b-2 border-gray-200 pb-1">
                {TABS.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-5 py-3 text-sm md:text-base font-semibold rounded-t-lg transition-colors relative -mb-[3px] ${
                      activeTab === tab.key
                        ? "text-white"
                        : "hover:bg-gray-100"
                    }`}
                    style={{
                      backgroundColor:
                        activeTab === tab.key ? "#1d5770" : "transparent",
                      color: activeTab === tab.key ? "#fff" : "#7b7c7d",
                      fontFamily: "var(--font-display)",
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
                {activeTab === "overview" && (
                  <div>
                    <h2
                      className="text-2xl font-bold mb-4"
                      style={{
                        color: "#12394d",
                        fontFamily: "var(--font-display)",
                      }}
                    >
                      {locale === "en"
                        ? `About ${dest.name}`
                        : `نبذة عن ${dest.name}`}
                    </h2>
                    <p
                      className="text-lg leading-relaxed"
                      style={{ color: "#7b7c7d" }}
                    >
                      {dest.longDescription}
                    </p>
                  </div>
                )}

                {activeTab === "benefits" && (
                  <div>
                    <h2
                      className="text-2xl font-bold mb-6"
                      style={{
                        color: "#12394d",
                        fontFamily: "var(--font-display)",
                      }}
                    >
                      {locale === "en"
                        ? "Therapeutic Benefits"
                        : "الفوائد العلاجية"}
                    </h2>
                    <ul className="space-y-4">
                      {dest.benefits?.map((benefit: { icon: string; text: string }, i: number) => (
                        <li key={i} className="flex items-start gap-3">
                          <span
                            className="mt-1 w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: "#91b149" }}
                          >
                            <svg
                              className="w-3.5 h-3.5 text-white"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={3}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          </span>
                          <span
                            className="text-base leading-relaxed"
                            style={{ color: "#12394d" }}
                          >
                            {benefit.icon} {benefit.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeTab === "timing" && (
                  <div>
                    <h2
                      className="text-2xl font-bold mb-6"
                      style={{
                        color: "#12394d",
                        fontFamily: "var(--font-display)",
                      }}
                    >
                      {locale === "en"
                        ? "Best time to visit"
                        : "أفضل وقت للزيارة"}
                    </h2>
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="p-5 rounded-xl bg-green-50 border border-green-200">
                        <h3
                          className="font-bold text-lg mb-3 flex items-center gap-2"
                          style={{ color: "#91b149" }}
                        >
                          <svg
                            className="w-5 h-5"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                              clipRule="evenodd"
                            />
                          </svg>
                          {locale === "en" ? "Ideal months" : "الأشهر المثالية"}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {dest.bestMonths?.map(
                            (month: number, i: number) => (
                              <span
                                key={i}
                                className="px-3 py-1.5 rounded-full text-sm text-white font-medium"
                                style={{ backgroundColor: "#91b149" }}
                              >
                                {month}
                              </span>
                            )
                          )}
                        </div>
                      </div>
                      <div className="p-5 rounded-xl bg-amber-50 border border-amber-200">
                        <h3 className="font-bold text-lg mb-3 flex items-center gap-2 text-amber-600">
                          <svg
                            className="w-5 h-5"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                              clipRule="evenodd"
                            />
                          </svg>
                          {locale === "en" ? "Acceptable months" : "أشهر مقبولة"}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {dest.okMonths?.map(
                            (month: number, i: number) => (
                              <span
                                key={i}
                                className="px-3 py-1.5 rounded-full text-sm font-medium bg-amber-200 text-amber-800"
                              >
                                {month}
                              </span>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "why" && (
                  <div>
                    <h2
                      className="text-2xl font-bold mb-6"
                      style={{
                        color: "#12394d",
                        fontFamily: "var(--font-display)",
                      }}
                    >
                      {locale === "en"
                        ? `Why ${dest.name}?`
                        : `لماذا ${dest.name}؟`}
                    </h2>
                    <div className="space-y-4">
                      {dest.reasons?.map((reason: string, i: number) => (
                        <div
                          key={i}
                          className="flex items-start gap-4 p-4 rounded-xl bg-gray-50"
                        >
                          <span
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                            style={{ backgroundColor: "#1d5770" }}
                          >
                            {i + 1}
                          </span>
                          <p
                            className="text-base leading-relaxed"
                            style={{ color: "#12394d" }}
                          >
                            {reason}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sinai Therapeutic Sites Tab */}
                {activeTab === "sites" && (
                  <div>
                    <h2
                      className="text-2xl font-bold mb-6"
                      style={{ color: "#12394d", fontFamily: "var(--font-display)" }}
                    >
                      {locale === "en" ? "Therapeutic sites in Sinai" : "المواقع الاستشفائية في سيناء"}
                    </h2>

                    {/* Site Selector Pills */}
                    <div className="flex flex-wrap gap-2 mb-8">
                      {sinaiSites.map((site) => (
                        <button
                          key={site.id}
                          onClick={() => setActiveSiteId(site.id)}
                          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 border-2 ${
                            activeSiteId === site.id
                              ? "text-white shadow-md"
                              : "bg-white hover:shadow-sm"
                          }`}
                          style={{
                            borderColor: activeSiteId === site.id ? site.color : "#e5e7eb",
                            backgroundColor: activeSiteId === site.id ? site.color : undefined,
                            color: activeSiteId === site.id ? "#fff" : "#12394d",
                          }}
                        >
                          <span className="text-lg">{site.icon}</span>
                          {site.name}
                        </button>
                      ))}
                    </div>

                    {/* Active Site Content */}
                    <div key={activeSinaiSite.id}>
                      {/* Header */}
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-3xl">{activeSinaiSite.icon}</span>
                        <div>
                          <h3 className="text-xl font-bold font-display" style={{ color: activeSinaiSite.color }}>
                            {activeSinaiSite.name}
                          </h3>
                          <p className="text-sm text-[#7b7c7d]">{activeSinaiSite.subtitle}</p>
                        </div>
                      </div>

                      {/* Quick Facts */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 my-6">
                        {activeSinaiSite.quickFacts.map((fact) => (
                          <div
                            key={fact.label}
                            className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100"
                          >
                            <span className="text-xl block mb-0.5">{fact.icon}</span>
                            <div className="text-base font-bold text-[#12394d]">{fact.value}</div>
                            <div className="text-[10px] text-[#7b7c7d]">{fact.label}</div>
                          </div>
                        ))}
                      </div>

                      {/* Sections */}
                      <div className="space-y-5">
                        {activeSinaiSite.sections.map((section) => (
                          <div
                            key={section.title}
                            className="rounded-xl border border-gray-100 bg-gray-50 p-5"
                          >
                            <h4
                              className="font-bold font-display text-base mb-3 flex items-center gap-2"
                              style={{ color: activeSinaiSite.color }}
                            >
                              <span>{section.icon}</span>
                              {section.title}
                            </h4>
                            <div className="space-y-2.5">
                              {section.content.map((text, i) => (
                                <div key={i} className="flex gap-2.5">
                                  <span
                                    className="mt-2 w-1.5 h-1.5 rounded-full flex-shrink-0"
                                    style={{ background: activeSinaiSite.color }}
                                  />
                                  <p className="text-sm text-[#12394d]/80 leading-relaxed">{text}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Warnings */}
                      {activeSinaiSite.warnings && activeSinaiSite.warnings.length > 0 && (
                        <div className="mt-5 bg-red-50 border border-red-200 rounded-xl p-4">
                          <h4 className="font-bold text-red-700 font-display text-sm flex items-center gap-2 mb-2">
                            {locale === "en" ? "⚠️ Important warnings" : "⚠️ تحذيرات مهمة"}
                          </h4>
                          <ul className="space-y-1.5">
                            {activeSinaiSite.warnings.map((w, i) => (
                              <li key={i} className="flex items-center gap-2 text-xs text-red-600">
                                <span className="w-1 h-1 rounded-full bg-red-400" />
                                {w}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Safaga Therapeutic Elements Tab */}
                {activeTab === "elements" && (
                  <div>
                    <h2
                      className="text-2xl font-bold mb-2"
                      style={{ color: "#12394d", fontFamily: "var(--font-display)" }}
                    >
                      {locale === "en" ? "Therapeutic elements in Safaga" : "العناصر العلاجية في سفاجا"}
                    </h2>
                    <p className="text-sm text-[#7b7c7d] mb-8">
                      {locale === "en"
                        ? "A unique natural interaction between location, sun, sea, and sand creates a complete therapeutic system"
                        : "تفاعل طبيعي فريد بين الموقع والشمس والبحر والرمال يخلق منظومة علاجية متكاملة"}
                    </p>

                    {/* 4 Elements Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
                      {safagaElements.map((el) => (
                        <div
                          key={el.id}
                          className="rounded-xl border border-gray-100 bg-gray-50 p-5 hover:shadow-md transition-shadow"
                        >
                          <h4
                            className="font-bold font-display text-base mb-3 flex items-center gap-2"
                            style={{ color: el.color }}
                          >
                            <span className="text-xl">{el.icon}</span>
                            {el.name}
                          </h4>
                          <div className="space-y-2">
                            {el.content.map((text, i) => (
                              <div key={i} className="flex gap-2">
                                <span
                                  className="mt-2 w-1.5 h-1.5 rounded-full flex-shrink-0"
                                  style={{ background: el.color }}
                                />
                                <p className="text-sm text-[#12394d]/80 leading-relaxed">{text}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Diseases Section */}
                    <h3
                      className="text-xl font-bold mb-5 flex items-center gap-2"
                      style={{ color: "#12394d", fontFamily: "var(--font-display)" }}
                    >
                      {locale === "en" ? "🏥 Conditions and treatment in detail" : "🏥 الأمراض والعلاج بالتفصيل"}
                    </h3>
                    <div className="space-y-4 mb-10">
                      {safagaDiseases.map((disease) => (
                        <div
                          key={disease.name}
                          className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
                        >
                          <div className="flex items-center gap-2 mb-3">
                            <span className="text-2xl">{disease.icon}</span>
                            <h4 className="font-bold font-display text-lg text-[#12394d]">
                              {disease.name}
                            </h4>
                            <span className="mr-auto px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
                              {locale === "en" ? "Improvement rate:" : "نسبة التحسن:"} {disease.improvement}
                            </span>
                          </div>
                          <p className="text-sm text-[#7b7c7d] mb-3">{disease.description}</p>
                          <div className="bg-[#f5f8fa] rounded-lg p-3 mb-3">
                            <p className="text-sm text-[#12394d]">
                              <span className="font-bold text-[#1d5770]">{locale === "en" ? "Treatment plan:" : "نظام العلاج:"}</span> {disease.treatment}
                            </p>
                          </div>
                          <div className="bg-red-50 rounded-lg p-3">
                            <p className="text-xs text-red-600 flex items-center gap-1.5">
                              <span>⚠️</span> {disease.warning}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Treatment Centers */}
                    <h3
                      className="text-xl font-bold mb-5 flex items-center gap-2"
                      style={{ color: "#12394d", fontFamily: "var(--font-display)" }}
                    >
                      {locale === "en" ? "🏨 Most popular healing centers" : "🏨 أشهر أماكن الاستشفاء"}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-10">
                      {safagaCenters.map((center) => (
                        <div
                          key={center.name}
                          className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm text-center"
                        >
                          <span className="text-3xl block mb-2">{center.icon}</span>
                          <h4 className="font-bold text-[#12394d] mb-1">{center.name}</h4>
                          <p className="text-xs text-[#7b7c7d]">{center.desc}</p>
                        </div>
                      ))}
                    </div>

                    {/* Best Time & Mental Health */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-5 border border-amber-200">
                        <h4 className="font-bold font-display text-base text-amber-700 mb-3 flex items-center gap-2">
                          {locale === "en" ? "📅 Best time for treatment" : "📅 أنسب وقت للعلاج"}
                        </h4>
                        <p className="text-2xl font-bold text-[#12394d] mb-2">
                          {locale === "en" ? "May to September" : "شهر 5 لشهر 9"}
                        </p>
                        <div className="space-y-1 text-sm text-[#7b7c7d]">
                          <p>{locale === "en" ? "• Stable sunshine" : "• الشمس مستقرة"}</p>
                          <p>{locale === "en" ? "• Dry weather" : "• الجو جاف"}</p>
                          <p>{locale === "en" ? "• Low humidity" : "• نسبة الرطوبة قليلة"}</p>
                        </div>
                      </div>
                      <div className="bg-gradient-to-br from-teal-50 to-cyan-50 rounded-xl p-5 border border-teal-200">
                        <h4 className="font-bold font-display text-base text-teal-700 mb-3 flex items-center gap-2">
                          {locale === "en" ? "🧘 Mental wellness" : "🧘 الاستشفاء النفسي"}
                        </h4>
                        <p className="text-sm text-[#7b7c7d] mb-2">
                          {locale === "en" ? "The calm there helps with:" : "الهدوء هناك بيساعد على:"}
                        </p>
                        <div className="space-y-1 text-sm text-[#12394d]">
                          <p>{locale === "en" ? "• Meditation" : "• التأمل"}</p>
                          <p>{locale === "en" ? "• Breathing exercises" : "• تمارين التنفس"}</p>
                          <p>{locale === "en" ? "• Stress relief (Mental Detox)" : "• التخلص من التوتر (Mental Detox)"}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Siwa Therapeutic Sites Tab */}
                {activeTab === "siwa-sites" && (
                  <div>
                    <h2 className="text-2xl font-bold mb-2" style={{ color: "#12394d", fontFamily: "var(--font-display)" }}>
                      {locale === "en" ? "Healing sites in Siwa" : "مواقع الاستشفاء في سيوة"}
                    </h2>
                    <p className="text-sm text-[#7b7c7d] mb-6">
                      {locale === "en"
                        ? "Siwa Oasis — 18 meters below sea level — combines water resources, geological formations, and cultural heritage"
                        : "واحة سيوة — 18 متر تحت مستوى البحر — تجمع بين الموارد المائية والتكوينات الجيولوجية والتراث الثقافي"}
                    </p>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-2 mb-8">
                      {siwaQuickStats.map((s) => (
                        <div key={s.label} className="bg-[#f5f8fa] rounded-lg p-3 text-center border border-gray-100">
                          <span className="text-lg block">{s.icon}</span>
                          <div className="text-sm font-bold text-[#12394d]">{s.value}</div>
                          <div className="text-[9px] text-[#7b7c7d]">{s.label}</div>
                        </div>
                      ))}
                    </div>

                    {/* Site Selector */}
                    <div className="flex flex-wrap gap-2 mb-6">
                      {siwaSites.map((site) => (
                        <button
                          key={site.id}
                          onClick={() => setActiveSiwaId(site.id)}
                          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all border-2 ${
                            activeSiwaId === site.id ? "text-white shadow-md" : "bg-white"
                          }`}
                          style={{
                            borderColor: activeSiwaId === site.id ? site.color : "#e5e7eb",
                            backgroundColor: activeSiwaId === site.id ? site.color : undefined,
                            color: activeSiwaId === site.id ? "#fff" : "#12394d",
                          }}
                        >
                          <span>{site.icon}</span>
                          {site.name}
                        </button>
                      ))}
                    </div>

                    {/* Active Site */}
                    <div key={activeSiwaSite.id}>
                      <div className="flex items-center gap-2 mb-4">
                        <span className="text-2xl">{activeSiwaSite.icon}</span>
                        <div>
                          <h3 className="font-bold font-display text-lg" style={{ color: activeSiwaSite.color }}>{activeSiwaSite.name}</h3>
                          <p className="text-xs text-[#7b7c7d]">{activeSiwaSite.subtitle}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-5">
                        {activeSiwaSite.quickFacts.map((f) => (
                          <div key={f.label} className="bg-gray-50 rounded-lg p-3 text-center border border-gray-100">
                            <span className="text-lg block">{f.icon}</span>
                            <div className="text-sm font-bold text-[#12394d]">{f.value}</div>
                            <div className="text-[9px] text-[#7b7c7d]">{f.label}</div>
                          </div>
                        ))}
                      </div>
                      {activeSiwaSite.sections.map((sec) => (
                        <div key={sec.title} className="rounded-xl border border-gray-100 bg-gray-50 p-5 mb-3">
                          <h4 className="font-bold font-display text-base mb-3 flex items-center gap-2" style={{ color: activeSiwaSite.color }}>
                            <span>{sec.icon}</span>{sec.title}
                          </h4>
                          <div className="space-y-2">
                            {sec.content.map((t, i) => (
                              <div key={i} className="flex gap-2">
                                <span className="mt-2 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: activeSiwaSite.color }} />
                                <p className="text-sm text-[#12394d]/80 leading-relaxed">{t}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Fayoum Sites Tab */}
                {activeTab === "fayoum-sites" && (
                  <div>
                    <h2 className="text-2xl font-bold mb-2" style={{ color: "#12394d", fontFamily: "var(--font-display)" }}>
                      {locale === "en" ? "Natural sites in Fayoum" : "المواقع الطبيعية في الفيوم"}
                    </h2>
                    <p className="text-sm text-[#7b7c7d] mb-6">
                      {locale === "en"
                        ? "A strategic geographic advantage — close to Cairo with unique ecological diversity that combines treatment and ecotourism"
                        : "ميزة جغرافية استراتيجية — قريبة من القاهرة مع تنوع بيئي فريد يجمع بين العلاج والسياحة البيئية"}
                    </p>

                    {/* Site Selector */}
                    <div className="flex flex-wrap gap-2 mb-6">
                      {fayoumSites.map((site) => (
                        <button
                          key={site.id}
                          onClick={() => setActiveFayoumId(site.id)}
                          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all border-2 ${
                            activeFayoumId === site.id ? "text-white shadow-md" : "bg-white"
                          }`}
                          style={{
                            borderColor: activeFayoumId === site.id ? site.color : "#e5e7eb",
                            backgroundColor: activeFayoumId === site.id ? site.color : undefined,
                            color: activeFayoumId === site.id ? "#fff" : "#12394d",
                          }}
                        >
                          <span>{site.icon}</span>
                          {site.name}
                        </button>
                      ))}
                    </div>

                    {/* Active Site */}
                    <div key={activeFayoumSite.id}>
                      <div className="flex items-center gap-2 mb-4">
                        <span className="text-2xl">{activeFayoumSite.icon}</span>
                        <div>
                          <h3 className="font-bold font-display text-lg" style={{ color: activeFayoumSite.color }}>{activeFayoumSite.name}</h3>
                          <p className="text-xs text-[#7b7c7d]">{activeFayoumSite.subtitle}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-5">
                        {activeFayoumSite.quickFacts.map((f) => (
                          <div key={f.label} className="bg-gray-50 rounded-lg p-3 text-center border border-gray-100">
                            <span className="text-lg block">{f.icon}</span>
                            <div className="text-sm font-bold text-[#12394d]">{f.value}</div>
                            <div className="text-[9px] text-[#7b7c7d]">{f.label}</div>
                          </div>
                        ))}
                      </div>
                      {activeFayoumSite.sections.map((sec) => (
                        <div key={sec.title} className="rounded-xl border border-gray-100 bg-gray-50 p-5 mb-3">
                          <h4 className="font-bold font-display text-base mb-3 flex items-center gap-2" style={{ color: activeFayoumSite.color }}>
                            <span>{sec.icon}</span>{sec.title}
                          </h4>
                          <div className="space-y-2">
                            {sec.content.map((t, i) => (
                              <div key={i} className="flex gap-2">
                                <span className="mt-2 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: activeFayoumSite.color }} />
                                <p className="text-sm text-[#12394d]/80 leading-relaxed">{t}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bahariya Sites Tab */}
                {activeTab === "bahariya-sites" && (
                  <div>
                    <h2 className="text-2xl font-bold mb-2" style={{ color: "#12394d", fontFamily: "var(--font-display)" }}>
                      {locale === "en" ? "Healing sites in Bahariya Oasis" : "مواقع الاستشفاء في الواحات البحرية"}
                    </h2>
                    <p className="text-sm text-[#7b7c7d] mb-6">
                      {locale === "en"
                        ? "White and black desert, hot springs, caves, crystal mountains, and a therapeutic diet"
                        : "صحراء بيضاء وسوداء، ينابيع حارة، كهوف، جبال كريستال، ونظام غذائي علاجي"}
                    </p>

                    {/* Site Selector */}
                    <div className="flex flex-wrap gap-2 mb-6">
                      {bahariyaSites.map((site) => (
                        <button
                          key={site.id}
                          onClick={() => setActiveBahariyaId(site.id)}
                          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all border-2 ${
                            activeBahariyaId === site.id ? "text-white shadow-md" : "bg-white"
                          }`}
                          style={{
                            borderColor: activeBahariyaId === site.id ? site.color : "#e5e7eb",
                            backgroundColor: activeBahariyaId === site.id ? site.color : undefined,
                            color: activeBahariyaId === site.id ? "#fff" : "#12394d",
                          }}
                        >
                          <span>{site.icon}</span>
                          {site.name}
                        </button>
                      ))}
                    </div>

                    {/* Active Site */}
                    <div key={activeBahariyaSite.id}>
                      <div className="flex items-center gap-2 mb-4">
                        <span className="text-2xl">{activeBahariyaSite.icon}</span>
                        <div>
                          <h3 className="font-bold font-display text-lg" style={{ color: activeBahariyaSite.color }}>{activeBahariyaSite.name}</h3>
                          <p className="text-xs text-[#7b7c7d]">{activeBahariyaSite.subtitle}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-5">
                        {activeBahariyaSite.quickFacts.map((f) => (
                          <div key={f.label} className="bg-gray-50 rounded-lg p-3 text-center border border-gray-100">
                            <span className="text-lg block">{f.icon}</span>
                            <div className="text-sm font-bold text-[#12394d]">{f.value}</div>
                            <div className="text-[9px] text-[#7b7c7d]">{f.label}</div>
                          </div>
                        ))}
                      </div>
                      {activeBahariyaSite.sections.map((sec) => (
                        <div key={sec.title} className="rounded-xl border border-gray-100 bg-gray-50 p-5 mb-3">
                          <h4 className="font-bold font-display text-base mb-3 flex items-center gap-2" style={{ color: activeBahariyaSite.color }}>
                            <span>{sec.icon}</span>{sec.title}
                          </h4>
                          <div className="space-y-2">
                            {sec.content.map((t, i) => (
                              <div key={i} className="flex gap-2">
                                <span className="mt-2 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: activeBahariyaSite.color }} />
                                <p className="text-sm text-[#12394d]/80 leading-relaxed">{t}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <aside className="w-full lg:w-80 flex-shrink-0 space-y-4 lg:sticky lg:top-24 self-start">
              {/* Quick Actions */}
              <QuickActions destination={dest} />

              <div
                className="rounded-2xl p-6 text-white"
                style={{ backgroundColor: "#12394d" }}
              >
                <h3
                  className="text-xl font-bold mb-5 border-b border-white/20 pb-3"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {locale === "en" ? "Quick info" : "معلومات سريعة"}
                </h3>

                <div className="space-y-4">
                  <div>
                    <span className="text-white/60 text-sm block mb-1">
                      {locale === "en" ? "Environment" : "البيئة"}
                    </span>
                    <span
                      className="inline-block px-3 py-1 rounded-full text-sm font-medium"
                      style={{ backgroundColor: "#91b149" }}
                    >
                      {dest.environment}
                    </span>
                  </div>

                  <div>
                    <span className="text-white/60 text-sm block mb-1">
                      {locale === "en" ? "Available treatments" : "العلاجات المتاحة"}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {dest.treatments?.map(
                        (treatment: string, i: number) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded-full text-xs border border-white/30"
                          >
                            {treatment}
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  {dest.trustSignal && (
                    <div className="mt-4 p-3 rounded-lg bg-white/10">
                      <span className="text-white/60 text-sm block mb-1">
                        {locale === "en" ? "Trusted source" : "مصدر موثوق"}
                      </span>
                      <p className="text-sm leading-relaxed">
                        {dest.trustSignal}
                      </p>
                    </div>
                  )}
                </div>

                <Link
                  href="/ai-guide"
                  className="block w-full mt-6 py-3 text-center rounded-full font-semibold transition-colors"
                  style={{ backgroundColor: "#91b149" }}
                >
                  {locale === "en" ? "Ask the AI assistant" : "اسأل المساعد الذكي"}
                </Link>
              </div>
            </aside>
          </div>
        </section>

        {/* Day in the Life */}
        <section
          id="day"
          className="py-16 bg-gradient-to-b from-white to-[#f5f8fa] dark:from-[#0d1b2a] dark:to-[#0a151f]"
        >
          <div className="max-w-5xl mx-auto px-4">
            <DayTimeline
              steps={rhythmSteps}
              destinationName={dest.name}
            />
          </div>
        </section>

        {/* Weather (timing) */}
        <section id="timing" className="py-16 bg-[#f5f8fa] dark:bg-[#0a151f]">
          <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6">
            <WeatherWidget destId={dest.id} destName={dest.name} />
            <div id="gallery">
              <Gallery
                images={getGalleryForDestination(dest.id)}
                title={locale === "en" ? `${dest.name} photo gallery` : `معرض صور ${dest.name}`}
              />
            </div>
          </div>
        </section>

        {/* Videos for this destination */}
        {(() => {
          const destVideos = videosByDestination(dest.id);
          if (destVideos.length === 0) return null;
          return (
            <section id="videos" className="py-14 bg-[#0a151f]">
              <div className="max-w-6xl mx-auto px-4">
                <h2 className="font-display text-2xl md:text-3xl font-black text-white mb-2" dir={locale === "en" ? "ltr" : "rtl"}>
                  {locale === "en" ? "Videos" : "فيديوهات"}
                </h2>
                <p className="text-white/50 text-sm mb-8" dir={locale === "en" ? "ltr" : "rtl"}>
                  {locale === "en"
                    ? `Watch videos about ${dest.name}`
                    : `شاهد فيديوهات عن ${dest.name}`}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {destVideos.map((video) => (
                    <VideoCard key={video.id} video={video} />
                  ))}
                </div>
              </div>
            </section>
          );
        })()}

        {/* Testimonials — social proof */}
        <Testimonials destId={dest.id} destName={dest.name} />

        {/* Lead capture — conversion CTA. WhatsApp deep-link, no backend. */}
        <section
          id="lead-capture"
          className="py-12 md:py-16 bg-[#f5f8fa] dark:bg-[#0a151f]"
        >
          <div className="max-w-3xl mx-auto px-4">
            <LeadCaptureForm
              destinationId={dest.id}
              destinationName={dest.name}
            />
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="py-16 bg-white dark:bg-[#0d1b2a]">
          <div className="max-w-4xl mx-auto px-4">
            <FAQ
              destId={dest.id}
              items={getFAQForDestination(dest.id)}
              title={locale === "en" ? `Frequently asked questions about ${dest.name}` : `أسئلة شائعة عن ${dest.name}`}
            />
            <FeedbackWidget pageId={`dest-${dest.id}`} pageTitle={dest.name} />
          </div>
        </section>

        {/* Articles that mention this destination — internal SEO linking */}
        <RelatedArticles destinationId={dest.id} destinationName={dest.name} />

        {/* Smart Related Destinations */}
        <section id="related-destinations">
          <SmartRelated currentDest={dest} />
        </section>
      </div>
    </SiteLayout>
  );
}

function SuitabilityPanel({
  destName,
  locale,
  profile,
  activeView,
  onChange,
}: {
  destName: string;
  locale: "ar" | "en";
  profile: DestinationUxProfile;
  activeView: SuitabilityView;
  onChange: (view: SuitabilityView) => void;
}) {
  const views: {
    key: SuitabilityView;
    label: string;
    eyebrow: string;
    title: string;
    items: LocalText[];
  }[] = [
    {
      key: "fit",
      label: locale === "en" ? "Fits" : "مناسب",
      eyebrow: locale === "en" ? "Green signals" : "إشارات خضراء",
      title:
        locale === "en"
          ? `Choose ${destName} if...`
          : `اختار ${destName} لو...`,
      items: profile.goodFor,
    },
    {
      key: "avoid",
      label: locale === "en" ? "Careful" : "انتبه",
      eyebrow: locale === "en" ? "Before deciding" : "قبل القرار",
      title:
        locale === "en"
          ? "Maybe pause if..."
          : "ممكن توقف لحظة لو...",
      items: profile.notFor,
    },
    {
      key: "prepare",
      label: locale === "en" ? "Prepare" : "استعد",
      eyebrow: locale === "en" ? "Your checklist" : "قائمة التجهيز",
      title:
        locale === "en"
          ? "Check these first"
          : "اتأكد من دول الأول",
      items: profile.preparation,
    },
  ];
  const current = views.find((view) => view.key === activeView) ?? views[0];
  const meters = [
    {
      label: locale === "en" ? "Clarity" : "وضوح القرار",
      value: activeView === "fit" ? 88 : activeView === "prepare" ? 74 : 58,
    },
    {
      label: locale === "en" ? "Preparation" : "الاستعداد",
      value: activeView === "prepare" ? 92 : activeView === "avoid" ? 68 : 76,
    },
    {
      label: locale === "en" ? "Comfort" : "الراحة",
      value: activeView === "avoid" ? 52 : 82,
    },
  ];

  return (
    <div className="overflow-hidden rounded-[2rem] border border-white/12 bg-[#0c1724] shadow-[0_30px_100px_rgba(0,0,0,0.35)]">
      <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="border-b border-white/10 bg-[#101d2c] p-5 lg:border-b-0 lg:border-l">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#91b149]">
            {locale === "en" ? "Suitability Lab" : "مختبر الملاءمة"}
          </p>
          <h2
            className="text-3xl font-black leading-tight text-white md:text-4xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {locale === "en"
              ? "Make the decision feel obvious"
              : "خلّي القرار واضح من أول دقيقة"}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/55">
            {pickText(profile.decision, locale)}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2 rounded-2xl bg-[#07111a] p-1.5">
            {views.map((view) => (
              <button
                key={view.key}
                type="button"
                onClick={() => onChange(view.key)}
                className={`h-11 rounded-xl text-sm font-black transition-all ${
                  activeView === view.key
                    ? "bg-[#91b149] text-[#07111a]"
                    : "text-white/55 hover:bg-white/8 hover:text-white"
                }`}
              >
                {view.label}
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-4">
            {meters.map((meter) => (
              <div key={meter.label}>
                <div className="mb-2 flex items-center justify-between text-xs font-bold text-white/55">
                  <span>{meter.label}</span>
                  <span>{meter.value}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-[#91b149] to-[#1d5770]"
                    style={{ width: `${meter.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 md:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#91b149]">
            {current.eyebrow}
          </p>
          <h3
            className="mt-2 text-2xl font-black text-white md:text-3xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {current.title}
          </h3>
          <div className="mt-6 grid gap-3">
            {current.items.map((item, index) => (
              <div
                key={pickText(item, locale)}
                className="group flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4 transition-all hover:border-[#91b149]/50 hover:bg-white/[0.09]"
              >
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-[#91b149] text-sm font-black text-[#07111a]">
                  {index + 1}
                </span>
                <p className="text-sm font-bold leading-relaxed text-white/82">
                  {pickText(item, locale)}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-2xl border border-[#d98b2b]/30 bg-[#d98b2b]/10 p-4">
            <p className="text-sm font-bold leading-relaxed text-[#ffd9aa]">
              {pickText(profile.caution, locale)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function JourneyCard({
  index,
  step,
  locale,
  onTab,
}: {
  index: number;
  step: JourneyStep;
  locale: "ar" | "en";
  onTab: (tab: string) => void;
}) {
  const content = (
    <>
      <div className="mb-5 flex items-center justify-between">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#91b149] text-base font-black text-[#07111a] shadow-[0_0_30px_rgba(145,177,73,0.28)]">
          {index + 1}
        </span>
        <span className="h-px flex-1 bg-gradient-to-l from-[#91b149]/50 to-transparent" />
      </div>
      <h3
        className="mb-2 text-xl font-black text-white"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {pickText(step.title, locale)}
      </h3>
      <p className="text-sm leading-relaxed text-white/58">
        {pickText(step.body, locale)}
      </p>
      <span className="mt-5 inline-flex text-sm font-black text-[#91b149]">
        {locale === "en" ? "Open" : "افتح"}
      </span>
    </>
  );

  const className =
    "relative z-10 block h-full rounded-[1.5rem] border border-white/10 bg-[#0c1724] p-5 text-start no-underline shadow-[0_20px_70px_rgba(0,0,0,0.22)] transition-all hover:-translate-y-1 hover:border-[#91b149]/55 hover:bg-[#101d2c]";

  if (step.tab) {
    return (
      <button type="button" onClick={() => onTab(step.tab!)} className={className}>
        {content}
      </button>
    );
  }

  return (
    <Link href={step.href ?? "#overview"} className={className}>
      {content}
    </Link>
  );
}
