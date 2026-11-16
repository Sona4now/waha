/**
 * Video registry for Waaha.
 *
 * All videos are hosted on bunny.net (bunny.stream).
 * Embed URL format:
 *   https://iframe.mediadelivery.net/embed/{BUNNY_LIBRARY_ID}/{bunnyId}
 *
 * To add a video:
 *   1. Upload to bunny.net → copy the Video GUID
 *   2. Add an entry here with bunnyId = that GUID
 *   3. Push → auto-deployed
 *
 * bunnyId = "" means "coming soon" — card shows placeholder.
 */

export type VideoCategory =
  | "destination"   // رحلة / تغطية وجهة
  | "documentary"   // فيلم وثائقي
  | "report"        // تقرير صحفي
  | "interview"     // مقابلة
  | "about"         // عن واحة
  | "podcast";      // بودكاست

export interface Video {
  /** Stable slug — used as React key + URL hash */
  id: string;
  title: string;
  titleEn?: string;
  description: string;
  descriptionEn?: string;
  category: VideoCategory;
  /** Links to a DestinationFull id — shows video on that destination page too */
  destination?: string;
  /** Video GUID from bunny.net — leave "" until uploaded */
  bunnyId: string;
  /** Bunny library ID — set once per account in BUNNY_LIBRARY_ID env var */
  bunnyLibraryId: string;
  /** Optional Cloudinary thumbnail override. Falls back to bunny auto-thumbnail */
  thumbnail?: string;
  /** Duration in seconds (approximate) */
  duration?: number;
  /** Show in homepage featured row */
  featured?: boolean;
}

/** Your bunny.net Library ID — set in .env.local as NEXT_PUBLIC_BUNNY_LIBRARY_ID */
const LIB = process.env.NEXT_PUBLIC_BUNNY_LIBRARY_ID ?? "811431";

const THUMB_SIWA      = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777813873/siwa_oasis_uit0zr.png";
const THUMB_SAFAGA    = "https://res.cloudinary.com/dzfcvki9z/image/upload/c_fill,w_800,h_600,q_90,f_auto/v1777479624/Screenshot_2026-04-29_at_7.20.12_PM_rxrpej.png";
const THUMB_FAYOUM    = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778020671/fayoum_thumbnail_o264e4.png";
const THUMB_BAHARIYA  = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778020670/Wahat_thumbnail_fj82vb.png";
const THUMB_DEGLA     = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778020670/wadi_degla_thumbnail_1_gaswbc.png";
const THUMB_SINAI     = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777813986/siinai_3am_rkznug.png";
const THUMB_PODCAST   = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778020673/Vodcast_design_3_fyofsv.png";
const THUMB_PALMS     = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778020672/nakhel_doc_ie40pk.png";
const THUMB_CHINESE   = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778020671/chinese_doc_olapdr.png";
const THUMB_AWARENESS = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778020671/awareness_thumbnail_eshsrm.png";
const THUMB_SAFARI    = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778033519/SAFARI_thumbnail_1_1_direpd.png";
const THUMB_SAFAGA2   = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778033516/Safaga_thumbnail_1_tozr38.png";
const THUMB_SOUQ      = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778033517/souq_thumbnail_1_ezzvap.png";
const THUMB_AMAZIGH   = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778033517/amazeghy_thumbnail_z2cxsd.png";
const THUMB_WQAYA     = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778033517/wqaya_thumbnail_1_zgtdk7.png";
const THUMB_BO7ERA    = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778033519/BO7ERA_thumbnail_1_iyzj7n.png";
const THUMB_SIWA2     = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778033518/SIWA_2_thumbnail_1_pp1azw.png";

