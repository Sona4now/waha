/**
 * Audio asset registry for the cinematic intro experience (`/`).
 *
 * All VO clips and ambient tracks are listed here with their file paths
 * under /public/intro/. When a file isn't there yet, the helpers below
 * fall back gracefully — the user gets silence for VO and a CDN-hosted
 * placeholder for ambient — so the product keeps working while you record.
 *
 * Once the real MP3/M4A files are dropped into /public/intro/{vo/ar, vo/en, ambient}
 * the app uses them automatically. No code changes needed.
 */

const INTRO_ROOT = "/intro";

/** Master switch for the intro's narration and ambient tracks. */
export const INTRO_SOUND_ENABLED = false;

/** Fallback CDN URLs while you produce the real ambient tracks.
 *  Drop /public/intro/ambient/intro__<key>.mp3 to replace any of them. */
const FALLBACK_AMBIENT: Record<IntroAmbient, string> = {
  nature:
    "https://cdn.freesound.org/previews/462/462807_7799498-lq.mp3",
  wind: "https://cdn.freesound.org/previews/530/530679_8079834-lq.mp3",
  waves:
    "https://cdn.freesound.org/previews/467/467539_5765668-lq.mp3",
};

/* ─────────────────────────────────────────────────────────
   VO clip ids — matched 1:1 to filenames under
   /public/intro/vo/{locale}/{id}.mp3 or .m4a
   ───────────────────────────────────────────────────────── */

export type IntroVoId =
  | "entry-tag"
  | "entry-title"
  | "entry-start"
  | "entry-skip"
  | "hook-1"
  | "hook-2"
  | "discovery-question"
  | "discovery-sea"
  | "discovery-desert"
  | "discovery-mountains"
  | "discovery-oasis"
  | "need-question"
  | "need-body"
  | "need-mind"
  | "need-relax"
  | "style-question"
  | "style-calm"
  | "style-exploratory"
  | "style-deep"
  | "q1"
  | "q2"
  | "q3"
  | "processing"
  | "reveal-suggested"
  | "reveal-safaga"
  | "reveal-siwa"
  | "reveal-sinai"
  | "reveal-fayoum"
  | "reveal-bahariya"
  | "reveal-wadi-degla"
  | "reveal-shagie-farms"
  | "reveal-why"
  | "reveal-poem-safaga"
  | "reveal-poem-siwa"
  | "reveal-poem-sinai"
  | "reveal-poem-fayoum"
  | "reveal-poem-bahariya"
  | "reveal-poem-wadi-degla"
  | "reveal-poem-shagie-farms"
  | "reveal-explore"
  | "reveal-watch-360"
  | "reveal-share"
  | "teaser-360-title"
  | "teaser-360-hint"
  | "teaser-360-continue"
  | "returning-title"
  | "returning-continue"
  | "returning-restart"
  | "transition-title"
  | "transition-enter"
  | "transition";

/** Quick map from clip id to the spoken text in each locale.
 *  Used for documentation, accessibility subtitles, and to power the
 *  Web Speech fallback when no MP3 file is present. */
export const INTRO_VO_TEXT: Record<
  IntroVoId,
  { ar: string; en: string }
