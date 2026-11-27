"use client";

import {
  ArrowRight,
  CheckCircle2,
  Download,
  Layers,
  Lightbulb,
  Sparkles,
  TrendingUp,
  View,
} from "lucide-react";
import Link from "next/link";
import { GOOGLE_REVIEW_URL, SERVICE_CATALOG } from "@/lib/constants";
import { formatCurrency } from "@/lib/followUpEngine";
import { SALON_ZONES } from "@/lib/zonesBlueprint";

const ROADMAP_PHASES = [
  {
    step: "Phase 01 · Shell, Acoustics & MEP Infrastructure",
    detail:
      "2,600 sq.ft open architectural axis with concealed floor power/data boxes under styling islands, chemical extraction in the Color Alchemy Lab, thermostatic hot-water loops for the Head Spa, and slatted walnut acoustic ceiling baffles.",
  },
  {
    step: "Phase 02 · Multi-Kelvin CRI-98 Lighting Architecture",
    detail:
      "DALI tunable track spotlights + 2700K spa cove strips + 4000K–5000K CRI-98 shadow-free perimeter halo mirrors + dedicated 5500K daylight canopy above the Color Alchemy mixing island.",
  },
  {
    step: "Phase 03 · Bespoke Stone, Champagne Brass & Fluted Joinery",
    detail:
      "Seamless honed terrazzo / travertine / Carrara flooring with brushed-brass runway inlays, cantilevered waterfall reception counter, backlit apothecary wall, and fluted glass partitions for the VIP Bridal Suite.",
  },
  {
    step: "Phase 04 · Hero 3D Attractions & Sensory Zoning",
    detail:
      "12m Kinetic Brass Wave Chandelier floating over the runway, 3 zero-gravity Japanese micro-mist Head Spa loungers with glowing waterfall halo arches, and museum-lit Label.M product vitrines.",
  },
  {
    step: "Phase 05 · Monthly Billing-Driven Retention Automation",
    detail:
      "Every completed invoice triggers an automatic maintenance cycle (21d grooming, 25d head spa, 28d root touch-up, 30d balayage/keratin/VIP, 35d precision cut) feeding the WhatsApp/Email Monthly Follow-Up Engine.",
  },
  {
    step: "Phase 06 · Physical + Digital Google Review Loop",
    detail:
      "Illuminated brass NFC & scannable QR pedestals at Reception and Mirror stations paired with one-tap review links inside post-billing follow-up messages.",
  },
];