export const VIDEOS: Video[] = [

  // ── وثائقيات / تعريف ─────────────────────────────────────────────
  {
    id: "intro-eco-tourism",
    title: "التعريف بالسياحة البيئية الاستشفائية",
    titleEn: "Introduction to Eco-Healing Tourism",
    description: "نظرة شاملة على مفهوم السياحة البيئية الاستشفائية وأهميتها لصحة الإنسان وارتباطها بالطبيعة.",
    descriptionEn: "A comprehensive look at eco-healing tourism, its importance for human health, and its connection to nature.",
    category: "documentary",
    bunnyId: "2c90917d-22bf-41a7-a317-142373cb11ff",
    bunnyLibraryId: LIB,
    thumbnail: THUMB_AWARENESS,
    featured: true,
  },

  // ── الوجهات ──────────────────────────────────────────────────────
  {
    id: "trip-bahariya",
    title: "الواحات البحرية",
    titleEn: "Bahariya Oasis",
    description: "تجربة ميدانية كاملة في الواحات البحرية — الصحراء البيضاء، العيون الحارة، والتخييم تحت النجوم.",
    descriptionEn: "A full field experience in Bahariya — White Desert, hot springs, and camping under the stars.",
    category: "destination",
    destination: "bahariya",
    bunnyId: "3b24656e-b908-4933-92d6-052d8d44ef84",
    bunnyLibraryId: LIB,
    thumbnail: THUMB_BAHARIYA,
    featured: true,
  },
  {
    id: "safari-siwa",
    title: "سياحة السفاري",
    titleEn: "Safari Tourism",
    description: "مغامرة السفاري في صحراء سيوة — كثبان رملية وغروب شمس لا يُنسى.",
    descriptionEn: "Safari adventure in Siwa's desert — sand dunes and an unforgettable sunset.",
    category: "destination",
    destination: "siwa",
    bunnyId: "48a5034e-ee6e-4267-ad9c-87e9e1298bda",
    bunnyLibraryId: LIB,
    thumbnail: THUMB_SAFARI,
  },
  {
    id: "safaga-video",
    title: "سفاجا",
    titleEn: "Safaga",
    description: "تغطية كاملة لسفاجا: الرمال السوداء، مياه البحر الأحمر العلاجية، والحياة الهادئة على الساحل.",
    descriptionEn: "Full coverage of Safaga: black sands, healing Red Sea waters, and quiet coastal life.",
    category: "destination",
    destination: "safaga",
    bunnyId: "4d57d9e6-b9b9-4047-a2aa-354e31a6dd60",
    bunnyLibraryId: LIB,
    thumbnail: THUMB_SAFAGA2,
    featured: true,
  },
  {
    id: "fayoum-video",
    title: "الفيوم",
    titleEn: "Fayoum",
    description: "رحلة إلى الفيوم: بحيرة قارون، وادي الحيتان، والطبيعة الساحرة على بعد ساعة من القاهرة.",
    descriptionEn: "A trip to Fayoum: Lake Qarun, Wadi Al-Hitan, and stunning nature just an hour from Cairo.",
    category: "destination",
    destination: "fayoum",
    bunnyId: "d4911230-2cd2-4f95-8c4c-225155c5da42",
    bunnyLibraryId: LIB,
    thumbnail: THUMB_FAYOUM,
  },
  {
    id: "wadi-degla-video",
    title: "محمية وادي دجلة",
    titleEn: "Wadi Degla Reserve",
    description: "استكشاف محمية وادي دجلة — الكانيونات والمسارات والصمت الصحراوي على أطراف القاهرة.",
    descriptionEn: "Exploring Wadi Degla Reserve — canyons, trails, and desert silence at Cairo's edge.",
    category: "destination",
    destination: "wadi-degla",
    bunnyId: "305692c6-f90a-42da-88fd-01d9ddf7f104",
    bunnyLibraryId: LIB,
    thumbnail: THUMB_DEGLA,
  },
  {
    id: "shagie-farms-video",
    title: "مزرعة شجيع الإسماعيلية",
    titleEn: "Shagie Farms — Ismailia",
    description: "تجربة مزارع شجيع: قطف المانجو، الحياة الريفية، والعلاج البيئي في الإسماعيلية.",
    descriptionEn: "The Shagie Farms experience: mango picking, rural life, and eco-therapy in Ismailia.",
    category: "destination",
    destination: "shagie-farms",
    bunnyId: "9769616c-6d18-490c-a5ed-84628e635829",
    bunnyLibraryId: LIB,
    thumbnail: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778033520/SHAGIE_thumbnail_1_utojeb.png",
  },

  // ── وثائقيات ─────────────────────────────────────────────────────
  {
    id: "documentary-siwa",
    title: "فيلم سيوة",
    titleEn: "Siwa — A Documentary",
    description: "فيلم وثائقي كامل عن سيوة: تاريخها، ثقافتها الأمازيغية، وطبيعتها الفريدة.",
    descriptionEn: "A full documentary about Siwa: its history, Amazigh culture, and unique nature.",
    category: "documentary",
    destination: "siwa",
    bunnyId: "ad1b9793-a71b-4da9-aab3-5f410a4ae891",
    bunnyLibraryId: LIB,
    thumbnail: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778076030/siwa_1thumbnail_1_dcizf5.png",
    featured: true,
  },

  // ── تقارير ───────────────────────────────────────────────────────
  {
    id: "report-siwa",
    title: "تقرير سيوة",
    titleEn: "Siwa Report",
    description: "تقرير ميداني شامل من واحة سيوة — العيون الكبريتية، بحيرات الملح، والمعالم التاريخية.",
    descriptionEn: "A comprehensive field report from Siwa Oasis — sulfur springs, salt lakes, and historic landmarks.",
    category: "report",
    destination: "siwa",
    bunnyId: "a8f64e74-01ac-4ab4-a86d-9b24e0699c2e",
    bunnyLibraryId: LIB,
    thumbnail: THUMB_SIWA2,
  },
  {
    id: "report-salt-lakes",
    title: "بحيرات الملح",
    titleEn: "Salt Lakes",
    description: "تقرير عن بحيرات الملح العلاجية في سيوة وتأثيرها الصحي الفريد.",
    descriptionEn: "Report on Siwa's therapeutic salt lakes and their unique health benefits.",
    category: "report",
    destination: "siwa",
    bunnyId: "ff0c910a-aeb3-4e7b-83f6-30e1b6ce67dc",
    bunnyLibraryId: LIB,
    thumbnail: THUMB_BO7ERA,
  },
  {
    id: "report-siwa-market",
    title: "السوق في سيوة",
    titleEn: "Siwa's Market",
    description: "تقرير من داخل سوق سيوة — الحرف اليدوية، التوابل، وحياة السكان الأصليين.",
    descriptionEn: "Report from inside Siwa's market — crafts, spices, and indigenous daily life.",
    category: "report",
    destination: "siwa",
    bunnyId: "d04c7672-f7c8-4599-aa66-a43fd856543a",
    bunnyLibraryId: LIB,
    thumbnail: THUMB_SOUQ,
  },
  {
    id: "report-amazigh",
    title: "اللغة الأمازيغية",
    titleEn: "The Amazigh Language",
    description: "تقرير عن اللغة الأمازيغية في سيوة: أصولها، متحدثوها، ومستقبلها.",
    descriptionEn: "Report on the Amazigh language in Siwa: its origins, speakers, and future.",
    category: "report",
    destination: "siwa",
    bunnyId: "1ac328f2-ff81-4995-b866-bf065e963874",
    bunnyLibraryId: LIB,
    thumbnail: THUMB_AMAZIGH,
  },
  {
    id: "report-palms",
    title: "النخل",
    titleEn: "The Palm Trees",
    description: "تقرير عن النخل الأمازيغي في سيوة ودوره في الاقتصاد والثقافة المحلية.",
    descriptionEn: "Report on Siwa's Amazigh palm trees and their role in local economy and culture.",
    category: "report",
    destination: "siwa",
    bunnyId: "c5062b25-4142-4040-916b-d034b392e325",
    bunnyLibraryId: LIB,
    thumbnail: THUMB_PALMS,
  },
  {
    id: "report-prevention",
    title: "الوقاية خير من العلاج",
    titleEn: "Prevention Is Better Than Cure",
    description: "تقرير عام عن أهمية الوقاية الصحية وكيف تساعد السياحة العلاجية في الحفاظ على الصحة قبل المرض.",
    descriptionEn: "A general report on the importance of preventive health and how wellness tourism helps maintain health before illness strikes.",
    category: "report",
    bunnyId: "54dbbb81-07a3-4c98-9439-09b3ca581ff4",
    bunnyLibraryId: LIB,
    thumbnail: THUMB_WQAYA,
  },

  // ── مقابلات ──────────────────────────────────────────────────────
  {
    id: "interview-chinese",
    title: "مقابلة السائح الصيني",
    titleEn: "Interview with the Chinese Traveler",
    description: "مقابلة مع مسافر صيني يتحدث عن تجربته في سيوة ومصر ورأيه في السياحة العلاجية.",
    descriptionEn: "Interview with a Chinese traveler sharing his experience in Siwa, Egypt, and healing tourism.",
    category: "interview",
    destination: "siwa",
    bunnyId: "342a378d-95bc-4358-a1fc-4052b8155231",
    bunnyLibraryId: LIB,
    thumbnail: THUMB_CHINESE,
  },
  {
    id: "interview-sheikh-dhanain",
    title: "شيخ قبيلة الظناين",
    titleEn: "Sheikh of the Al-Dhanain Tribe",
    description: "مقابلة حصرية مع شيخ قبيلة الظناين — الموروث القبلي، الطبيعة، والحياة في الصحراء.",
    descriptionEn: "An exclusive interview with the Sheikh of the Al-Dhanain tribe — tribal heritage, nature, and life in the desert.",
    category: "interview",
    destination: "siwa",
    bunnyId: "d55bc24b-02ab-4e31-85f2-60fdd64206ea",
    bunnyLibraryId: LIB,
    thumbnail: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778020670/qabela_thumbnail_svcvbz.png",
  },

  // ── عن واحة ──────────────────────────────────────────────────────
  {
    id: "about-waaha",
    title: "القصة وراء الموقع",
    titleEn: "The Story Behind the Website",
    description: "فيديو يشرح فكرة منصة واحة وكيف بدأت والهدف منها.",
    descriptionEn: "A video explaining the Waaha platform concept, how it started, and its mission.",
    category: "about",
    bunnyId: "fae7694b-33ab-4ae3-9522-1d14534fe283",
    bunnyLibraryId: LIB,
    thumbnail: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778033518/Website_thumbnail_1_lerhyr.png",
    featured: true,
  },

  // ── بودكاست ──────────────────────────────────────────────────────
  {
    id: "podcast-derbala",
    title: "بودكاست محمد درباله — خبير السياحة العلاجية",
    titleEn: "Podcast with Mohamed Derbala — Healing Tourism Expert",
    description: "جلسة بودكاست مع محمد درباله، خبير متخصص في السياحة العلاجية، يتحدث عن مستقبل القطاع في مصر.",
    descriptionEn: "Podcast session with Mohamed Derbala, a healing tourism expert, discussing the future of the sector in Egypt.",
    category: "podcast",
    bunnyId: "7b0a5523-5fb4-4f6b-9af3-955ae51d85d7",
    bunnyLibraryId: LIB,
    thumbnail: THUMB_PODCAST,
    featured: true,
  },
];

