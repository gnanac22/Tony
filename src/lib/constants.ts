import type { BillingLineItem, LightingMoodId, MaterialPaletteId } from "./types";

export const GOOGLE_PLACE_ID = "ChIJ4wCx6LnlOzoRId36iiV66ck";

export const GOOGLE_REVIEW_URL =
  "https://search.google.com/local/writereview?placeid=ChIJ4wCx6LnlOzoRId36iiV66ck&source=g.page.m.ia._&utm_source=gbp&laa=nmx-review-solicitation-ia2";

export const GOOGLE_MAPS_PLACE_URL =
  "https://www.google.com/maps/place/?q=place_id:ChIJ4wCx6LnlOzoRId36iiV66ck";

export const SERVICE_CATALOG: Array<BillingLineItem & { description: string }> = [
  {
    serviceName: "Creative Director Restyle & Blowdry",
    category: "Cut & Styling",
    zoneId: "styling",
    amount: 3200,
    cycleDays: 35,
    description: "Precision London Academy haircut, gloss finish & signature blowdry",
  },
  {
    serviceName: "Editorial Balayage & Smartbond Gloss",
    category: "Color & Balayage",
    zoneId: "color-lab",
    amount: 11800,
    cycleDays: 30,
    description: "Hand-painted dimensional color + 30-day toning & bond maintenance check-in",
  },
  {
    serviceName: "Global Color & Root Seamless Touch-Up",
    category: "Color & Balayage",
    zoneId: "color-lab",
    amount: 5800,
    cycleDays: 28,
    description: "Ammonia-free root melt & shine glaze on a strict 4-week regrowth cycle",
  },
  {
    serviceName: "Brazilian Keratin Silk Ritual",
    category: "Keratin & Smoothing",
    zoneId: "styling",
    amount: 9500,
    cycleDays: 30,
    description: "30-day sulfate-free aftercare & hydration check-in (90-day renewal)",
  },
  {
    serviceName: "Japanese Misty Head Spa & Scalp Detox",
    category: "Head Spa & Scalp",
    zoneId: "head-spa",
    amount: 4600,
    cycleDays: 25,
    description: "Micro-mist waterfall halo therapy, scalp trichology scan & lymphatic massage",
  },
  {
    serviceName: "Hair Botox Intensive Reconstruction",
    category: "Keratin & Smoothing",
    zoneId: "head-spa",
    amount: 7200,
    cycleDays: 30,
    description: "Deep lipid & collagen fiber repair with monthly moisture booster follow-up",
  },
  {
    serviceName: "VIP Couture Bridal & Editorial Suite",
    category: "Bridal & Couture",
    zoneId: "vip-suite",
    amount: 18500,
    cycleDays: 30,
    description: "Private sanctuary lookbook consultation, trial & post-event recovery ritual",
  },
  {
    serviceName: "Men's Precision Fade & Beard Sculpt",
    category: "Grooming",
    zoneId: "styling",
    amount: 1900,
    cycleDays: 21,
    description: "Tailored scissor-over-comb architecture, charcoal facial steam & beard line-up",
  },
  {
    serviceName: "Label.M Professional Homecare Kit",
    category: "Retail Care",
    zoneId: "reception",
    amount: 3900,
    cycleDays: 30,
    description: "Color-lock shampoo, thermal shield & shine elixir monthly refill cadence",
  },
  {
    serviceName: "Jeannot Ceuticals Instant Glow Facial",
    category: "Skin Care & Facials",
    zoneId: "vip-suite",
    amount: 3499,
    cycleDays: 28,
    description: "Barcelona clinical hydration & brightening treatment (Dry/Ageing protocols)",
  },
  {
    serviceName: "Jeannot Ceuticals Infinite Youth Facial",
    category: "Skin Care & Facials",
    zoneId: "vip-suite",
    amount: 4999,
    cycleDays: 30,
    description: "Triple-active collagen repair & premature ageing rejuvenation facial",
  },
  {
    serviceName: "Lotus Bridal Glow Skin Brightening",
    category: "Skin Care & Facials",
    zoneId: "vip-suite",
    amount: 2499,
    cycleDays: 28,
    description: "Deep cellular activation brightening ritual for radiant skin",
  },
  {
    serviceName: "Brillare Age Revival / Skin Brightening",
    category: "Skin Care & Facials",
    zoneId: "vip-suite",
    amount: 2999,
    cycleDays: 28,
    description: "Certified natural actives reducing fine lines & dark spots",
  },
  {
    serviceName: "Balinese / Swedish Body Therapy (90 Mins)",
    category: "Reflexology & Body Spa",
    zoneId: "head-spa",
    amount: 2500,
    cycleDays: 30,
    description: "Chakra Urban Spa signature 90-min therapy followed by 15-min herbal steam",
  },
  {
    serviceName: "Chakra Herbal Scrub & Wrap (60 Mins)",
    category: "Reflexology & Body Spa",
    zoneId: "head-spa",
    amount: 1800,
    cycleDays: 30,
    description: "Exfoliating herbal granules + heat body wrap for lymphatic renewal",
  },
  {
    serviceName: "Luxury Manicure (Ice Cream) & Pedicure",
    category: "Manicure, Pedicure & Nails",
    zoneId: "styling",
    amount: 3200,
    cycleDays: 21,
    description: "Ice Cream Luxury Manicure (₹1,500) + Luxury Pedicure (₹1,700) DeTan ritual",
  },
  {
    serviceName: "Acrylic / Gel Nail Extension & Polish",
    category: "Manicure, Pedicure & Nails",
    zoneId: "styling",
    amount: 2800,
    cycleDays: 21,
    description: "Sculpted extensions with gel polish included; 21-day refill cadence (₹2,000)",
  },
  {
    serviceName: "Luxury Full Body Waxing (With Bikini)",
    category: "Waxing, De-Tan & Threading",
    zoneId: "vip-suite",
    amount: 5700,
    cycleDays: 28,
    description: "Luxury full-body wax package on a 4-week smoothness cycle",
  },
];

