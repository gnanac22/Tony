"use client";

import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Download,
  Layers,
  Lightbulb,
  QrCode,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";
import { useState } from "react";
import { GOOGLE_REVIEW_URL, SERVICE_CATALOG } from "@/lib/constants";
import { formatCurrency } from "@/lib/followUpEngine";
import type { SalonZoneId } from "@/lib/types";
import { SALON_ZONES } from "@/lib/zonesBlueprint";

interface ZoneBlueprintDrawerProps {
  open: boolean;
  onClose: () => void;
  activeZoneId: SalonZoneId;
  onSelectZone: (zoneId: SalonZoneId) => void;
  currencySymbol: string;
  onOpenFollowUps: () => void;
  onOpenReviewStudio: () => void;
}

const MASTERPLAN_PHASES = [
  {
    step: "01 · Shell, Acoustics & MEP Infrastructure",
    detail:
      "2,600 sq.ft open architectural axis with concealed floor power/data boxes under styling islands, hospital-grade chemical ventilation in Color Lab, thermostatic hot-water lines for Head Spa, and acoustic slatted timber ceiling baffles.",
  },
  {
    step: "02 · Multi-Kelvin CRI-98 Lighting Architecture",
    detail:
      "DALI tunable track spotlights + 2700K spa cove strips + 4000K–5000K CRI-98 shadow-free mirror halos + dedicated 5500K daylight calibration canopy above the Color Alchemy island.",
  },
  {
    step: "03 · Bespoke Stone, Brass & Fluted Joinery",
    detail:
      "Honed terrazzo / travertine / Carrara flooring with brushed-brass runway inlays, monolithic waterfall reception desk, backlit pigment apothecary wall, and fluted glass partitions for the VIP Bridal Suite.",
  },
  {
    step: "04 · Hero Experiential Attractions",
    detail:
      "12m Kinetic Brass Wave Chandelier floating over the runway, zero-gravity Japanese micro-mist Head Spa loungers with waterfall brass halos, and illuminated museum vitrines for Label.M homecare.",
  },
  {
    step: "05 · Billing-Driven Monthly Follow-Up Engine",
    detail:
      "Every completed POS invoice schedules an automatic maintenance window (21d grooming, 25d head spa, 28d root touch-up, 30d balayage/keratin, 35d precision cut) with personalized WhatsApp & batch campaign dispatch.",
  },
  {
    step: "06 · Physical + Digital Google Review Flywheel",
    detail:
      "Illuminated brass NFC & scannable QR pedestals at Reception and Mirror stations plus one-tap review links inside 24h & monthly follow-up messages.",
  },
];

