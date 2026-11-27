"use client";

import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  Compass,
  ExternalLink,
  History,
  Layers,
  Lightbulb,
  QrCode,
  Sparkles,
  Star,
  View,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  GOOGLE_MAPS_PLACE_URL,
  GOOGLE_REVIEW_URL,
  SERVICE_CATALOG,
} from "@/lib/constants";
import { formatCurrency } from "@/lib/followUpEngine";
import { PAULSONS_HERITAGE } from "@/lib/treatmentsCatalog";
import { SALON_ZONES } from "@/lib/zonesBlueprint";

const HeroAmbientCanvas = dynamic(
  () => import("./HeroAmbientCanvas").then((m) => m.HeroAmbientCanvas),
  { ssr: false }
);

interface HomeExperienceShowcaseProps {
  branchName: string;
  googlePlaceId: string;
  currencySymbol: string;
  totalBilled: number;
  invoiceCount: number;
  clientCount: number;
  dueCount: number;
  reviewedCount: number;
}

function AnimatedCounter({
  target,
  prefix = "",
  suffix = "",
  formatIndian = false,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  formatIndian?: boolean;
}) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const duration = 950;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const formatted = formatIndian
    ? value.toLocaleString("en-IN")
    : String(value);

  return (
    <span>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

const PILLARS = [
  {
    index: "01",
    href: "/experience",
    cta: "Enter /experience",
    title: "Interactive 3D Salon Interior",
    desc: "Step through all 6 bespoke architectural zones in real-time 3D. Compare 3200K Golden Hour, 2700K Midnight Editorial, and 5500K CRI-98 Lab lighting, swap marble & timber finishes, or launch the Auto 3D Tour.",
    icon: View,
  },
  {
    index: "02",
    href: "/treatments",
    cta: "Open /treatments",
    title: "Official Treatments & Tariffs Menu",
    desc: "Complete Paulsons / TONI&GUY service guide: Reflexology, Chakra Scrubs & Massages (+15m steam), Jeannot Ceuticals, Lotus & Brillare facials, Ice Cream Manicure, Nail Extensions, De-Tan & Waxing Matrix.",
    icon: Sparkles,
  },
  {
    index: "03",
    href: "/blueprint",
    cta: "Open /blueprint",
    title: "First-to-Last Build Masterplan",
    desc: "Every civil, acoustic, and lighting detail from start to finish: spatial dimensions, hero visual attractions, Kelvin/CRI ratings, material specifications, construction checklists, and downloadable spec sheets.",
    icon: Layers,
  },
  {
    index: "04",
    href: "/follow-ups",
    cta: "Open /follow-ups",
    title: "Monthly Billing Follow-Up Engine",
    desc: "Transforms every past billing invoice into timely monthly care touchpoints. Track monthly cohorts, run batch WhatsApp follow-up campaigns, and import or export salon POS billing CSV files.",
    icon: BellRing,
  },
  {
    index: "05",
    href: "/reviews",
    cta: "Open /reviews",
    title: "Google Review 3D QR Studio",
    desc: "Generates live scannable QR codes and downloadable luxury reception tent cards linked directly to your Google Place review page, alongside a live client review conversion queue.",
    icon: QrCode,
  },
] as const;

const FLASHBACK_CHAPTERS = [
  {
    year: "2010",
    tag: "Heritage Origin · Chennai",
    title: "Paulsons Group Launches TONI&GUY in South India",
    narrative:
      "Founded by Paulsons Beauty & Fashion Private Limited, TONI&GUY arrived in Chennai in 2010—bringing London Fashion Week hairdressing mastery, international academy precision, and bespoke client hospitality.",
    highlight: "World's #1 Hairdressing Brand · Master Franchisee",
    href: "/treatments",
    linkLabel: "Explore Brand Heritage & Menu",
  },
  {
    year: "2016",
    tag: "Diffusion & Wellness Expansion",
    title: "Essensuals & Chakra Urban Spa Sanctuary",
    narrative:
      "Expanding beyond precision cuts and editorial color, Paulsons introduced Essensuals and homegrown luxury spa Chakra Urban Spa—blending Foot Reflexology, Chakra Herbal Scrubs, Balinese & Swedish Therapies with 15-minute steam recovery.",
    highlight: "Reflexology · Herbal Scrubs · 90-Min Spa Therapies",
    href: "/experience?zone=head-spa",
    linkLabel: "Step Inside Spa Zone in 3D",
  },
  {
    year: "2022",
    tag: "Clinical Skin & Couture Nails",
    title: "Jeannot Ceuticals, Lotus Professional & Brillare Atelier",
    narrative:
      "Dedicated skin suites engineered around Dry, Oily, Ageing, and Sensitive skin protocols—paired with Ice Cream Luxury Manicures, 5D/Chrome Nail Extensions, De-Tan zoning, and 4-tier Luxury Brazilian Waxing.",
    highlight: "Barcelona Clinical Actives · Ice Cream Manicure · Acrylics",
    href: "/treatments",
    linkLabel: "Browse Full Tariffs & Facials",
  },
  {
    year: "2026",
    tag: "Digital Flagship & Retention OS",
    title: "Full 3D Interior Experience & Monthly Billing Follow-Ups",
    narrative:
      "Every physical touchpoint—from the 12m kinetic brass chandelier to the NFC Google Review pedestal—now connects seamlessly to automated monthly client follow-ups driven directly by previous billings.",
    highlight: "Real-Time 3D Walkthrough · Monthly Billing Automation",
    href: "/follow-ups",
    linkLabel: "Open Monthly Retention OS",
  },
] as const;

const MARQUEE_TOP = [
  "PAULSONS BEAUTY & FASHION PRIVATE LIMITED",
  "TONI&GUY FLAGSHIP ATELIER · EST. 2010",
  "2,600 SQ.FT 3D ARCHITECTURAL SANCTUARY",
  "CHAKRA URBAN SPA · REFLEXOLOGY & STEAM",
  "JEANNOT CEUTICALS · LOTUS · BRILLARE",
];

const MARQUEE_BOTTOM = [
  "12M KINETIC BRASS CHANDELIER",
  "CRI-98 HALO STYLING MIRRORS",
  "ICE CREAM LUXURY MANICURE & NAIL EXTENSIONS",
  "MONTHLY BILLING FOLLOW-UP ENGINE",
  "VERIFIED GOOGLE REVIEW 3D QR PEDESTAL",
];

export function HomeExperienceShowcase({
  branchName,
  googlePlaceId,
  currencySymbol,
  totalBilled,
  invoiceCount,
  clientCount,
  dueCount,
  reviewedCount,
}: HomeExperienceShowcaseProps) {
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const [autoRotateZone, setAutoRotateZone] = useState(true);
  const [flashIdx, setFlashIdx] = useState(0);
  const [autoFlash, setAutoFlash] = useState(true);

  useEffect(() => {
    if (!autoRotateZone) return;
    const id = setInterval(() => {
      setFeaturedIdx((i) => (i + 1) % SALON_ZONES.length);
    }, 5000);
    return () => clearInterval(id);
  }, [autoRotateZone]);

  useEffect(() => {
    if (!autoFlash) return;
    const id = setInterval(() => {
      setFlashIdx((i) => (i + 1) % FLASHBACK_CHAPTERS.length);
    }, 5800);
    return () => clearInterval(id);
  }, [autoFlash]);

  const activeZone = SALON_ZONES[featuredIdx] ?? SALON_ZONES[0];
  const activeFlash = FLASHBACK_CHAPTERS[flashIdx] ?? FLASHBACK_CHAPTERS[0];

  return (
    <main className="relative overflow-hidden text-[#1a1510]">
      {/* Luminous Silk Ivory & Champagne Architectural Backdrop */}
      <div className="pointer-events-none fixed inset-0 -z-10 atelier-light-grid-bg" />

      {/* HERO STAGE WITH LIVE LIGHT-MODE 3D KINETIC BRASS SCULPTURE */}
      <section className="relative border-b border-[#c59642]/20 bg-gradient-to-b from-[#fffdf8]/95 via-[#fbf6ec]/90 to-[#f5ede0]/95">
        <div className="pointer-events-none absolute inset-0 opacity-90">
          <HeroAmbientCanvas lightTheme />
        </div>
        {/* Subtle Pearl Radial Wash ensuring razor-sharp ink contrast */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#fbf8f2]/95 via-[#fbf8f2]/72 to-[#fbf8f2]/30" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.18fr_0.82fr] lg:py-20">
          {/* Left Hero Editorial Copy with Kinetic Traverse Animations */}
          <div className="space-y-6">
            <div className="motigraphic-traverse flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#b8862f]/35 bg-white/85 px-3.5 py-1 text-[11px] font-semibold tracking-[0.22em] text-[#8d5f14] uppercase shadow-sm backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-[#c59138]" />
                Paulsons Beauty &amp; Fashion · Est. 2010
              </span>
              <span className="rounded-full border border-[#b8862f]/20 bg-[#f6ebd7] px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#7a5415] uppercase">
                London Heritage Flagship
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#1a1510] sm:text-6xl sm:leading-[1.05]">
                <span className="motigraphic-traverse block">
                  {branchName}
                </span>
                <span className="motigraphic-traverse motigraphic-delay-1 mt-1 block bg-gradient-to-r from-[#8f5f14] via-[#c79136] to-[#7c5110] bg-clip-text italic text-transparent">
                  3D Sanctuary, Official Tariffs &amp; Monthly Retention
                </span>
              </h1>
              <div className="motigraphic-rule h-[2px] w-56 bg-gradient-to-r from-[#b8862f] via-[#e2bc75] to-transparent" />
            </div>

            <p className="motigraphic-rise motigraphic-delay-2 max-w-2xl text-sm leading-relaxed text-[#4f4337] sm:text-base">
              Welcome to the complete flagship overview—crafted in luminous ivory &amp; champagne
              gold so guests, stylists, and studio owners understand everything from first to last.
              Explore the <strong className="text-[#1a1510]">interactive 3D salon interior</strong>,
              browse the full{" "}
              <strong className="text-[#1a1510]">Paulsons Treatments &amp; Tariffs guide</strong>,
              inspect the <strong className="text-[#1a1510]">architectural build blueprint</strong>,
              and run{" "}
              <strong className="text-[#1a1510]">
                monthly follow-ups from previous client billings
              </strong>
              .
            </p>

            <div className="motigraphic-rise motigraphic-delay-3 flex flex-wrap gap-3 pt-1">
              <Link
                href="/experience"
                className="luxury-card-sheen inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#b8862f] via-[#cfa049] to-[#a97622] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/20 transition hover:brightness-105"
              >
                <View className="h-4 w-4" />
                Enter 3D Interior Walkthrough
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/treatments"
                className="inline-flex items-center gap-2 rounded-xl border border-[#b8862f]/40 bg-white/90 px-5 py-3.5 text-sm font-semibold text-[#5a3c0c] shadow-sm backdrop-blur-md transition hover:border-[#b8862f] hover:bg-white"
              >
                <Sparkles className="h-4 w-4 text-[#b8862f]" />
                Treatments &amp; Tariffs Menu
              </Link>
              <Link
                href="/follow-ups"
                className="inline-flex items-center gap-2 rounded-xl border border-[#1a1510]/15 bg-[#1a1510] px-5 py-3.5 text-sm font-semibold text-[#fbf8f2] shadow-md transition hover:bg-[#2d241b]"
              >
                <BellRing className="h-4 w-4 text-[#e7be75]" />
                Monthly Follow-Ups ({dueCount} due)
              </Link>
            </div>
          </div>

          {/* Right Animated Flashback Spatial Preview Card */}
          <div
            key={activeZone.id}
            className="motigraphic-flashback luxury-card-sheen relative rounded-3xl border border-[#c59642]/35 bg-white/85 p-6 backdrop-blur-xl"
          >
            {/* Architectural Corner Registration Marks */}
            <span className="pointer-events-none absolute top-3 left-3 h-3 w-3 border-t-2 border-l-2 border-[#b8862f]/60" />
            <span className="pointer-events-none absolute top-3 right-3 h-3 w-3 border-t-2 border-r-2 border-[#b8862f]/60" />
            <span className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b-2 border-l-2 border-[#b8862f]/60" />
            <span className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b-2 border-r-2 border-[#b8862f]/60" />

            <div className="flex items-center justify-between border-b border-[#c59642]/20 pb-3">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.22em] text-[#9b6b1e] uppercase">
                  Live Spatial Flashcard
                </p>
                <p className="font-serif text-xl font-semibold text-[#1a1510]">
                  0{activeZone.order}. {activeZone.title}
                </p>
              </div>
              <span className="rounded-full border border-[#b8862f]/30 bg-[#f6ebd7] px-2.5 py-1 text-[10px] font-semibold text-[#7b5314]">
                {activeZone.areaSqFt.split(" ")[0]} sq.ft
              </span>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <p className="leading-relaxed text-[#4f4337]">
                {activeZone.heroAttraction}
              </p>

              <div className="rounded-2xl border border-[#c59642]/20 bg-[#faf5eb] p-3.5">
                <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#8a5d16]">
                  <Lightbulb className="h-3.5 w-3.5 text-[#c59138]" />
                  Architectural Lighting Spec
                </p>
                <p className="text-[11px] text-[#5c4e3e]">{activeZone.lightingSpec}</p>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <span className="text-[10px] font-semibold tracking-wider text-[#7a6b5a] uppercase">
                    Avg Visit / Cycle
                  </span>
                  <p className="text-sm font-bold text-[#8a5d16]">
                    {formatCurrency(activeZone.avgTicketInr, currencySymbol)} ·{" "}
                    {activeZone.defaultCycleDays}d follow-up
                  </p>
                </div>
                <Link
                  href={`/experience?zone=${activeZone.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1a1510] px-4 py-2 text-xs font-semibold text-[#fbf8f2] transition hover:bg-[#9b6b1e]"
                >
                  Inspect in 3D
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-1.5 border-t border-[#c59642]/15 pt-3">
              <div className="flex gap-1.5">
                {SALON_ZONES.map((z, idx) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => {
                      setAutoRotateZone(false);
                      setFeaturedIdx(idx);
                    }}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === featuredIdx
                        ? "w-7 bg-[#b8862f]"
                        : "w-2 bg-[#c59642]/30 hover:bg-[#b8862f]/70"
                    }`}
                    aria-label={`Preview ${z.title}`}
                  />
                ))}
              </div>
              <span className="text-[10px] font-medium tracking-wider text-[#7a6b5a] uppercase">
                {autoRotateZone ? "Auto Cycling" : "Selected"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* DUAL COUNTER-TRAVERSING EDITORIAL MARQUEE RIBBONS */}
      <div className="border-b border-[#c59642]/20 bg-[#1a1510] py-2.5 text-[#f7e7c7]">
        <div className="overflow-hidden">
          <div className="motigraphic-marquee items-center gap-8 text-[11px] font-semibold tracking-[0.26em] uppercase">
            {[...MARQUEE_TOP, ...MARQUEE_TOP].map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap">
                <span>{item}</span>
                <span className="text-[#d9ac5b]">◆</span>
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="border-b border-[#c59642]/25 bg-[#f4ead9] py-2 text-[#735015]">
        <div className="overflow-hidden">
          <div className="motigraphic-marquee-reverse items-center gap-8 text-[10px] font-bold tracking-[0.24em] uppercase">
            {[...MARQUEE_BOTTOM, ...MARQUEE_BOTTOM].map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap">
                <span>{item}</span>
                <span className="text-[#b8862f]">✦</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* MAIN LIGHT-THEME EDITORIAL CONTENT */}
      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6">
        {/* Animated Studio Pulse Metrics */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="luxury-card-sheen rounded-2xl border border-[#c59642]/25 bg-white/85 p-5 shadow-sm backdrop-blur-md">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#7a6b5a] uppercase">
              3D Spatial Architecture
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#1a1510]">
              <AnimatedCounter target={6} suffix=" Zones" /> · 2,600 sq.ft
            </p>
            <p className="mt-1 text-xs text-[#615344]">
              Atrium, Reception, Runway, Color Lab, Head Spa, VIP
            </p>
          </div>

          <div className="luxury-card-sheen rounded-2xl border border-[#c59642]/25 bg-white/85 p-5 shadow-sm backdrop-blur-md">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#7a6b5a] uppercase">
              Tracked Previous Billings
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#9b6b1e]">
              <AnimatedCounter target={totalBilled} prefix={currencySymbol} formatIndian />
            </p>
            <p className="mt-1 text-xs text-[#615344]">
              {invoiceCount} invoices across {clientCount} active guests
            </p>
          </div>

          <div className="luxury-card-sheen rounded-2xl border border-[#b8862f]/40 bg-gradient-to-br from-[#f8ecd6] to-white p-5 shadow-md backdrop-blur-md">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#8a5d16] uppercase">
              Monthly Follow-Up Queue
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#1a1510]">
              <AnimatedCounter target={dueCount} suffix=" Guests Due" />
            </p>
            <p className="mt-1 text-xs text-[#735015]">
              Ready for personalized WhatsApp &amp; Email care
            </p>
          </div>

          <div className="luxury-card-sheen rounded-2xl border border-[#c59642]/25 bg-white/85 p-5 shadow-sm backdrop-blur-md">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#7a6b5a] uppercase">
              Google Review Engine
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#1f6e4a]">
              <AnimatedCounter target={reviewedCount} suffix=" Verified ★" />
            </p>
            <p className="mt-1 text-xs text-[#615344]">
              Place ID {googlePlaceId.slice(0, 14)}...
            </p>
          </div>
        </section>

        {/* FLASHBACK HERITAGE & LOOKBOOK REEL */}
        <section className="rounded-3xl border border-[#c59642]/30 bg-gradient-to-br from-white via-[#fcf8ef] to-[#f4ead9] p-7 shadow-[0_24px_60px_-24px_rgba(140,98,34,0.2)] sm:p-9">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#c59642]/20 pb-5">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.22em] text-[#9b6b1e] uppercase">
                <History className="h-3.5 w-3.5" />
                Editorial Flashback Reel · Paulsons Group
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1a1510] sm:text-4xl">
                From Chennai 2010 to the 2026 3D Flagship Atelier
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {FLASHBACK_CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.year}
                  type="button"
                  onClick={() => {
                    setAutoFlash(false);
                    setFlashIdx(idx);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    idx === flashIdx
                      ? "bg-[#1a1510] text-[#f7e7c7] shadow"
                      : "border border-[#c59642]/30 bg-white/75 text-[#615344] hover:border-[#b8862f]"
                  }`}
                >
                  {ch.year}
                </button>
              ))}
            </div>
          </div>

          <div
            key={activeFlash.year}
            className="motigraphic-flashback relative grid items-center gap-6 overflow-hidden rounded-2xl border border-[#c59642]/25 bg-white/90 p-6 md:grid-cols-[0.4fr_1fr]"
          >
            {/* Large Editorial Watermark Year */}
            <div className="flex flex-col justify-center border-b border-[#c59642]/15 pb-4 md:border-r md:border-b-0 md:pr-6 md:pb-0">
              <span className="font-serif text-6xl font-bold tracking-tighter text-[#c59138]/35 sm:text-7xl">
                {activeFlash.year}
              </span>
              <span className="mt-1 text-[11px] font-semibold tracking-[0.2em] text-[#8a5d16] uppercase">
                {activeFlash.tag}
              </span>
            </div>

            <div className="space-y-3">
              <h3 className="font-serif text-2xl font-semibold text-[#1a1510] sm:text-3xl">
                {activeFlash.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#4f4337]">
                {activeFlash.narrative}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="rounded-full border border-[#c59642]/30 bg-[#faf2e3] px-3 py-1 text-[11px] font-semibold text-[#7b5314]">
                  {activeFlash.highlight}
                </span>
                <Link
                  href={activeFlash.href}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8a5d16] hover:underline"
                >
                  {activeFlash.linkLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 5 DEDICATED WORKSPACE PAGES */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.22em] text-[#9b6b1e] uppercase">
                Dedicated Workspace Pages
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1a1510] sm:text-4xl">
                Everything Organized Into Five Clear Pages
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-[#615344]">
              Jump directly to the 3D walkthrough, full tariff menu, construction blueprint,
              monthly billing retention engine, or printable Google Review studio.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.href}
                  href={card.href}
                  className="luxury-card-sheen group relative rounded-3xl border border-[#c59642]/25 bg-white/90 p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#b8862f] hover:shadow-xl hover:shadow-amber-900/10"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#c59642]/30 bg-[#faf2e3] text-[#9b6b1e]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-serif text-2xl font-semibold text-[#c59642]/60">
                        {card.index}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8a5d16] transition group-hover:translate-x-1">
                      {card.cta}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-[#1a1510]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5c4e3e]">
                    {card.desc}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* INTERACTIVE 6-ZONE SPATIAL GALLERY */}
        <section className="rounded-3xl border border-[#c59642]/25 bg-white/85 p-6 shadow-sm backdrop-blur-md sm:p-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#c59642]/15 pb-5">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.22em] text-[#9b6b1e] uppercase">
                Architectural Walkthrough Preview
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1a1510]">
                Inside All 6 Built Interior Zones
              </h2>
            </div>
            <Link
              href="/blueprint"
              className="text-xs font-semibold text-[#8a5d16] hover:underline"
            >
              Read Full Construction Checklists →
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-[0.95fr_1.25fr]">
            <div className="space-y-2">
              {SALON_ZONES.map((z, idx) => {
                const selected = idx === featuredIdx;
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => {
                      setAutoRotateZone(false);
                      setFeaturedIdx(idx);
                    }}
                    className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                      selected
                        ? "border-[#b8862f] bg-gradient-to-r from-[#f7ead2] to-[#fffaf0] text-[#1a1510] shadow-sm"
                        : "border-[#c59642]/20 bg-[#fcfaf5] text-[#4f4337] hover:border-[#b8862f]/60"
                    }`}
                  >
                    <div>
                      <span className="text-[10px] font-semibold tracking-wider text-[#9b6b1e] uppercase">
                        Zone 0{z.order}
                      </span>
                      <p className="text-sm font-semibold">{z.title}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#8a5d16]">
                      {formatCurrency(z.avgTicketInr, currencySymbol)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              key={`gallery-${activeZone.id}`}
              className="motigraphic-flashback flex flex-col justify-between rounded-3xl border border-[#c59642]/25 bg-gradient-to-br from-[#fffdf9] to-[#f8efe0] p-6"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold tracking-[0.2em] text-[#9b6b1e] uppercase">
                    {activeZone.phaseLabel}
                  </span>
                  <span className="rounded-full border border-[#c59642]/30 bg-white px-3 py-0.5 text-[11px] font-medium text-[#615344]">
                    {activeZone.areaSqFt}
                  </span>
                </div>
                <h3 className="font-serif text-3xl font-semibold text-[#1a1510]">
                  {activeZone.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#4f4337]">
                  {activeZone.designNarrative}
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#c59642]/20 bg-white/85 p-4 text-xs">
                    <p className="mb-1 font-semibold text-[#8a5d16]">
                      Hero Visual Attraction
                    </p>
                    <p className="leading-relaxed text-[#4f4337]">
                      {activeZone.heroAttraction}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#c59642]/20 bg-white/85 p-4 text-xs">
                    <p className="mb-1 font-semibold text-[#8a5d16]">
                      Key Materials &amp; Services
                    </p>
                    <ul className="space-y-1 text-[#4f4337]">
                      {activeZone.servicesPerformed.slice(0, 2).map((svc) => (
                        <li key={svc} className="flex items-start gap-1.5">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b8862f]" />
                          <span>{svc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#c59642]/20 pt-4">
                <span className="text-xs text-[#615344]">
                  Average ticket {formatCurrency(activeZone.avgTicketInr, currencySymbol)} ·{" "}
                  {activeZone.defaultCycleDays}-day follow-up cycle
                </span>
                <Link
                  href={`/experience?zone=${activeZone.id}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1a1510] px-4 py-2.5 text-xs font-semibold text-[#fbf8f2] transition hover:bg-[#9b6b1e]"
                >
                  <View className="h-4 w-4 text-[#e7be75]" />
                  Launch {activeZone.title.split("&")[0].trim()} in 3D
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* MONTHLY BILLING FOLLOW-UPS + OFFICIAL TARIFFS PREVIEW */}
        <section className="rounded-3xl border border-[#c59642]/25 bg-white/90 p-6 shadow-sm sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr]">
            <div className="space-y-4">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#9b6b1e] uppercase">
                First-to-Last Revenue &amp; Care Loop
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#1a1510]">
                Monthly Follow-Ups Driven by Previous Billings &amp; Tariffs
              </h2>
              <p className="text-sm leading-relaxed text-[#4f4337]">
                {PAULSONS_HERITAGE.summary} Every invoiced treatment—from Balayage and Jeannot
                facials to Reflexology and Luxury Ice Cream Manicures—automatically schedules the
                guest&apos;s next monthly concierge touchpoint.
              </p>
              <ul className="space-y-2.5 text-sm text-[#4f4337]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1f6e4a]" />
                  <span>
                    <strong>Monthly Cohorts:</strong> Track billed revenue and overdue revisits by
                    month across August, September, October, and November.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1f6e4a]" />
                  <span>
                    <strong>Complete Tariff Integration:</strong> Bill directly from your Reflexology,
                    Chakra Spa, Jeannot/Lotus/Brillare, Nail Extension &amp; Waxing catalog.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1f6e4a]" />
                  <span>
                    <strong>Batch WhatsApp Dispatch:</strong> Message every due guest sequentially
                    with invoice-specific offers and Google Review invitations.
                  </span>
                </li>
              </ul>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/follow-ups"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#b8862f] to-[#cfa049] px-5 py-2.5 text-xs font-semibold text-white shadow transition hover:brightness-105"
                >
                  Open Monthly Follow-Ups
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/treatments"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#c59642]/35 bg-[#faf5eb] px-4 py-2.5 text-xs font-semibold text-[#7b5314] transition hover:bg-[#f4e8d2]"
                >
                  View All Tariffs &amp; Policies
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-[#c59642]/25 bg-[#faf6ed] p-5">
              <p className="mb-3 text-xs font-semibold tracking-wider text-[#8a5d16] uppercase">
                Service Maintenance Cadence Highlights
              </p>
              <div className="space-y-2">
                {SERVICE_CATALOG.slice(0, 7).map((svc) => (
                  <div
                    key={svc.serviceName}
                    className="flex items-center justify-between rounded-xl border border-[#c59642]/20 bg-white px-3.5 py-2.5 text-xs shadow-sm"
                  >
                    <div>
                      <p className="font-semibold text-[#1a1510]">{svc.serviceName}</p>
                      <p className="text-[11px] text-[#6d5d4b]">{svc.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-[#8a5d16]">
                        {formatCurrency(svc.amount, currencySymbol)}
                      </p>
                      <p className="text-[11px] font-medium text-[#1f6e4a]">
                        Every {svc.cycleDays} days
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* VIP GOOGLE REVIEW CALLOUT */}
        <section className="luxury-card-sheen flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#c59642]/40 bg-gradient-to-r from-[#f7ead1] via-[#fffaf0] to-[#f4e6ca] p-7 shadow-md">
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-[#b8862f]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-[#d49d39] text-[#d49d39]" />
              ))}
              <span className="ml-1 text-xs font-semibold tracking-wider text-[#8a5d16] uppercase">
                Verified Google Review Integration
              </span>
            </div>
            <h3 className="font-serif text-2xl font-semibold text-[#1a1510]">
              Print Reception QR Tent Cards &amp; Invite Billed Guests
            </h3>
            <p className="text-xs text-[#615344]">
              Connected to Google Place ID{" "}
              <span className="font-mono font-semibold text-[#1a1510]">{googlePlaceId}</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/reviews"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1a1510] px-4 py-2.5 text-xs font-semibold text-[#fbf8f2] transition hover:bg-[#8a5d16]"
            >
              <QrCode className="h-4 w-4 text-[#e7be75]" />
              Open Review QR Studio
            </Link>
            <a
              href={GOOGLE_REVIEW_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#b8862f]/40 bg-white px-4 py-2.5 text-xs font-semibold text-[#7b5314] transition hover:bg-[#faf2e3]"
            >
              Write a Google Review
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={GOOGLE_MAPS_PLACE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#c59642]/25 bg-white/60 px-3.5 py-2.5 text-xs text-[#5c4e3e] transition hover:bg-white"
            >
              Google Maps Place
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