export const LIGHTING_MOODS: Record<
  LightingMoodId,
  {
    label: string;
    subtitle: string;
    kelvin: string;
    ambientColor: string;
    ambientIntensity: number;
    keyColor: string;
    keyIntensity: number;
    accentColor: string;
    accentIntensity: number;
    bgHex: string;
    fogHex: string;
    exposure: number;
  }
> = {
  "golden-hour": {
    label: "Golden Hour Atelier",
    subtitle: "Warm 3200K architectural sunset glow & brass bounce",
    kelvin: "3200K",
    ambientColor: "#ffe8c8",
    ambientIntensity: 0.65,
    keyColor: "#ffd194",
    keyIntensity: 2.3,
    accentColor: "#ff9e4a",
    accentIntensity: 1.7,
    bgHex: "#0b0907",
    fogHex: "#0e0b08",
    exposure: 1.08,
  },
  "midnight-editorial": {
    label: "Midnight Editorial",
    subtitle: "Dramatic obsidian contrast with sculptural halo spotlights",
    kelvin: "2700K",
    ambientColor: "#c8d0e8",
    ambientIntensity: 0.35,
    keyColor: "#f5c878",
    keyIntensity: 1.5,
    accentColor: "#ffb85c",
    accentIntensity: 2.4,
    bgHex: "#050507",
    fogHex: "#070709",
    exposure: 1.0,
  },
  "daylight-cri98": {
    label: "Daylight CRI-98 Lab",
    subtitle: "True-color 5500K daylight calibration for balayage precision",
    kelvin: "5500K",
    ambientColor: "#f7f9ff",
    ambientIntensity: 0.92,
    keyColor: "#ffffff",
    keyIntensity: 2.5,
    accentColor: "#ffe8c2",
    accentIntensity: 1.1,
    bgHex: "#141312",
    fogHex: "#161514",
    exposure: 1.12,
  },
};

export const MATERIAL_PALETTES: Record<
  MaterialPaletteId,
  {
    label: string;
    subtitle: string;
    marbleBase: string;
    marbleVein: string;
    woodBase: string;
    woodGrain: string;
    wallTint: string;
    metalColor: string;
    leatherColor: string;
    floorMode: "terrazzo-dark" | "oak-chevron" | "carrara-stone";
  }
> = {
  "nero-brass": {
    label: "Nero Marquina & Brass",
    subtitle: "Black veined stone, smoked walnut slats & champagne gold",
    marbleBase: "#141312",
    marbleVein: "#d7b97d",
    woodBase: "#3c281c",
    woodGrain: "#24160e",
    wallTint: "#1a1715",
    metalColor: "#d6b06b",
    leatherColor: "#231d19",
    floorMode: "terrazzo-dark",
  },
  "travertine-oak": {
    label: "Travertine & Smoked Oak",
    subtitle: "Warm limestone monoliths, chevron oak & bronze accents",
    marbleBase: "#c7b8a3",
    marbleVein: "#8c7b65",
    woodBase: "#5a3d28",
    woodGrain: "#3b2617",
    wallTint: "#2d2620",
    metalColor: "#c89d64",
    leatherColor: "#463123",
    floorMode: "oak-chevron",
  },
  "carrara-obsidian": {
    label: "Carrara & Matte Obsidian",
    subtitle: "London gallery white marble, charred ash & titanium",
    marbleBase: "#e8e4dc",
    marbleVein: "#7d7a74",
    woodBase: "#1e1e20",
    woodGrain: "#101012",
    wallTint: "#212124",
    metalColor: "#cbb287",
    leatherColor: "#171719",
    floorMode: "carrara-stone",
  },
};