> = {
  "entry-tag": {
    ar: "السياحة الاستشفائية في مصر",
    en: "Healing tourism in Egypt",
  },
  "entry-title": {
    ar: "ابدأ رحلة الشفاء",
    en: "Begin your healing journey",
  },
  "entry-start": {
    ar: "ابدأ التجربة",
    en: "Begin the experience",
  },
  "entry-skip": {
    ar: "ادخل للموقع مباشرة",
    en: "Skip to site",
  },
  "hook-1": {
    ar: "مش كل علاج بيبدأ من دواء",
    en: "Not every cure starts with medicine",
  },
  "hook-2": {
    ar: "أحياناً... يبدأ من مكان",
    en: "Sometimes… it starts with a place",
  },
  "discovery-question": {
    ar: "أين تجد راحتك؟",
    en: "Where do you find peace?",
  },
  "discovery-sea": { ar: "البحر", en: "The sea" },
  "discovery-desert": { ar: "الصحراء", en: "The desert" },
  "discovery-mountains": { ar: "الجبال", en: "The mountains" },
  "discovery-oasis": { ar: "الواحات", en: "The oases" },
  "need-question": {
    ar: "ما الذي تبحث عنه؟",
    en: "What are you looking for?",
  },
  "need-body": { ar: "راحة جسدية", en: "Physical relief" },
  "need-mind": { ar: "صفاء نفسي", en: "Mental clarity" },
  "need-relax": { ar: "استرخاء", en: "Relaxation" },
  "style-question": {
    ar: "كيف تتخيّل رحلتك؟",
    en: "How do you imagine your journey?",
  },
  "style-calm": { ar: "هادئة", en: "Calm" },
  "style-exploratory": { ar: "استكشافية", en: "Exploratory" },
  "style-deep": { ar: "عميقة", en: "Deep" },
  q1: {
    ar: "ما الذي تبحث عنه؟",
    en: "What are you looking for?",
  },
  q2: {
    ar: "أين تجد راحتك؟",
    en: "Where do you find peace?",
  },
  q3: {
    ar: "كيف تتخيّل رحلتك؟",
    en: "How do you imagine your journey?",
  },
  processing: {
    ar: "نرسم لك رحلتك",
    en: "Mapping your journey",
  },
  "reveal-suggested": {
    ar: "وجهتك المقترحة",
    en: "Your suggested destination",
  },
  "reveal-safaga": {
    ar: "سفاجا. حيث يبدأ الجسد في التذكّر.",
    en: "Safaga. Where the body begins to remember.",
  },
  "reveal-siwa": {
    ar: "سيوة. حيث الصمت يتكلّم.",
    en: "Siwa. Where silence speaks.",
  },
  "reveal-sinai": {
    ar: "سيناء. حيث تلمس السماء والأرض معاً.",
    en: "Sinai. Where sky and earth touch as one.",
  },
  "reveal-fayoum": {
    ar: "الفيوم. واحة الروح الهادئة.",
    en: "Fayoum. An oasis for a quiet soul.",
  },
  "reveal-bahariya": {
    ar: "الواحات البحرية. حيث الصحراء تحتضنك.",
    en: "Bahariya. Where the desert holds you close.",
  },
  "reveal-wadi-degla": {
    ar: "وادي دجلة. صمت الصحراء على أطراف المدينة.",
    en: "Wadi Degla. Desert silence at the edge of the city.",
  },
  "reveal-shagie-farms": {
    ar: "مزارع شجيع. حيث الشفاء يبدأ من الأرض.",
    en: "Shagie Farms. Where healing begins from the soil.",
  },
  "reveal-why": {
    ar: "اخترنا هذه الوجهة لأنها تشبه إجاباتك.",
    en: "We chose this destination because it matches your answers.",
  },
  "reveal-poem-safaga": {
    ar: "مياهها تعرف ما تحتاجه قبل أن تسأل.",
    en: "Its waters know what you need before you ask.",
  },
  "reveal-poem-siwa": {
    ar: "في قلب الصحراء، تجد ما فقدته في الضوضاء.",
    en: "In the heart of the desert, you find what you lost in the noise.",
  },
  "reveal-poem-sinai": {
    ar: "الجبال لا تعجل، وهي تعلّمك ذلك.",
    en: "Mountains never rush, and they teach you the same.",
  },
  "reveal-poem-fayoum": {
    ar: "حيث يختلط الماء بالرمل وتولد اللحظة.",
    en: "Where water meets sand and the moment is born.",
  },
  "reveal-poem-bahariya": {
    ar: "في الصحراء البيضاء، كل شيء يعود إلى أصله.",
    en: "In the White Desert, everything returns to its origin.",
  },
  "reveal-poem-wadi-degla": {
    ar: "قريب جداً، وكأنه بعيد عن كل شيء.",
    en: "So close, and yet far from everything.",
  },
  "reveal-poem-shagie-farms": {
    ar: "في ظل الأشجار، يتعلم الجسد أن يتنفس ببطء.",
    en: "In the shade of the trees, the body learns to breathe slowly.",
  },
  "reveal-explore": {
    ar: "استكشف الرحلة",
    en: "Explore the journey",
  },
  "reveal-watch-360": {
    ar: "شاهد المكان من كل زاوية",
    en: "Watch the place from every angle",
  },
  "reveal-share": {
    ar: "شارك نتيجتك",
    en: "Share your result",
  },
  "teaser-360-title": {
    ar: "من كل زاوية",
    en: "From every angle",
  },
  "teaser-360-hint": {
    ar: "اسحب يميناً ويساراً لاستكشاف المكان",
    en: "Drag left and right to explore the place",
  },
  "teaser-360-continue": {
    ar: "متابعة الرحلة",
    en: "Continue the journey",
  },
  "returning-title": {
    ar: "المكان ما زال يناديك.",
    en: "The place is still calling you.",
  },
  "returning-continue": {
    ar: "كمّل رحلتك",
    en: "Continue journey",
  },
  "returning-restart": {
    ar: "ابدأ من جديد",
    en: "Start fresh",
  },
  "transition-title": {
    ar: "رحلتك بدأت من هنا",
    en: "Your journey begins here",
  },
  "transition-enter": {
    ar: "ادخل إلى الموقع",
    en: "Enter the site",
  },
  transition: {
    ar: "رحلتك بدأت. تعالى نكمل.",
    en: "Your journey has begun. Let's continue.",
  },
};

