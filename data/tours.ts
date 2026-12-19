import { TOURS_EN } from "@/data/translations/tours.en";

/** The 360° tours (Kuula collections), shared by the tours page and the map. */
export interface Tour {
  id: string;
  name: string;
  subtitle: string;
  destination: "bahariya" | "siwa" | "shagie-farms";
  destinationName: string;
  color: string;
  kuulaId: string;
  thumbnail: string;
  description: string;
}

export const TOURS: Tour[] = [
  {
    id: "gara-cave",
    name: "كهف الجارة",
    subtitle: "تشكيلات صخرية ورسومات العصر الحجري",
    destination: "bahariya",
    destinationName: "الواحات البحرية",
    color: "#92400e",
    kuulaId: "7MMg7",
    thumbnail:
      "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778090290/jara_cave_exilff.png",
    description: "استكشف كهف الجارة بتشكيلاته الصخرية الفريدة ورسوماته التاريخية في جولة افتراضية غامرة.",
  },
  {
    id: "oases-farms",
    name: "مزارع الواحات",
    subtitle: "الطبيعة الخضراء في قلب الصحراء",
    destination: "bahariya",
    destinationName: "الواحات البحرية",
    color: "#065f46",
    kuulaId: "7MM8W",
    thumbnail:
      "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778090282/nakhel_wahat_shef4m.png",
    description: "جولة في مزارع الواحات الخضراء حيث النخيل والزيتون والحياة الصحراوية.",
  },
  {
    id: "moon-cave",
    name: "كهف القمر",
    subtitle: "تكوين طبيعي ساحر",
    destination: "bahariya",
    destinationName: "الواحات البحرية",
    color: "#1e293b",
    kuulaId: "7MM8T",
    thumbnail:
      "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778090274/kahf_el_qmar_rjdovi.png",
    description: "استكشف كهف القمر بتكويناته الصخرية الفريدة التي تبدو وكأنها من عالم آخر.",
  },
  {
    id: "black-desert",
    name: "الصحراء السوداء",
    subtitle: "تضاريس بركانية من البازلت والكوارتز",
    destination: "bahariya",
    destinationName: "الواحات البحرية",
    color: "#1e293b",
    kuulaId: "7MM8q",
    thumbnail:
      "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778090272/black_desert_tmm91l.png",
    description: "انغمس في أجواء الصحراء السوداء البركانية — تجربة بصرية استثنائية تقلل التوتر وتعزز التركيز.",
  },
  {
    id: "white-desert",
    name: "الصحراء البيضاء",
    subtitle: "تكوينات طباشيرية منحوتة بفعل الرياح",
    destination: "bahariya",
    destinationName: "الواحات البحرية",
    color: "#7b7c7d",
    kuulaId: "7MM8p",
    thumbnail:
      "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778090284/sahra_beda_u2pead.png",
    description: "اكتشف الصحراء البيضاء بتكويناتها الكونية الفريدة — رحلة استشفائية للروح والعقل.",
  },
  {
    id: "siwa-palms",
    name: "مزارع النخيل — سيوة",
    subtitle: "300,000 نخلة في قلب الواحة",
    destination: "siwa",
    destinationName: "سيوة",
    color: "#065f46",
    kuulaId: "7MM6B",
    thumbnail:
      "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778090298/nakhel_siwa_zt78ht.png",
    description: "تجول بين مزارع النخيل في واحة سيوة واستمتع بجمال الطبيعة الصحراوية.",
  },
  {
    id: "cleopatra-spring",
    name: "عين كليوباترا",
    subtitle: "الينبوع الأثري الأسطوري",
    destination: "siwa",
    destinationName: "سيوة",
    color: "#7c3aed",
    kuulaId: "7MM6C",
    thumbnail:
      "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778090279/keleopatra_zzjmuh.png",
    description: "زُر عين كليوباترا الشهيرة حيث كانت تستحم العروس قبل الفرح — ينبوع معدني وثقافي فريد.",
  },
  {
    id: "shali-fortress",
    name: "قلعة شالي",
    subtitle: "التراث والعمارة التقليدية",
    destination: "siwa",
    destinationName: "سيوة",
    color: "#b45309",
    kuulaId: "7MMcL",
    thumbnail:
      "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778090273/shali_ft46aq.png",
    description: "استكشف قلعة شالي المبنية من الكرشيف — شاهد على التراث الأمازيغي العريق في سيوة.",
  },
  {
    id: "shagie-farms-1",
    name: "مزرعة شجيع — الجولة الأولى",
    subtitle: "المدخل والمنظر العام للمزرعة",
    destination: "shagie-farms",
    destinationName: "مزارع شجيع",
    color: "#ca8a04",
    kuulaId: "7M8SP",
    thumbnail:
      "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778090280/mzr3a_1_lvhoa8.png",
    description: "ادخل المزرعة من بوابتها واستكشف المنظر العام للأرض الخضراء وتنوّع المحاصيل.",
  },
  {
    id: "shagie-farms-2",
    name: "مزرعة شجيع — الجولة الثانية",
    subtitle: "بساتين المانجو والأشجار المثمرة",
    destination: "shagie-farms",
    destinationName: "مزارع شجيع",
    color: "#d97706",
    kuulaId: "7M8Sh",
    thumbnail:
      "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778090292/shagie_2_wmnuv4.png",
    description: "تجوّل بين بساتين المانجو السكري والأشجار المثمرة — أكثر من 10 أصناف زراعية عضوية.",
  },
  {
    id: "shagie-farms-3",
    name: "مزرعة شجيع — الجولة الثالثة",
    subtitle: "الأنشطة التفاعلية والحيوانات",
    destination: "shagie-farms",
    destinationName: "مزارع شجيع",
    color: "#92400e",
    kuulaId: "7M8QV",
    thumbnail:
      "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778090303/shagie_3_sdf0aj.png",
    description: "اكتشف منطقة الأنشطة التفاعلية — حظائر الحيوانات، إسطبل الخيل، وتجربة الحياة الزراعية.",
  },
  {
    id: "shagie-farms-4",
    name: "مزرعة شجيع — الجولة الرابعة",
    subtitle: "القرية التراثية والإقامة",
    destination: "shagie-farms",
    destinationName: "مزارع شجيع",
    color: "#78350f",
    kuulaId: "7M8QX",
    thumbnail:
      "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778090285/shagie_4_dbhslw.png",
    description: "ادخل القرية التراثية بطابعها الريفي — البيوت التقليدية، خيم الإقامة، وأماكن الطهي البلدي.",
  },
];

