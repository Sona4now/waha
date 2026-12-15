// The Fayoum original has grey bars at both sides, so crop them off.
const FAYOUM_LAKE =
  "https://res.cloudinary.com/dbkawwpoj/image/upload/c_crop,x_118,y_24,w_1436,h_800/q_auto/f_auto/v1777998864/ChatGPT_Image_May_5_2026_07_18_20_PM_zxvw3o.png";
const CLOUD = "https://res.cloudinary.com/dbkawwpoj/image/upload/q_auto/f_auto/";

/** One lead photo per destination, used for tiles, cards and the page hero. */
export const PLACE_PHOTOS: Record<string, string> = {
  siwa: `${CLOUD}v1777996883/ChatGPT_Image_May_5_2026_06_48_38_PM_ogxiip.png`,
  safaga: `${CLOUD}v1778001099/safaga_bay_kqzvgr.png`,
  sinai: `${CLOUD}v1778076057/el_3lag_b_el_gbal_ngugix.png`,
  bahariya: `${CLOUD}v1777995682/mashroum_rock_xrg0eo.png`,
  fayoum: FAYOUM_LAKE,
  "wadi-degla": `${CLOUD}v1777997192/degla_path_m1zokq.png`,
  "shagie-farms": `${CLOUD}v1778090285/shagie_4_dbhslw.png`,
};

/** Photo per healing site (ids come from destinationDetails). */
export const SITE_PHOTOS: Record<string, string> = {
  "ain-birizi": `${CLOUD}v1777996882/3en_brizi_tbjby2.png`,
  "bir-wahid": `${CLOUD}v1777996882/ChatGPT_Image_May_5_2026_06_51_44_PM_hwgymr.png`,
  "ain-cleopatra": `${CLOUD}v1777996883/ChatGPT_Image_May_5_2026_06_48_38_PM_ogxiip.png`,
  "salt-lakes": `${CLOUD}v1777996886/siwa_salts_raicad.png`,
  "salt-cave": `${CLOUD}v1777996884/salt_caves_wtgwcn.png`,
  "dakrour": `${CLOUD}v1777996886/dakror_z2e8gi.png`,
  "wadi-asal": `${CLOUD}v1777996944/wadi_3sl_bo7era_kkwvdj.png`,
  "serabit": `${CLOUD}v1777996944/srabet_el_khadem_gor7rh.png`,
  "hammam-musa": `${CLOUD}v1777996944/7mam_mousa_fmmbr5.png`,
  "uyun-musa": `${CLOUD}v1777996952/3yon_mousa_f7se7o.png`,
  "wadi-hitan": FAYOUM_LAKE,
  "uyun-rayan": `${CLOUD}v1777998870/ChatGPT_Image_May_5_2026_07_06_57_PM_svvvhh.png`,
  "magic-lake": `${CLOUD}v1777813831/MAIN_FAYOUM_zainef.png`,
  "tunis-village": `${CLOUD}v1777998867/ChatGPT_Image_May_5_2026_07_12_58_PM_al9xce.png`,
  "white-desert": `${CLOUD}v1777995682/mashroum_rock_xrg0eo.png`,
  "black-desert": `${CLOUD}v1777995684/black_desert_bazelt_srfgoh.png`,
  "crystal-mountain": `${CLOUD}v1777995682/file_0000000014f071f4a3116f365007c651_jwlgzl.png`,
  "gara-cave": `${CLOUD}v1777995684/jara_cjgo6s.png`,
  "bir-sigam": `${CLOUD}v1777995684/bber_segam_cqnqvb.png`,
  "palm-farms": `${CLOUD}v1777995683/palms_do44r8.png`,
  "geography": `${CLOUD}v1778001099/safaga_bay_kqzvgr.png`,
  "sun": `${CLOUD}v1778001096/safaaga_sunset_funcog.png`,
  "sea": `${CLOUD}v1778001097/safagaa_corals_vqqesi.png`,
  "sand": `${CLOUD}v1778076049/al_remal_el_soda_safagaa_ws95cx.png`,
  "sphinx-rock": `${CLOUD}v1777995680/ChatGPT_Image_5_%D9%85%D8%A7%D9%8A%D9%88_2026_06_01_23_%D9%85_qrvoij.png`,
  "wadi-hiz": `${CLOUD}v1777995680/ChatGPT_Image_5_%D9%85%D8%A7%D9%8A%D9%88_2026_06_16_39_%D9%85_mwi8gj.png`,
};

/** Which gallery photo goes with each benefit and each reason, in the order the text is written. */
export const TEXT_PHOTOS: Record<string, { benefits: number[]; reasons: number[] }> = {
  safaga: { benefits: [3, 4, 0, 5], reasons: [] },
  siwa: { benefits: [13, 2, 8, 3], reasons: [11, 18, 16, 9] },
  sinai: { benefits: [13, 4, 12, 8], reasons: [3, 0, 14, 5] },
  fayoum: { benefits: [6, 1, 0, 4], reasons: [4, 6, 0, 3] },
  bahariya: { benefits: [1, 6, 8, 5], reasons: [1, 7, 4, 5] },
  "wadi-degla": { benefits: [2, 5, 3, 1], reasons: [2, 1, 3, 0, 4] },
  "shagie-farms": { benefits: [0, 1, 2, 3], reasons: [3, 2, 1, 0] },
};
