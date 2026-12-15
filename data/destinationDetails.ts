/**
 * Long-form destination content: who a place suits, how a visit unfolds, and
 * the detailed healing sites, in Arabic with English overlays.
 */

export interface TimelineStep {
  time: string;
  icon: string;
  title: string;
  description: string;
}

export type LocalText = { ar: string; en: string };
export type JourneyStep = {
  title: LocalText;
  body: LocalText;
  tab?: string;
  href?: string;
};
export type DestinationUxProfile = {
  decision: LocalText;
  goodFor: LocalText[];
  notFor: LocalText[];
  preparation: LocalText[];
  journey: JourneyStep[];
  caution: LocalText;
};
export type SuitabilityView = "fit" | "avoid" | "prepare";

export const DESTINATION_UX: Record<string, DestinationUxProfile> = {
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

export function pickText(text: LocalText, locale: "ar" | "en") {
  return locale === "en" ? text.en : text.ar;
}

export function getExperienceRhythm(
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
export interface TherapeuticSite {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  color: string;
  sections: { title: string; icon: string; content: string[] }[];
  warnings?: string[];
  quickFacts: { label: string; value: string; icon: string }[];
}

export const SINAI_SITES: TherapeuticSite[] = [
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
export interface SafagaElement {
  id: string;
  name: string;
  icon: string;
  color: string;
  content: string[];
}

export const SAFAGA_ELEMENTS: SafagaElement[] = [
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

export const SAFAGA_DISEASES = [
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

export const SAFAGA_CENTERS = [
  { name: "مينا فيل", desc: "رمال سوداء غنية بالمعادن — علاج المفاصل + غوص", icon: "🏨" },
  { name: "خليج أبو سوما", desc: "رمال ناعمة ومياه صافية — العلاج البحري", icon: "🏖️" },
  { name: "لوتس باي", desc: "ملوحة عالية — برامج علاجية بالمياه", icon: "💧" },
];

/* ─── Siwa Therapeutic Sites Data ─── */
export const SIWA_SITES: TherapeuticSite[] = [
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

export const SIWA_QUICK_STATS = [
  { label: "عدد العيون", value: "200", icon: "💧" },
  { label: "عدد الآبار", value: "1,000", icon: "🕳️" },
  { label: "إنتاج المياه", value: "190,000 م³/يوم", icon: "🌊" },
  { label: "مساحة المحمية", value: "7,800 كم²", icon: "🌿" },
  { label: "أنواع النباتات", value: "154 نوع", icon: "🌱" },
  { label: "عدد النخيل", value: "300,000", icon: "🌴" },
];

/* ─── Fayoum Sites Data ─── */
export const FAYOUM_SITES: TherapeuticSite[] = [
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
export const BAHARIYA_SITES: TherapeuticSite[] = [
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

export type TherapeuticSiteEn = {
  name: string;
  subtitle: string;
  sections: { title: string; content: string[] }[];
  warnings?: string[];
  quickFacts: { label: string; value: string }[];
};

export const THERAPEUTIC_SITE_EN: Record<string, TherapeuticSiteEn> = {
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

export const SAFAGA_ELEMENTS_EN: Record<string, { name: string; content: string[] }> = {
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

export const SAFAGA_DISEASES_EN: Record<string, { name: string; description: string; treatment: string; warning: string }> = {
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

export const SAFAGA_CENTERS_EN: Record<string, { name: string; desc: string }> = {
  "مينا فيل": { name: "Menaville", desc: "Mineral-rich black sand — joint care + diving" },
  "خليج أبو سوما": { name: "Abu Soma Bay", desc: "Soft sand and clear water — marine therapy" },
  "لوتس باي": { name: "Lotus Bay", desc: "High salinity — water-based wellness programs" },
};

export const SIWA_QUICK_STATS_EN = [
  { label: "Springs", value: "200" },
  { label: "Wells", value: "1,000" },
  { label: "Water output", value: "190,000 m³/day" },
  { label: "Reserve area", value: "7,800 km²" },
  { label: "Plant species", value: "154" },
  { label: "Palm trees", value: "300,000" },
];

export function localizeTherapeuticSite(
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

export function localizeSafagaElement(
  element: SafagaElement,
  locale: "ar" | "en",
): SafagaElement {
  if (locale !== "en") return element;
  const en = SAFAGA_ELEMENTS_EN[element.id];
  if (!en) return element;
  return { ...element, name: en.name, content: en.content };
}

export function localizeSafagaDisease(
  disease: (typeof SAFAGA_DISEASES)[number],
  locale: "ar" | "en",
) {
  if (locale !== "en") return disease;
  const en = SAFAGA_DISEASES_EN[disease.name];
  return en ? { ...disease, ...en } : disease;
}

export function localizeSafagaCenter(
  center: (typeof SAFAGA_CENTERS)[number],
  locale: "ar" | "en",
) {
  if (locale !== "en") return center;
  const en = SAFAGA_CENTERS_EN[center.name];
  return en ? { ...center, ...en } : center;
}

export function localizeSiwaQuickStat(
  stat: (typeof SIWA_QUICK_STATS)[number],
  index: number,
  locale: "ar" | "en",
) {
  if (locale !== "en") return stat;
  const en = SIWA_QUICK_STATS_EN[index];
  return en ? { ...stat, ...en } : stat;
}
