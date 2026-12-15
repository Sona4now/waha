"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useTranslations } from "./LocaleProvider";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

// Arabic captions come from data; these are their English labels.
const CAPTION_EN: Record<string, string> = {
  "البحر الأحمر — سفاجا": "The Red Sea — Safaga",
  "الشعاب المرجانية": "Coral reefs",
  "مياه سفاجا الزرقاء": "The blue waters of Safaga",
  "غروب الشمس في سفاجا": "Sunset in Safaga",
  "الرمال الذهبية": "Golden sands",
  "العلاج بالشمس": "Heliotherapy",
  "واحة سيوة": "Siwa Oasis",
  "بحيرات الملح": "Salt lakes",
  "النخيل والزيتون": "Palms and olives",
  "العيون الكبريتية": "Sulfur springs",
  "الصحراء الغربية": "Western Desert",
  "العمارة التقليدية": "Traditional architecture",
  "جبال سيناء الشاهقة": "Towering Sinai mountains",
  "وادي رم": "Wadi Rum",
  "سانت كاترين": "Saint Catherine",
  "البحر الأحمر من الجبل": "The Red Sea from the mountain",
  "صخور ملونة": "Colored rocks",
  "الصحراء الجبلية": "Mountain desert",
  "بحيرة قارون": "Lake Qarun",
  "الفيوم الخضراء": "Green Fayoum",
  "وادي الحيتان": "Wadi El Hitan",
  "شلالات وادي الريان": "Wadi El Rayan waterfalls",
  "غروب الصحراء": "Desert sunset",
  "قرية تونس": "Tunis Village",
  "الصحراء البيضاء": "The White Desert",
  "تكوينات صخرية": "Rock formations",
  "سماء الصحراء": "Desert sky",
  "العيون الحارة": "Hot springs",
  "واحة بين الصحاري": "Oasis between deserts",
  "جبل الكريستال": "Crystal Mountain",
  "مزارع شجيع": "Shagie Farms",
};

function localizeLabel(label: string, isEn: boolean, dict: Record<string, string>) {
  if (!isEn) return label;
  return dict[label] ?? label;
}

export interface GalleryImage {
  url: string;
  caption?: string;
  category?: string;
}

interface Props {
  images: GalleryImage[];
}