export function BlueprintPageClient({ currencySymbol }: { currencySymbol: string }) {
  const handleDownloadSpec = () => {
    const lines = [
      "TONI&GUY FLAGSHIP ATELIER — FIRST-TO-LAST BUILD MASTERPLAN",
      "============================================================",
      "",
      "EXECUTION ROADMAP:",
      ...ROADMAP_PHASES.map((p) => `- ${p.step}\n  ${p.detail}`),
      "",
      "ARCHITECTURAL ZONES:",
      ...SALON_ZONES.map(
        (z) =>
          `\n[${z.phaseLabel}] ${z.title} (${z.areaSqFt})\nLighting: ${z.lightingSpec}\nHero Attraction: ${z.heroAttraction}\nAvg Ticket: ${formatCurrency(z.avgTicketInr, currencySymbol)} | Follow-Up Cycle: ${z.defaultCycleDays} days\nMaterials:\n${z.materials.map((m) => `  * ${m}`).join("\n")}\nBuild Checklist:\n${z.buildChecklist.map((c) => `  [ ] ${c}`).join("\n")}`
      ),
      "",
      "SERVICE CADENCE MATRIX:",
      ...SERVICE_CATALOG.map(
        (s) =>
          `- ${s.serviceName} (${s.category}) | ${formatCurrency(s.amount, currencySymbol)} | Every ${s.cycleDays} days`
      ),
      "",
      `GOOGLE REVIEW URL:\n${GOOGLE_REVIEW_URL}`,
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
    <main className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6">
      {/* Header Banner */}
      <section className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-amber-300/20 bg-gradient-to-br from-[#17130e] via-[#0e0c0a] to-[#090807] p-7">
        <div className="max-w-3xl space-y-2">
          <span className="text-[11px] font-semibold tracking-[0.22em] text-amber-300 uppercase">
            Architectural &amp; Operational Specification
          </span>
          <h1 className="text-3xl font-bold text-white sm:text-4xl">
            First-to-Last Build Masterplan: What Should Be Built
          </h1>
          <p className="text-sm leading-relaxed text-stone-300">
            Every physical zone, lighting Kelvin rating, stone/timber finish, hero visual attraction,
            and monthly billing retention rule—with direct links to inspect each zone in 3D.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleDownloadSpec}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-semibold text-stone-950 transition hover:bg-amber-300"
          >
            <Download className="h-4 w-4" />
            Export Full Build Spec (.txt)
          </button>
          <Link
            href="/experience"
            className="inline-flex items-center gap-2 rounded-xl border border-amber-300/35 bg-white/5 px-4 py-2.5 text-xs font-semibold text-amber-100 transition hover:bg-amber-400/15"
          >
            <View className="h-4 w-4 text-amber-300" />
            Open Full 3D Interior
          </Link>
        </div>
      </section>

      {/* 6-Phase Roadmap */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-white">
          Step-by-Step Build Sequence (Phase 01 → Phase 06)
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ROADMAP_PHASES.map((p) => (
            <div
              key={p.step}
              className="rounded-2xl border border-white/10 bg-[#110f0d] p-5"
            >
              <p className="text-sm font-semibold text-amber-200">{p.step}</p>
              <p className="mt-2 text-xs leading-relaxed text-stone-300">
                {p.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Zone-by-Zone Full Specs */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-white">
          Zone-by-Zone Build Specifications &amp; Checklists
        </h2>
        <div className="space-y-6">
          {SALON_ZONES.map((zone) => (
            <article
              key={zone.id}
              className="rounded-3xl border border-white/10 bg-[#110f0d] p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <span className="text-[11px] font-semibold tracking-widest text-amber-300 uppercase">
                    {zone.phaseLabel} · {zone.areaSqFt}
                  </span>
                  <h3 className="mt-1 text-xl font-semibold text-white">
                    {zone.title}
                  </h3>
                  <p className="mt-1 max-w-3xl text-sm text-stone-300">
                    {zone.designNarrative}
                  </p>
                </div>

                <Link
                  href={`/experience?zone=${zone.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-stone-950 transition hover:bg-amber-300"
                >
                  <View className="h-3.5 w-3.5" />
                  Inspect Zone in 3D
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-black/35 p-4 text-xs">
                  <p className="mb-1.5 flex items-center gap-1.5 font-semibold text-amber-200">
                    <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                    Hero Visual Attraction
                  </p>
                  <p className="leading-relaxed text-stone-300">{zone.heroAttraction}</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/35 p-4 text-xs">
                  <p className="mb-1.5 flex items-center gap-1.5 font-semibold text-amber-200">
                    <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                    Lighting Calibration
                  </p>
                  <p className="leading-relaxed text-stone-300">{zone.lightingSpec}</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/35 p-4 text-xs">
                  <p className="mb-1.5 flex items-center gap-1.5 font-semibold text-amber-200">
                    <TrendingUp className="h-3.5 w-3.5 text-amber-400" />
                    Ticket &amp; Monthly Cadence
                  </p>
                  <p className="text-base font-bold text-white">
                    {formatCurrency(zone.avgTicketInr, currencySymbol)} avg ticket
                  </p>
                  <p className="mt-1 text-stone-400">
                    Follow-up trigger every {zone.defaultCycleDays} days
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs">
                  <p className="mb-2 flex items-center gap-1.5 font-semibold text-amber-200">
                    <Layers className="h-3.5 w-3.5 text-amber-400" />
                    Architectural Materials &amp; Finishes
                  </p>
                  <ul className="space-y-1.5 text-stone-300">
                    {zone.materials.map((m) => (
                      <li key={m} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs">
                  <p className="mb-2 font-semibold text-amber-200">
                    Construction &amp; Equipment Checklist
                  </p>
                  <ul className="space-y-1.5 text-stone-300">
                    {zone.buildChecklist.map((c) => (
                      <li key={c} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
