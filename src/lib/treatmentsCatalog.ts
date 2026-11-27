import type { SalonZoneId } from "./types";

export interface TariffItem {
  name: string;
  brand?: "Jeannot Ceuticals" | "Lotus Professional" | "Brillare" | "Chakra" | "Signature";
  skinConcern?: "Dry & Dehydrated" | "Oily & Acne" | "Ageing Skin" | "Sensitive & Sensitised";
  duration?: string;
  price: number | null;
  secondaryDuration?: string;
  secondaryPrice?: number | null;
  note?: string;
  cycleDays: number;
  zoneId: SalonZoneId;
}

export interface WaxingTariffRow {
  area: string;
  premium: number | null;
  brazilian: number | null;
  luxury: number | null;
  luxuryBrazilian: number | null;
}

export const PAULSONS_HERITAGE = {
  company: "Paulsons Beauty & Fashion Private Limited",
  launchYear: "2010",
  summary:
    "In 2010, TONI&GUY — the world's #1 hairdressing brand — was launched in Chennai by the Paulsons Group, which also owns the master franchisee for Essensuals (TONI&GUY's diffusion brand) and homegrown luxury wellness brand Chakra Urban Spa across Chennai, Pondicherry, and Tamil Nadu.",
  cautionList: [
    "Pregnancy",
    "Infections or any skin abnormalities",
    "High blood pressure",
    "Epilepsy and asthma",
    "Alcohol consumption",
  ],
  policies: [
    "As per company policy, no cross-massage services are provided.",
    "All massage therapies are followed by 15 minutes of herbal steam.",
    "Head oil massages include hair wash and blast dry.",
    "Men's waxing services carry a 25% additional tariff.",
    "Government taxes are applicable as per prevailing rates.",
  ],
};

export const REFLEXOLOGY_ITEMS: TariffItem[] = [
  {
    name: "Foot / Shoulder & Back Reflexology",
    brand: "Signature",
    duration: "30 Mins",
    price: 700,
    secondaryDuration: "60 Mins",
    secondaryPrice: 1100,
    note: "Restores equilibrium by stimulating core reflex nerve points",
    cycleDays: 21,
    zoneId: "head-spa",
  },
  {
    name: "Head Oil Massage (Men)",
    brand: "Signature",
    duration: "30 Mins",
    price: 600,
    secondaryDuration: "60 Mins",
    secondaryPrice: 1000,
    note: "Inclusive of Hair Wash & Blast Dry",
    cycleDays: 21,
    zoneId: "head-spa",
  },
  {
    name: "Head Oil Massage (Women)",
    brand: "Signature",
    duration: "30 Mins",
    price: 900,
    secondaryDuration: "60 Mins",
    secondaryPrice: 1300,
    note: "Inclusive of Hair Wash & Blast Dry",
    cycleDays: 21,
    zoneId: "head-spa",
  },
];

export const SCRUBS_AND_MASSAGES: TariffItem[] = [
  {
    name: "Chakra Herbal Scrub & Wrap",
    brand: "Chakra",
    duration: "60 Mins",
    price: 1800,
    note: "Exfoliating herbal granules + heat body wrap for lymphatic drainage (*Select outlets)",
    cycleDays: 30,
    zoneId: "head-spa",
  },
  {
    name: "Swedish Therapy",
    brand: "Chakra",
    duration: "60 Mins",
    price: 2000,
    secondaryDuration: "90 Mins",
    secondaryPrice: 2500,
    note: "Classical European muscle & circulatory therapy + 15 min steam",
    cycleDays: 30,
    zoneId: "head-spa",
  },
  {
    name: "Balinese Therapy",
    brand: "Chakra",
    duration: "60 Mins",
    price: 2000,
    secondaryDuration: "90 Mins",
    secondaryPrice: 2500,
    note: "Deep restorative muscle revitalizing therapy + 15 min steam",
    cycleDays: 30,
    zoneId: "head-spa",
  },
  {
    name: "Deep Tissue Therapy",
    brand: "Chakra",
    duration: "60 Mins",
    price: 2000,
    secondaryDuration: "90 Mins",
    secondaryPrice: 2500,
    note: "Targets chronic muscular tension in connective tissues + 15 min steam",
    cycleDays: 28,
    zoneId: "head-spa",
  },
];