/* ─────────────────────────────────────────────────────────
   Ambient music — three moods threaded through the intro.
   ───────────────────────────────────────────────────────── */

export type IntroAmbient = "nature" | "wind" | "waves";

/** Build the local URL for an intro ambient track. */
export function introAmbientUrl(track: IntroAmbient): string {
  return `${INTRO_ROOT}/ambient/intro__${track}.mp3`;
}

const VO_EXTENSIONS = ["mp3", "m4a"] as const;

/** Build candidate local URLs for an intro VO clip in the active locale. */
export function introVoUrls(id: IntroVoId, locale: "ar" | "en"): string[] {
  return VO_EXTENSIONS.map((ext) => `${INTRO_ROOT}/vo/${locale}/${id}.${ext}`);
}

/** Backward-compatible helper: default URL remains mp3. */
export function introVoUrl(id: IntroVoId, locale: "ar" | "en"): string {
  return introVoUrls(id, locale)[0];
}

/* ─────────────────────────────────────────────────────────
   Availability probe with sessionStorage cache, mirroring the
   meditation room's strategy so we hit the network at most once
   per asset per session.
   ───────────────────────────────────────────────────────── */

const AVAILABILITY_CACHE = new Map<string, boolean>();

export async function isIntroAudioAvailable(url: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (AVAILABILITY_CACHE.has(url)) return AVAILABILITY_CACHE.get(url)!;

  const storageKey = `waaha_intro_avail_${url}`;
  try {
    const cached = sessionStorage.getItem(storageKey);
    if (cached !== null) {
      const v = cached === "1";
      AVAILABILITY_CACHE.set(url, v);
      return v;
    }
  } catch {
    /* private mode — skip cache */
  }

  try {
    const res = await fetch(url, { method: "HEAD" });
    const ok = res.ok;
    AVAILABILITY_CACHE.set(url, ok);
    try {
      sessionStorage.setItem(storageKey, ok ? "1" : "0");
    } catch {
      /* ignore */
    }
    return ok;
  } catch {
    AVAILABILITY_CACHE.set(url, false);
    return false;
  }
}

/** Prefer local file → CDN fallback → null. */
export async function resolveIntroAmbient(
  track: IntroAmbient,
): Promise<string | null> {
  const local = introAmbientUrl(track);
  if (await isIntroAudioAvailable(local)) return local;
  return FALLBACK_AMBIENT[track] ?? null;
}

/** Prefer local VO mp3 → m4a → null (caller decides whether to use Web Speech). */
export async function resolveIntroVo(
  id: IntroVoId,
  locale: "ar" | "en",
): Promise<string | null> {
  for (const url of introVoUrls(id, locale)) {
    if (await isIntroAudioAvailable(url)) return url;
  }
  return null;
}
