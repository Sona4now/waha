export type QuestionOption = {
  id: string;
  label: string;
  /** Optional English label — falls back to `label` if not provided. */
  labelEn?: string;
  desc?: string;
  descEn?: string;
};

export type Question = {
  id: "need" | "journeyStyle";
  text: string;
  /** Optional English text — falls back to `text` if not provided. */
  textEn?: string;
  options: QuestionOption[];
};

export const questions: Question[] = [
  {
    id: "need",
    text: "ما الذي تبحث عنه؟",
    textEn: "What are you looking for?",
    options: [
      { id: "body", label: "راحة جسدية", labelEn: "Physical relief", desc: "آلام، مفاصل، بشرة", descEn: "Pain, joints, skin" },
      { id: "mind", label: "صفاء نفسي", labelEn: "Mental clarity", desc: "توتر، قلق، إرهاق ذهني", descEn: "Stress, anxiety, burnout" },
      { id: "relax", label: "استرخاء", labelEn: "Relaxation", desc: "هدوء وتغيير جو", descEn: "Quiet and a change of scene" },
    ],
  },
  {
    id: "journeyStyle",
    text: "كيف تتخيّل رحلتك؟",
    textEn: "How do you imagine your journey?",
    options: [
      { id: "calm", label: "هادئة", labelEn: "Calm", desc: "قريبة وبإيقاع بطيء", descEn: "Close by, slow-paced" },
      { id: "exploratory", label: "استكشافية", labelEn: "Exploratory", desc: "أماكن وتجارب جديدة", descEn: "New places and experiences" },
      { id: "deep", label: "عميقة", labelEn: "Deep", desc: "عزلة وتأمل طويل", descEn: "Solitude and long reflection" },
    ],
  },
];

/**
 * Localised view of a Question — picks the English text/labels when
 * locale is "en", otherwise returns the original Arabic source.
 */
export function localizeQuestion(q: Question, locale: "ar" | "en"): Question {
  if (locale !== "en") return q;
  return {
    ...q,
    text: q.textEn ?? q.text,
    options: q.options.map((o) => ({
      ...o,
      label: o.labelEn ?? o.label,
      desc: o.descEn ?? o.desc,
    })),
  };
}