const TOUR_THUMBNAIL_VERSION = "2026-05-07-360-thumbs";

export function tourThumbnailUrl(url: string) {
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}v=${TOUR_THUMBNAIL_VERSION}`;
}

/**
 * Build a Kuula embed URL. Params chosen to match the official "Embed HTML"
 * snippet from Kuula's share dialog with logo hidden:
 *   logo=-1   → no Kuula logo
 *   card=1    → show info card
 *   info=1    → show info button
 *   fs=1      → enable fullscreen
 *   vr=1      → enable VR mode
 *   zoom=1    → allow scroll-wheel zoom
 *   initload=0 → don't autoload (waits for user interaction)
 *   thumbs=-1 → thumbnails repositioned
 *   margin=30 → 30px breathing room
 */
export function buildKuulaUrl(id: string) {
  const params =
    "logo=-1&card=1&info=1&fs=1&vr=1&zoom=1&initload=0&thumbs=-1&margin=30";
  return `https://kuula.co/share/collection/${id}?${params}`;
}

// Localize a single tour: overlay English fields when locale === "en".
export function localizeTour(tour: Tour, locale: "ar" | "en"): Tour {
  if (locale !== "en") return tour;
  const en = TOURS_EN[tour.id];
  if (!en) return tour;
  return {
    ...tour,
    name: en.name ?? tour.name,
    subtitle: en.subtitle ?? tour.subtitle,
    destinationName: en.destinationName ?? tour.destinationName,
    description: en.description ?? tour.description,
  };
}