export const SKINCARE_ITEMS: TariffItem[] = [
  // Dry & Dehydrated Skin
  { name: "Clean Up Ritual", brand: "Jeannot Ceuticals", skinConcern: "Dry & Dehydrated", price: 1499, note: "Blend of natural ingredients tailored for dry skin", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Instant Glow", brand: "Jeannot Ceuticals", skinConcern: "Dry & Dehydrated", price: 3499, note: "Treatment to hydrate, calm and brighten skin", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Brilliance White", brand: "Jeannot Ceuticals", skinConcern: "Dry & Dehydrated", price: 3999, note: "Reduces dark spots & restores even luminous tone", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Under Eye Treatment", brand: "Brillare", skinConcern: "Dry & Dehydrated", price: 999, note: "Reduces dark circles & contours fine wrinkles", cycleDays: 21, zoneId: "vip-suite" },
  { name: "Skin Brightening", brand: "Brillare", skinConcern: "Dry & Dehydrated", price: 2699, note: "Formulated with actives to lighten & clear dark spots", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Hydra Vital Clean Up", brand: "Lotus Professional", skinConcern: "Dry & Dehydrated", price: 1199, note: "Cleansing, exfoliating & toning ritual", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Insta Fair", brand: "Lotus Professional", skinConcern: "Dry & Dehydrated", price: 1899, note: "Controls melanin & restores radiant glow", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Bridal Glow Skin Brightening", brand: "Lotus Professional", skinConcern: "Dry & Dehydrated", price: 2499, note: "Deep cell activation for youthful radiance", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Ultra Hydrating", brand: "Lotus Professional", skinConcern: "Dry & Dehydrated", price: 2899, note: "Deep lipid nourishment while retaining natural glow", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Brightening Booster", brand: "Lotus Professional", skinConcern: "Dry & Dehydrated", price: 2899, note: "Infused with barrier-strengthening ceramides", cycleDays: 28, zoneId: "vip-suite" },

  // Oily Skin & Acne
  { name: "Cleanup Ritual (Oily)", brand: "Jeannot Ceuticals", skinConcern: "Oily & Acne", price: 1599, note: "Natural oil-balancing skincare ritual", cycleDays: 21, zoneId: "vip-suite" },
  { name: "Shine Control", brand: "Jeannot Ceuticals", skinConcern: "Oily & Acne", price: 3499, note: "Reduces acne, opens pores, purifies & mattifies skin", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Brilliance White (Oily)", brand: "Jeannot Ceuticals", skinConcern: "Oily & Acne", price: 3599, note: "Targets post-acne spots & uneven skin tone", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Under Eye Treatment (Oily)", brand: "Brillare", skinConcern: "Oily & Acne", price: 999, note: "Reduces dark circles & contours wrinkles", cycleDays: 21, zoneId: "vip-suite" },
  { name: "Skin Brightening (Oily)", brand: "Brillare", skinConcern: "Oily & Acne", price: 2699, note: "Actives to brighten skin tone & reduce blemishes", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Oil Away", brand: "Brillare", skinConcern: "Oily & Acne", price: 2699, note: "Regulates excess sebum & clears acne-causing microbes", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Pura Vital Clean Up", brand: "Lotus Professional", skinConcern: "Oily & Acne", price: 1199, note: "Removes oil deposits & tightens open pores", cycleDays: 21, zoneId: "vip-suite" },
  { name: "Insta Fair (Oily)", brand: "Lotus Professional", skinConcern: "Oily & Acne", price: 1899, note: "Controls melanin & gives matte radiant glow", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Bridal Glow Skin Brightening (Oily)", brand: "Lotus Professional", skinConcern: "Oily & Acne", price: 2499, note: "Deep cell activation for clear luminous skin", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Super Detox", brand: "Lotus Professional", skinConcern: "Oily & Acne", price: 2899, note: "Reduces dark spots, calms & detoxifies skin", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Brightening Booster (Oily)", brand: "Lotus Professional", skinConcern: "Oily & Acne", price: 2899, note: "Barrier-strengthening ceramide repair", cycleDays: 28, zoneId: "vip-suite" },

  // Ageing Skin
  { name: "Clean Up Ritual (Ageing)", brand: "Jeannot Ceuticals", skinConcern: "Ageing Skin", price: 1599, note: "Collagen-supportive botanical cleanse", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Brilliance White (Ageing)", brand: "Jeannot Ceuticals", skinConcern: "Ageing Skin", price: 2099, note: "Reduces pigmentation & brightens mature skin", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Instant Glow (Ageing)", brand: "Jeannot Ceuticals", skinConcern: "Ageing Skin", price: 3299, note: "Hydrates, calms & firms tired skin", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Infinite Youth", brand: "Jeannot Ceuticals", skinConcern: "Ageing Skin", price: 4999, note: "Flagship triple-active repair & rejuvenation facial", cycleDays: 30, zoneId: "vip-suite" },
  { name: "Under Eye Treatment (Ageing)", brand: "Brillare", skinConcern: "Ageing Skin", price: 999, note: "Contours under-eye lines & dark circles", cycleDays: 21, zoneId: "vip-suite" },
  { name: "Skin Brightening (Ageing)", brand: "Brillare", skinConcern: "Ageing Skin", price: 2699, note: "Reduces age spots & brightens tone", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Age Revival", brand: "Brillare", skinConcern: "Ageing Skin", price: 2999, note: "Reduces wrinkles, fine lines & restores rich hydration", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Hydra Vital Clean Up (Ageing)", brand: "Lotus Professional", skinConcern: "Ageing Skin", price: 1199, note: "Gentle cleansing, exfoliating & toning", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Insta Fair (Ageing)", brand: "Lotus Professional", skinConcern: "Ageing Skin", price: 1899, note: "Controls hyperpigmentation & restores radiance", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Bridal Glow Skin Brightening (Ageing)", brand: "Lotus Professional", skinConcern: "Ageing Skin", price: 2499, note: "Deep cellular activation for youthful lift", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Youth Recovery", brand: "Lotus Professional", skinConcern: "Ageing Skin", price: 2899, note: "Potent organic actives promoting cell renewal", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Brightening Booster (Ageing)", brand: "Lotus Professional", skinConcern: "Ageing Skin", price: 2899, note: "Ceramide barrier-strengthening treatment", cycleDays: 28, zoneId: "vip-suite" },

  // Sensitive & Sensitised Skin
  { name: "Clean Up Ritual (Sensitive)", brand: "Jeannot Ceuticals", skinConcern: "Sensitive & Sensitised", price: 1799, note: "Calming blend tailored for hypersensitive skin", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Hydra Boost", brand: "Jeannot Ceuticals", skinConcern: "Sensitive & Sensitised", price: 3599, note: "Intensive soothing hydration & barrier calm", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Under Eye Treatment (Sensitive)", brand: "Brillare", skinConcern: "Sensitive & Sensitised", price: 999, note: "Gentle dark circle & fine-line care", cycleDays: 21, zoneId: "vip-suite" },
  { name: "Skin Brightening (Sensitive)", brand: "Brillare", skinConcern: "Sensitive & Sensitised", price: 2699, note: "Gentle actives for even radiant skin tone", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Pura Radiance Clean Up", brand: "Lotus Professional", skinConcern: "Sensitive & Sensitised", price: 1199, note: "Gentle removal of dead skin while calming redness", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Bridal Glow Skin Brightening (Sensitive)", brand: "Lotus Professional", skinConcern: "Sensitive & Sensitised", price: 2499, note: "Soothing radiance activation", cycleDays: 28, zoneId: "vip-suite" },
  { name: "Gentle Resurfacing", brand: "Lotus Professional", skinConcern: "Sensitive & Sensitised", price: 2899, note: "Nourishing rejuvenation without irritation", cycleDays: 28, zoneId: "vip-suite" },
];

export const MANICURE_PEDICURE_ITEMS: TariffItem[] = [
  { name: "Deluxe Manicure", price: 600, note: "Cut & File, Cuticle Cleaning, Scrub and Massage", cycleDays: 21, zoneId: "styling" },
  { name: "Classic Manicure", price: 900, note: "Cut & File, Cuticle Cleaning, Salt Soak Scrub, Massage & Pack", cycleDays: 21, zoneId: "styling" },
  { name: "Luxury Manicure (Ice Cream)", price: 1500, note: "Cut & File, Cuticle Cleaning, DeTan, Scrub, Massage & Pack (Updated tariff)", cycleDays: 21, zoneId: "styling" },
  { name: "Candle Manicure", price: 2000, note: "Cut & File, Cuticle Cleaning, Scrub, Candle Wax Massage & Pack", cycleDays: 21, zoneId: "styling" },
  { name: "Manicure Cut & File", price: 170, note: "Precision shaping & buff", cycleDays: 14, zoneId: "styling" },
  { name: "Manicure Nail Paint", price: 200, note: "High-gloss polish finish", cycleDays: 14, zoneId: "styling" },
  { name: "Deluxe Pedicure", price: 1100, note: "Cut & File, Cuticle Cleaning, Scrub and Massage (Updated tariff)", cycleDays: 28, zoneId: "styling" },
  { name: "Classic Pedicure", price: 1400, note: "Cut & File, Cuticle Cleaning, Scrub, Massage & Pack", cycleDays: 28, zoneId: "styling" },
  { name: "Luxury Pedicure", price: 1700, note: "Cut & File, Cuticle Cleaning, DeTan, Scrub, Massage & Pack", cycleDays: 28, zoneId: "styling" },
  { name: "Candle Pedicure", price: 2000, note: "Cut & File, Cuticle Cleaning, Scrub, Candle Wax Massage & Pack", cycleDays: 28, zoneId: "styling" },
  { name: "Pedicure Cut & File", price: 170, note: "Precision shaping & buff", cycleDays: 21, zoneId: "styling" },
  { name: "Pedicure Nail Paint", price: 200, note: "High-gloss polish finish", cycleDays: 21, zoneId: "styling" },
];

export const NAIL_EXTENSION_ITEMS: TariffItem[] = [
  { name: "Jewellery (Per Piece)", price: 30, cycleDays: 21, zoneId: "styling" },
  { name: "Nail Art (Per Finger)", price: 150, cycleDays: 21, zoneId: "styling" },
  { name: "5D or Cat Eye (Per Finger)", price: 150, cycleDays: 21, zoneId: "styling" },
  { name: "Holographic Gel Polish (Per Finger)", price: 150, cycleDays: 21, zoneId: "styling" },
  { name: "Chrome (Per Finger)", price: 170, cycleDays: 21, zoneId: "styling" },
  { name: "Gel Polish (Per Finger)", price: 100, cycleDays: 21, zoneId: "styling" },
  { name: "Gel Polish (Removal)", price: 500, cycleDays: 30, zoneId: "styling" },
  { name: "Gel Polish (French)", price: 1200, cycleDays: 21, zoneId: "styling" },
  { name: "Soft Gel Extension (Gel polish included)", price: 1700, cycleDays: 21, zoneId: "styling" },
  { name: "Soft Gel Extension (Overlay included)", price: 2300, cycleDays: 21, zoneId: "styling" },
  { name: "French Tip Extension", price: 2800, cycleDays: 21, zoneId: "styling" },
  { name: "Acrylic Extension (Gel polish included)", price: 2800, cycleDays: 21, zoneId: "styling" },
  { name: "Gel Extension (Gel polish included)", price: 2800, cycleDays: 21, zoneId: "styling" },
  { name: "Extension Removal", price: 700, cycleDays: 30, zoneId: "styling" },
  { name: "Overlay", price: 1700, cycleDays: 21, zoneId: "styling" },
  { name: "Refill (Gel polish included)", price: 2000, cycleDays: 21, zoneId: "styling" },
];

export const DETAN_AND_THREADING_ITEMS: {
  detan: TariffItem[];
  threading: TariffItem[];
} = {
  detan: [
    { name: "De-Tan · Neck / Nape", price: 170, cycleDays: 28, zoneId: "vip-suite" },
    { name: "De-Tan · Underarms", price: 300, cycleDays: 28, zoneId: "vip-suite" },
    { name: "De-Tan · Feet", price: 400, cycleDays: 28, zoneId: "vip-suite" },
    { name: "De-Tan · Half Arms", price: 400, cycleDays: 28, zoneId: "vip-suite" },
    { name: "De-Tan · Half Legs", price: 600, cycleDays: 28, zoneId: "vip-suite" },
    { name: "De-Tan · Upper Back", price: 600, cycleDays: 28, zoneId: "vip-suite" },
    { name: "De-Tan · Lower Back", price: 600, cycleDays: 28, zoneId: "vip-suite" },
    { name: "De-Tan · Midriff", price: 600, cycleDays: 28, zoneId: "vip-suite" },
    { name: "De-Tan · Face & Neck", price: 700, cycleDays: 21, zoneId: "vip-suite" },
    { name: "De-Tan · Full Arms", price: 700, cycleDays: 28, zoneId: "vip-suite" },
    { name: "De-Tan · Full Legs", price: 1000, cycleDays: 28, zoneId: "vip-suite" },
    { name: "De-Tan · Full Back", price: 1000, cycleDays: 28, zoneId: "vip-suite" },
  ],
  threading: [
    { name: "Threading · Eyebrows", price: 90, cycleDays: 14, zoneId: "vip-suite" },
    { name: "Threading · Upper Lip", price: 90, cycleDays: 14, zoneId: "vip-suite" },
    { name: "Threading · Lower Lip", price: 90, cycleDays: 14, zoneId: "vip-suite" },
    { name: "Threading · Chin", price: 90, cycleDays: 14, zoneId: "vip-suite" },
    { name: "Threading · Forehead", price: 90, cycleDays: 14, zoneId: "vip-suite" },
    { name: "Threading · Sides", price: 110, cycleDays: 21, zoneId: "vip-suite" },
    { name: "Threading · Neck", price: null, note: "Consult desk for custom pricing", cycleDays: 21, zoneId: "vip-suite" },
    { name: "Threading · Full Face", price: 400, cycleDays: 21, zoneId: "vip-suite" },
  ],
};

export const WAXING_TARIFF_ROWS: WaxingTariffRow[] = [
  { area: "Upper Lip", premium: null, brazilian: 100, luxury: null, luxuryBrazilian: 200 },
  { area: "Chin", premium: null, brazilian: 100, luxury: null, luxuryBrazilian: 200 },
  { area: "Sides", premium: null, brazilian: 200, luxury: null, luxuryBrazilian: 400 },
  { area: "Neck", premium: null, brazilian: 200, luxury: null, luxuryBrazilian: 400 },
  { area: "Ears", premium: null, brazilian: 200, luxury: null, luxuryBrazilian: 400 },
  { area: "Nape", premium: null, brazilian: 100, luxury: null, luxuryBrazilian: 200 },
  { area: "Nose", premium: null, brazilian: 100, luxury: null, luxuryBrazilian: 400 },
  { area: "Underarms", premium: null, brazilian: 300, luxury: null, luxuryBrazilian: 500 },
  { area: "Full Face (*Selective Outlets)", premium: null, brazilian: 500, luxury: null, luxuryBrazilian: 700 },
  { area: "Half Arms", premium: 400, brazilian: null, luxury: 600, luxuryBrazilian: null },
  { area: "Full Arms", premium: 800, brazilian: null, luxury: 1000, luxuryBrazilian: null },
  { area: "Half Legs", premium: 600, brazilian: null, luxury: 900, luxuryBrazilian: null },
  { area: "Full Legs", premium: 1000, brazilian: null, luxury: 1300, luxuryBrazilian: null },
  { area: "Full Front / Back", premium: 700, brazilian: null, luxury: 1100, luxuryBrazilian: null },
  { area: "Upper / Lower Back", premium: 500, brazilian: null, luxury: 800, luxuryBrazilian: null },
  { area: "Midriff", premium: 600, brazilian: null, luxury: 1000, luxuryBrazilian: null },
  { area: "Bikini Line", premium: null, brazilian: 800, luxury: null, luxuryBrazilian: 1100 },
  { area: "Bikini Wax", premium: null, brazilian: 2300, luxury: null, luxuryBrazilian: 2600 },
  { area: "Butt", premium: 700, brazilian: null, luxury: 1300, luxuryBrazilian: null },
  { area: "Butt Crack", premium: null, brazilian: 600, luxury: null, luxuryBrazilian: 1100 },
  { area: "Full Body (Without Bikini)", premium: 2800, brazilian: null, luxury: 4600, luxuryBrazilian: null },
  { area: "Full Body (With Bikini)", premium: 4000, brazilian: null, luxury: 5700, luxuryBrazilian: 6100 },
];
