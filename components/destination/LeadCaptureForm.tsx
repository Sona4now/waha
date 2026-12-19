"use client";

import { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CONTACT_PHONE_INTL, CONTACT_PHONE_DISPLAY } from "@/lib/siteMeta";
import { useTranslations } from "@/components/site/LocaleProvider";

const PROFILE_KEY = "waaha_lead_profile";
const TIER_KEY = "waaha_chosen_tier";
const COOLDOWN_KEY = "waaha_lead_cooldown";
const COOLDOWN_HOURS = 4;

interface Props {
  destinationId: string;
  destinationName: string;
}

interface SavedProfile {
  name: string;
  phone: string;
  people: string;
}

/**
 * Per-destination guidance request form.
 *
 * Posts nothing to a backend (we don't have one) — instead it composes a
 * structured WhatsApp message and opens wa.me with it pre-filled. The
 * operator on the other end gets the user's name, phone, dates, and
 * party size in one message and can share awareness-focused guidance.
 *
 * WhatsApp is universal in the Egyptian market, and skipping the backend
 * keeps the flow simple. Waha does not organize or book trips.
 */
export default function LeadCaptureForm({
  destinationId,
  destinationName,
}: Props) {
  const { t, locale } = useTranslations();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [dates, setDates] = useState("");
  const [people, setPeople] = useState("2");
  const [notes, setNotes] = useState("");
  const [sent, setSent] = useState(false);
  const [waUrl, setWaUrl] = useState("");
  const [returning, setReturning] = useState(false);

  // Pre-fill from a previous successful lead — same user shouldn't have to
  // re-type their name/phone for every destination.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const id = setTimeout(() => {
      try {
        const raw = localStorage.getItem(PROFILE_KEY);
        if (raw) {
          const saved: SavedProfile = JSON.parse(raw);
          if (saved.name) setName(saved.name);
          if (saved.phone) setPhone(saved.phone);
          if (saved.people) setPeople(saved.people);
          if (saved.name) setReturning(true);
        }
        const tier = sessionStorage.getItem(TIER_KEY);
        if (tier) {
          const labelByTier: Record<string, string> =
            locale === "en"
              ? {
                  basic: "Interested in the short example plan",
                  standard: "Interested in the recommended example plan",
                  premium: "Interested in the extended example plan",
                }
              : {
                  basic: "مهتم بالنموذج المختصر",
                  standard: "مهتم بالنموذج الموصى به",
                  premium: "مهتم بالنموذج الممتد",
                };
          if (labelByTier[tier]) setNotes(labelByTier[tier]);
          sessionStorage.removeItem(TIER_KEY);
        }
        // Came here from the Egypt journey: carry the party size and trip length over.
        const rec = JSON.parse(localStorage.getItem("waaha_recommendation") || "null");
        if (rec && rec.destinationId === destinationId) {
          const party: Record<string, string> = { solo: "1", two: "2", family: "4" };
          if (!raw && party[rec.who]) setPeople(party[rec.who]);
          const length: Record<string, [string, string]> = {
            day: ["يوم واحد", "One day"],
            weekend: ["ويكند", "A weekend"],
            week: ["أسبوع", "A week"],
          };
          if (length[rec.time]) setDates(length[rec.time][locale === "en" ? 1 : 0]);
        }
        const cd = localStorage.getItem(COOLDOWN_KEY);
        if (cd) {
          const last = parseInt(cd, 10);
          if (
            !Number.isNaN(last) &&
            Date.now() - last < COOLDOWN_HOURS * 60 * 60 * 1000
          ) {
            setSent(true);
          }
        }
      } catch {}
    }, 0);
    return () => clearTimeout(id);
  }, [destinationId, locale]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    const body = (
      locale === "en"
        ? [
            `Guidance request — ${destinationName}`,
            "",
            `Name: ${name.trim()}`,
            `Phone: ${phone.trim()}`,
            `Preferred dates: ${dates.trim() || "Flexible"}`,
            `Group size: ${people}`,
            notes.trim() ? `Notes: ${notes.trim()}` : "",
            "",
            `(Sent from /destination/${destinationId})`,
          ]
        : [
            `طلب معلومات إرشادية — ${destinationName}`,
            "",
            `الاسم: ${name.trim()}`,
            `الموبايل: ${phone.trim()}`,
            `الموعد المفضّل: ${dates.trim() || "مرن"}`,
            `عدد الأشخاص: ${people}`,
            notes.trim() ? `ملاحظات: ${notes.trim()}` : "",
            "",
            `(تم إرسال هذا الطلب من /destination/${destinationId})`,
          ]
    )
      .filter(Boolean)
      .join("\n");

    const url = `https://wa.me/${CONTACT_PHONE_INTL}?text=${encodeURIComponent(body)}`;
    setWaUrl(url);
    // A blocked pop-up returns null: open WhatsApp in this tab instead, so the message is never lost.
    if (!window.open(url, "_blank")) window.location.href = url;
    setSent(true);

    // Persist profile for next time so they don't re-type.
    try {
      const profile: SavedProfile = {
        name: name.trim(),
        phone: phone.trim(),
        people,
      };
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
    } catch {}

    // Lead count for the future analytics dashboard.
    try {
      const key = "waaha_lead_count";
      const cur = parseInt(localStorage.getItem(key) || "0", 10);
      localStorage.setItem(key, String(cur + 1));
    } catch {}
  }

  return (
    <div
      className="text-ink"
      dir={locale === "en" ? "ltr" : "rtl"}
    >
      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div
            key="sent"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="text-center py-6"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-olive mb-4 text-3xl">
              ✓
            </div>
            <h3 className="text-xl font-bold mb-2">
              {t("lead.successTitle")}
            </h3>
            <p className="leading-relaxed mb-5 max-w-sm mx-auto">
              {t("lead.successBody")} {t("lead.directLine")}{" "}
              <a
                href={`tel:+${CONTACT_PHONE_INTL}`}
                className="font-bold text-link underline"
              >
                {CONTACT_PHONE_DISPLAY}
              </a>
            </p>
            <button
              onClick={() => setSent(false)}
              className="py-2 text-link underline"
            >
              {t("lead.anotherRequest")}
            </button>
            {waUrl && (
              <p className="mt-3 text-sm">
                <a href={waUrl} target="_blank" rel="noopener noreferrer" className="text-link underline">
                  {t("lead.openWhatsapp")}
                </a>
              </p>
            )}
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
          >
            <h2 className="mb-3 font-display text-3xl leading-[1.25] md:text-5xl">
              {locale === "en" ? `Ask about ${destinationName}` : `اسأل عن ${destinationName}`}
            </h2>
            <p className="mb-8 max-w-2xl text-lg leading-relaxed">
              {t("lead.subtitle")}
            </p>
            {returning && (
              <div className="mb-5 inline-flex items-center gap-2 font-bold text-link">
                <span>
                  {t("lead.returningHi").replace("{name}", name)}
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
              <FormField
                label={t("lead.name")}
                value={name}
                onChange={setName}
                placeholder={t("lead.namePlaceholder")}
                required
                autoComplete="name"
              />
              <FormField
                label={t("lead.phone")}
                value={phone}
                onChange={setPhone}
                placeholder={t("lead.phonePlaceholder")}
                type="tel"
                required
                inputMode="tel"
                autoComplete="tel"
              />
              <FormField
                label={t("lead.dates")}
                value={dates}
                onChange={setDates}
                placeholder={t("lead.datesPlaceholder")}
              />
              <SelectField
                label={t("lead.people")}
                value={people}
                onChange={setPeople}
                options={[
                  { v: "1", l: t("lead.groupOne") },
                  { v: "2", l: t("lead.groupTwo") },
                  { v: "3", l: t("lead.groupThree") },
                  { v: "4", l: t("lead.groupFour") },
                  { v: "5+", l: t("lead.groupFivePlus") },
                ]}
              />
            </div>

            <FormField
              label={t("lead.notes")}
              value={notes}
              onChange={setNotes}
              placeholder={t("lead.notesPlaceholder")}
              multiline
            />

            <button
              type="submit"
              disabled={!name.trim() || !phone.trim()}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-olive px-8 py-4 text-base font-bold text-navy transition-colors hover:bg-olive-light disabled:cursor-not-allowed disabled:bg-line disabled:text-muted sm:w-auto"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.693.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              <span>{t("lead.send")}</span>
            </button>

            <p className="mt-4 text-sm leading-relaxed text-muted">
              {t("lead.noFee")}
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  multiline?: boolean;
  inputMode?: "tel" | "text" | "email" | "numeric";
  autoComplete?: string;
}

function FormField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
  multiline,
  inputMode,
  autoComplete,
}: FieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block font-semibold">
        {label} {required && <span className="text-link">*</span>}
      </span>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={3}
          className="w-full rounded-xl border border-line bg-card px-4 py-3.5 text-base text-ink placeholder:text-muted focus:border-link focus:outline-2 focus:outline-olive resize-none"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          inputMode={inputMode}
          autoComplete={autoComplete}
          className="w-full rounded-xl border border-line bg-card px-4 py-3.5 text-base text-ink placeholder:text-muted focus:border-link focus:outline-2 focus:outline-olive"
        />
      )}
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { v: string; l: string }[];
}) {
  return (
    <label className="block">
      <span className="mb-2 block font-semibold">
        {label}
      </span>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-line bg-card px-4 py-3.5 text-base text-ink placeholder:text-muted focus:border-link focus:outline-2 focus:outline-olive appearance-none pe-10"
        >
          {options.map((o) => (
            <option key={o.v} value={o.v}>
              {o.l}
            </option>
          ))}
        </select>
        <svg
          className="absolute end-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </label>
  );
}