export default function Gallery({ images }: Props) {
  const { locale } = useTranslations();
  const isEn = locale === "en";
  const root = useRef<HTMLDivElement>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const half = images.length > 5 ? Math.ceil(images.length / 2) : images.length;
  const all = images.map((img, i) => ({ img, i }));
  const rows = [all.slice(0, half), all.slice(half)].filter((r) => r.length);

  // The two strips slide against each other, each travelling exactly its hidden length.
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>("[data-film]").forEach((film, r) => {
          const hidden = () => Math.max(0, film.offsetWidth - window.innerWidth) * (isEn ? -1 : 1);
          gsap.fromTo(
            film,
            { x: () => (r % 2 ? hidden() : 0) },
            {
              x: () => (r % 2 ? 0 : hidden()),
              ease: "none",
              scrollTrigger: { trigger: root.current, start: "top 85%", end: "bottom 15%", scrub: 0.5, invalidateOnRefresh: true },
            },
          );
        });
      });
    },
    { scope: root, dependencies: [images.length, isEn], revertOnUpdate: true },
  );

  const closeLightbox = useCallback(() => {
    setLightboxIdx(null);
  }, []);

  const next = useCallback(() => {
    if (lightboxIdx === null) return;
    setLightboxIdx((lightboxIdx + 1) % images.length);
  }, [lightboxIdx, images.length]);

  const prev = useCallback(() => {
    if (lightboxIdx === null) return;
    setLightboxIdx(
      lightboxIdx === 0 ? images.length - 1 : lightboxIdx - 1
    );
  }, [lightboxIdx, images.length]);

  // Keyboard navigation
  useEffect(() => {
    if (lightboxIdx === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeLightbox();
      // Same sides as the on-screen arrows: left is next.
      if (e.key === "ArrowLeft") next();
      if (e.key === "ArrowRight") prev();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, next, prev, closeLightbox]);

  return (
    <>
      <div ref={root} className="space-y-3 md:space-y-4">
        {rows.map((row, r) => (
          <div key={r} data-row className="no-scrollbar overflow-clip motion-reduce:overflow-x-auto">
            <div data-film className="flex w-max gap-3 px-3 md:gap-4 md:px-4">
              {row.map(({ img, i }, k) => (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => setLightboxIdx(i)}
                  aria-label={img.caption ? localizeLabel(img.caption, isEn, CAPTION_EN) : isEn ? "Open photo" : "افتح الصورة"}
                  className={`group relative h-52 shrink-0 overflow-hidden rounded-2xl bg-raised md:h-80 ${
                    (k + r) % 3 === 0 ? "w-80 md:w-[34rem]" : (k + r) % 3 === 1 ? "w-44 md:w-64" : "w-64 md:w-[26rem]"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 320px, 544px"
                    className="object-cover transition-transform duration-700 ease-out-strong group-hover:scale-[1.04]"
                  />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={closeLightbox}
          >
            {/* Close */}
            <button
              onClick={closeLightbox}
              className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors z-10"
              aria-label={isEn ? "Close" : "إغلاق"}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            {/* Counter */}
            <div className="absolute top-5 left-5 px-4 py-2 rounded-full bg-white/10 text-white text-sm font-semibold">
              {lightboxIdx + 1} / {images.length}
            </div>

            {/* Prev (right arrow on RTL = prev) */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              className="absolute right-5 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors z-10"
              aria-label={isEn ? "Previous" : "السابق"}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>

            {/* Next */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              className="absolute left-5 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors z-10"
              aria-label={isEn ? "Next" : "التالي"}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            {/* Image */}
            <motion.div
              key={lightboxIdx}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="relative max-w-5xl max-h-[85vh] w-full"
              onClick={(e) => e.stopPropagation()}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- lightbox needs intrinsic browser sizing for arbitrary remote images */}
              <img
                src={images[lightboxIdx].url}
                alt={
                  images[lightboxIdx].caption
                    ? localizeLabel(images[lightboxIdx].caption, isEn, CAPTION_EN)
                    : ""
                }
                className="max-w-full max-h-[85vh] w-auto h-auto mx-auto rounded-xl shadow-2xl"
              />
              {images[lightboxIdx].caption && (
                <div className="absolute bottom-0 right-0 left-0 bg-gradient-to-t from-black/90 to-transparent p-6 rounded-b-xl">
                  <p className="text-white text-center font-semibold">
                    {localizeLabel(images[lightboxIdx].caption!, isEn, CAPTION_EN)}
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// Pre-built gallery sets for each destination
export function getGalleryForDestination(destId: string): GalleryImage[] {
  const galleries: Record<string, GalleryImage[]> = {
    safaga: [
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778001099/safaga_lotas_bay_ryqc3f.png",
        caption: "خليج اللوتس — سفاجا",
        category: "البحر",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778001098/safag_exploring_sea_spnv1p.png",
        caption: "استكشاف البحر",
        category: "البحر",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778001098/mennaviille_ezwayu.png",
        caption: "منافيل",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778001097/safagaa_corals_vqqesi.png",
        caption: "الشعاب المرجانية",
        category: "البحر",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778001097/safaga_bary_exipjs.png",
        caption: "الخليج",
        category: "البحر",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778001096/safaaga_sunset_funcog.png",
        caption: "غروب الشمس في سفاجا",
        category: "الطبيعة",
      },
    ],
    siwa: [
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996886/gabl_mawta_vczojk.png",
        caption: "جبل الموتى",
        category: "التراث",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996886/siwa_amun_j1ziw6.png",
        caption: "معبد آمون",
        category: "التراث",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996886/siwa_salts_raicad.png",
        caption: "بحيرات الملح",
        category: "البحيرات",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996886/dakror_z2e8gi.png",
        caption: "جبل الدكرور",
        category: "العلاج",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996884/ChatGPT_Image_May_5_2026_12_11_13_AM_qs5kh8.png",
        caption: "سيوة",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996884/ChatGPT_Image_May_5_2026_12_06_07_AM_fkp9kz.png",
        caption: "سيوة",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996884/gabl_mawta_guide_atfu7s.png",
        caption: "جبل الموتى — الدليل السياحي",
        category: "التراث",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996884/salt_caves_wtgwcn.png",
        caption: "كهوف الملح",
        category: "البحيرات",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996883/siwa_desert_jsertv.png",
        caption: "صحراء سيوة",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996883/fetnas_rest_area_zj8v4j.png",
        caption: "منطقة فتناس",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996883/ChatGPT_Image_May_5_2026_06_45_18_PM_dg3k2c.png",
        caption: "سيوة",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996883/ChatGPT_Image_May_5_2026_06_48_38_PM_ogxiip.png",
        caption: "سيوة",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996882/ChatGPT_Image_May_5_2026_06_46_35_PM_nkmy9k.png",
        caption: "سيوة",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996882/3en_brizi_tbjby2.png",
        caption: "عين بريزي",
        category: "العيون",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996882/ChatGPT_Image_May_5_2026_06_51_44_PM_hwgymr.png",
        caption: "سيوة",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996881/ChatGPT_Image_May_5_2026_06_53_53_PM_hakeuj.png",
        caption: "سيوة",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996880/ChatGPT_Image_May_5_2026_06_59_01_PM_ogga7p.png",
        caption: "سيوة",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996880/ChatGPT_Image_May_5_2026_06_57_13_PM_dodi2n.png",
        caption: "سيوة",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996880/ChatGPT_Image_May_5_2026_06_55_04_PM_mskxsz.png",
        caption: "سيوة",
        category: "الطبيعة",
      },
    ],
    sinai: [
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777999644/ChatGPT_Image_May_4_2026_11_16_26_PM_gkqt7g.png",
        caption: "سيناء",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996999/sarabet_el_khadem_bmtjsn.png",
        caption: "سرابيط الخادم",
        category: "التراث",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996958/wadi_2sl_ras_sdr_rfa5fd.png",
        caption: "وادي عسل — رأس سدر",
        category: "العيون",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996957/dahab_jklqkp.png",
        caption: "دهب",
        category: "البحر",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996955/nakhel_3yon_mousa_rzfc8v.png",
        caption: "نخل عيون موسى",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996952/3yon_mousa_f7se7o.png",
        caption: "عيون موسى",
        category: "العيون",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996950/m3bd_7athor_lajlad.png",
        caption: "معبد حتحور",
        category: "التراث",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996948/hadba_gablia_srabet_j2m8i1.png",
        caption: "الهضبة الجبلية — سرابيط",
        category: "الجبال",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996947/sinai_stary_night_icl2my.png",
        caption: "سيناء ليلاً",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996946/hathour_srabet_el_khadem_muq8wu.png",
        caption: "حتحور — سرابيط الخادم",
        category: "التراث",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996944/7mam_mousa_fmmbr5.png",
        caption: "حمام موسى",
        category: "العيون",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996944/3yon_mousa_vcoibl.png",
        caption: "عيون موسى",
        category: "العيون",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996944/wadi_3sl_bo7era_kkwvdj.png",
        caption: "وادي عسل — البحيرة",
        category: "العيون",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996944/srabet_el_khadem_gor7rh.png",
        caption: "سرابيط الخادم",
        category: "التراث",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777996943/7mam_mousa_mn_bara_wcgqlz.png",
        caption: "حمام موسى من الخارج",
        category: "العيون",
      },
    ],
    fayoum: [
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777998870/ChatGPT_Image_May_5_2026_07_05_01_PM_l5dkjb.png",
        caption: "الفيوم",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777998870/ChatGPT_Image_May_5_2026_07_06_57_PM_svvvhh.png",
        caption: "طبيعة الفيوم",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777998867/ChatGPT_Image_May_5_2026_07_10_41_PM_bubikv.png",
        caption: "مناظر الفيوم",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777998867/ChatGPT_Image_May_5_2026_07_12_58_PM_al9xce.png",
        caption: "الفيوم",
        category: "البحيرات",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777998866/ChatGPT_Image_May_5_2026_07_14_34_PM_u5fsyo.png",
        caption: "بحيرة قارون",
        category: "البحيرات",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777998865/ChatGPT_Image_May_5_2026_07_16_20_PM_ci1xn6.png",
        caption: "الفيوم",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777998864/ChatGPT_Image_May_5_2026_07_18_20_PM_zxvw3o.png",
        caption: "وادي الحيتان",
        category: "الآثار",
      },
    ],
    bahariya: [
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777995685/jara_guide_e0roi2.jpg",
        caption: "دليل كهف الجرة",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777995684/bber_segam_cqnqvb.png",
        caption: "بئر سجام",
        category: "العيون",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777995684/jara_cjgo6s.png",
        caption: "كهف الجرة",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777995684/black_desert_bazelt_srfgoh.png",
        caption: "الصحراء السوداء",
        category: "الصحراء",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777995683/camping_white_desert_fsruoo.png",
        caption: "تخييم الصحراء البيضاء",
        category: "الصحراء",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777995683/palms_do44r8.png",
        caption: "النخيل",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777995682/mashroum_rock_xrg0eo.png",
        caption: "صخرة المشروم",
        category: "الصحراء",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777995682/file_0000000014f071f4a3116f365007c651_jwlgzl.png",
        caption: "الواحات البحرية",
        category: "الصحراء",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777995680/ChatGPT_Image_5_%D9%85%D8%A7%D9%8A%D9%88_2026_06_01_23_%D9%85_qrvoij.png",
        caption: "الواحات البحرية",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777995680/ChatGPT_Image_5_%D9%85%D8%A7%D9%8A%D9%88_2026_06_16_39_%D9%85_mwi8gj.png",
        caption: "الواحات البحرية",
        category: "الطبيعة",
      },
    ],
    "wadi-degla": [
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777997193/degla_hike_ruuhik.png",
        caption: "مسار المشي",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777997193/degla_hike_2_d8hz2g.png",
        caption: "مسار وادي دجلة",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777997192/degla_path_m1zokq.png",
        caption: "طريق الوادي",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777997191/degla_runners_eprcwf.png",
        caption: "الجري في وادي دجلة",
        category: "الرياضة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777997190/degla_c5tdwf.png",
        caption: "وادي دجلة",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1777997184/degla_camps_hsxegz.png",
        caption: "تخييم وادي دجلة",
        category: "الطبيعة",
      },
    ],
    "shagie-farms": [
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778090285/shagie_4_dbhslw.png",
        caption: "مزارع شجيع",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778090303/shagie_3_sdf0aj.png",
        caption: "مزارع شجيع",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778090292/shagie_2_wmnuv4.png",
        caption: "مزارع شجيع",
        category: "الطبيعة",
      },
      {
        url: "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/v1778090280/mzr3a_1_lvhoa8.png",
        caption: "مزارع شجيع",
        category: "الطبيعة",
      },
    ],
  };

  return galleries[destId] ?? [];
}