/** All videos for a given destination */
export function videosByDestination(destId: string): Video[] {
  return VIDEOS.filter((v) => v.destination === destId);
}

/** All videos in a category */
export function videosByCategory(cat: VideoCategory): Video[] {
  return VIDEOS.filter((v) => v.category === cat);
}

/** Featured videos (homepage row) */
export function featuredVideos(): Video[] {
  return VIDEOS.filter((v) => v.featured);
}

/** Bunny embed URL for a video */
export function bunnyEmbedUrl(video: Video): string {
  return `https://iframe.mediadelivery.net/embed/${video.bunnyLibraryId}/${video.bunnyId}?autoplay=false&loop=false&muted=false&preload=true&responsive=true`;
}

/** Bunny auto-thumbnail URL */
export function bunnyThumbnailUrl(video: Video): string {
  if (video.thumbnail) return video.thumbnail;
  return `https://vz-${video.bunnyLibraryId}.b-cdn.net/${video.bunnyId}/thumbnail.jpg`;
}

export const CATEGORY_LABELS: Record<VideoCategory, { ar: string; en: string }> = {
  destination: { ar: "وجهات", en: "Destinations" },
  documentary: { ar: "وثائقيات", en: "Documentaries" },
  report:      { ar: "تقارير", en: "Reports" },
  interview:   { ar: "مقابلات", en: "Interviews" },
  about:       { ar: "عن واحة", en: "About Waaha" },
  podcast:     { ar: "بودكاست", en: "Podcast" },
};