export function ZoneBlueprintDrawer({
  open,
  onClose,
  activeZoneId,
  onSelectZone,
  currencySymbol,
  onOpenFollowUps,
  onOpenReviewStudio,
}: ZoneBlueprintDrawerProps) {
  const [tab, setTab] = useState<"zone" | "masterplan">("zone");

  if (!open) return null;

  const activeZone =
    SALON_ZONES.find((z) => z.id === activeZoneId) ?? SALON_ZONES[0];

  const handleDownloadSpec = () => {
    const lines = [
      "TONI&GUY FLAGSHIP ATELIER — FIRST-TO-LAST BUILD MASTERPLAN",
      "============================================================",
      "",
      "FULL BUILD ROADMAP:",
      ...MASTERPLAN_PHASES.map((p) => `- ${p.step}\n  ${p.detail}`),
      "",
      "ARCHITECTURAL ZONES:",
      ...SALON_ZONES.map(
        (z) =>
          `\n[${z.phaseLabel}] ${z.title} (${z.areaSqFt})\nLighting: ${z.lightingSpec}\nHero Attraction: ${z.heroAttraction}\nAvg Ticket: ${formatCurrency(z.avgTicketInr, currencySymbol)} | Follow-Up Cycle: ${z.defaultCycleDays} days\nMaterials:\n${z.materials.map((m) => `  * ${m}`).join("\n")}\nBuild Checklist:\n${z.buildChecklist.map((c) => `  [ ] ${c}`).join("\n")}`
      ),
      "",
      "SERVICE FOLLOW-UP CADENCE:",
      ...SERVICE_CATALOG.map(
        (s) =>
          `- ${s.serviceName} (${s.category}) | ${formatCurrency(s.amount, currencySymbol)} | Every ${s.cycleDays} days`
      ),
      "",
      `GOOGLE REVIEW SOLICITATION URL:\n${GOOGLE_REVIEW_URL}`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "toni-and-guy-flagship-build-masterplan.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <aside className="fixed top-36 right-4 bottom-24 z-30 flex w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-3xl border border-amber-300/25 bg-[#0e0c0a]/90 text-stone-100 shadow-2xl backdrop-blur-xl xl:top-20">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-amber-300/15 px-5 py-3.5">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.22em] text-amber-300 uppercase">
            First-to-Last Build Blueprint
          </span>
          <h2 className="text-base font-semibold text-stone-50">
            What Should Be Built &amp; Spatial Specs
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-1.5 text-stone-400 transition hover:bg-white/10 hover:text-white"
          aria-label="Close Blueprint"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="grid grid-cols-2 gap-1.5 border-b border-white/10 bg-black/25 px-4 py-2">
        <button
          type="button"
          onClick={() => setTab("zone")}
          className={`rounded-xl py-1.5 text-xs font-semibold transition ${
            tab === "zone"
              ? "bg-amber-400 text-stone-950"
              : "text-stone-300 hover:bg-white/5"
          }`}
        >
          Active 3D Zone Spec
        </button>
        <button
          type="button"
          onClick={() => setTab("masterplan")}
          className={`rounded-xl py-1.5 text-xs font-semibold transition ${
            tab === "masterplan"
              ? "bg-amber-400 text-stone-950"
              : "text-stone-300 hover:bg-white/5"
          }`}
        >
          First-to-Last Roadmap
        </button>
      </div>

      {tab === "zone" ? (
        <>
          {/* Phase Pills */}
          <div className="flex gap-1.5 overflow-x-auto border-b border-white/10 px-4 py-2.5">
            {SALON_ZONES.map((z) => {
              const active = z.id === activeZoneId;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => onSelectZone(z.id)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-medium transition ${
                    active
                      ? "bg-amber-400 text-stone-950"
                      : "border border-white/10 bg-white/5 text-stone-300 hover:border-amber-300/40 hover:text-white"
                  }`}
                >
                  0{z.order}. {z.title.split(" ")[0]}
                </button>
              );
            })}
          </div>

          {/* Scrollable Architectural Spec */}
          <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
            <div className="rounded-2xl border border-amber-300/20 bg-gradient-to-br from-amber-400/10 via-transparent to-transparent p-4">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-widest text-amber-300 uppercase">
                  {activeZone.phaseLabel}
                </span>
                <span className="rounded-full border border-amber-300/30 bg-amber-400/10 px-2 py-0.5 text-[10px] text-amber-200">
                  {activeZone.areaSqFt}
                </span>
              </div>
              <h3 className="text-base font-semibold text-white">
                {activeZone.title}
              </h3>
              <p className="mt-1 text-stone-300">{activeZone.designNarrative}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
              <div className="mb-1.5 flex items-center gap-2 font-semibold text-amber-200">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                Hero Visual Attraction
              </div>
              <p className="leading-relaxed text-stone-300">
                {activeZone.heroAttraction}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-amber-200">
                  <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                  Lighting Spec
                </div>
                <p className="text-[11px] leading-snug text-stone-300">
                  {activeZone.lightingSpec}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-amber-200">
                  <TrendingUp className="h-3.5 w-3.5 text-amber-400" />
                  Ticket &amp; Cadence
                </div>
                <p className="text-sm font-semibold text-white">
                  {formatCurrency(activeZone.avgTicketInr, currencySymbol)} avg
                </p>
                <p className="text-[11px] text-stone-400">
                  Follow-up every {activeZone.defaultCycleDays} days
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
              <div className="mb-2 flex items-center gap-2 font-semibold text-amber-200">
                <Layers className="h-3.5 w-3.5 text-amber-400" />
                Materials &amp; Finishes
              </div>
              <ul className="space-y-1.5 text-stone-300">
                {activeZone.materials.map((m) => (
                  <li key={m} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
              <div className="mb-2 flex items-center gap-2 font-semibold text-amber-200">
                <Compass className="h-3.5 w-3.5 text-amber-400" />
                What Should Be Built Here (Step-by-Step)
              </div>
              <ul className="space-y-2 text-stone-300">
                {activeZone.buildChecklist.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-amber-300/25 bg-amber-400/[0.06] p-3.5">
              <p className="text-[10px] font-semibold tracking-widest text-amber-300 uppercase">
                Phase 07 · Revenue &amp; Review Loop
              </p>
              <p className="mt-1 font-medium text-stone-100">
                Every zone connects to the Monthly Billing Follow-Up &amp; Google Review Engine.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onOpenFollowUps}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-1.5 text-[11px] font-semibold text-stone-950 transition hover:bg-amber-300"
                >
                  Open Monthly Follow-Ups
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onOpenReviewStudio}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/35 bg-black/40 px-3 py-1.5 text-[11px] font-medium text-amber-100 transition hover:bg-white/10"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  3D Review QR Studio
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="flex-1 space-y-3 overflow-y-auto p-5 text-xs">
          <div className="flex items-center justify-between rounded-2xl border border-amber-300/25 bg-amber-400/10 p-3.5">
            <div>
              <p className="font-semibold text-amber-200">
                Complete Build Spec (First → Last)
              </p>
              <p className="text-[11px] text-stone-300">
                6-phase architectural &amp; digital retention execution plan
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadSpec}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-1.5 text-[11px] font-semibold text-stone-950 transition hover:bg-amber-300"
            >
              <Download className="h-3.5 w-3.5" />
              Export Spec
            </button>
          </div>

          {MASTERPLAN_PHASES.map((phase) => (
            <div
              key={phase.step}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5"
            >
              <p className="font-semibold text-amber-200">{phase.step}</p>
              <p className="mt-1 leading-relaxed text-stone-300">
                {phase.detail}
              </p>
            </div>
          ))}

          <div className="rounded-2xl border border-white/10 bg-black/35 p-3.5">
            <p className="mb-2 text-[11px] font-semibold tracking-wider text-amber-200 uppercase">
              Jump to Any Zone in 3D
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {SALON_ZONES.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => {
                    onSelectZone(z.id);
                    setTab("zone");
                  }}
                  className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-left text-[11px] font-medium text-stone-200 transition hover:border-amber-300/50 hover:text-amber-200"
                >
                  0{z.order}. {z.title.split("&")[0].trim()}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
