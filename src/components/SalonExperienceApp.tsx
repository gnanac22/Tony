"use client";

import {
  BellRing,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  Footprints,
  Home,
  Layers,
  Orbit,
  Pause,
  Play,
  QrCode,
  Sparkles,
  Sun,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  GOOGLE_REVIEW_URL,
  LIGHTING_MOODS,
  MATERIAL_PALETTES,
} from "@/lib/constants";
import { computeFollowUpSummaries, formatCurrency } from "@/lib/followUpEngine";
import type {
  CameraMode,
  LightingMoodId,
  MaterialPaletteId,
  SalonDatabase,
  SalonZoneId,
} from "@/lib/types";
import { SALON_ZONES } from "@/lib/zonesBlueprint";
import { FollowUpWorkspace } from "./FollowUpWorkspace";
import { ReviewStudioModal } from "./ReviewStudioModal";
import { SalonFloorMiniMap } from "./SalonFloorMiniMap";
import { SlideBarMenu } from "./SlideBarMenu";
import { ZoneBlueprintDrawer } from "./ZoneBlueprintDrawer";

const SalonCanvas = dynamic(
  () => import("@/three/SalonScene").then((mod) => mod.SalonCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#080706] text-stone-200">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-400/20 border-t-amber-400" />
        <p className="mt-4 text-xs font-semibold tracking-[0.25em] text-amber-200 uppercase">
          Rendering 3D Salon Architecture
        </p>
      </div>
    ),
  }
);

export function SalonExperienceApp({
  initialDb,
  initialZoneId = "overview",
}: {
  initialDb: SalonDatabase;
  initialZoneId?: SalonZoneId;
}) {
  const [db, setDb] = useState<SalonDatabase>(initialDb);
  const [activeZoneId, setActiveZoneId] = useState<SalonZoneId>(initialZoneId);
  const [lightingMood, setLightingMood] =
    useState<LightingMoodId>("golden-hour");
  const [materialPalette, setMaterialPalette] =
    useState<MaterialPaletteId>("nero-brass");
  const [cameraMode, setCameraMode] = useState<CameraMode>("orbit");
  const [showHotspots, setShowHotspots] = useState(true);
  const [autoTour, setAutoTour] = useState(false);
  const [flyNonce, setFlyNonce] = useState(0);

  const [blueprintOpen, setBlueprintOpen] = useState(true);
  const [followUpOpen, setFollowUpOpen] = useState(false);
  const [reviewStudioOpen, setReviewStudioOpen] = useState(false);
  const [lookDevExpanded, setLookDevExpanded] = useState(true);

  const summaries = useMemo(
    () => computeFollowUpSummaries(db, "2026-11-27"),
    [db]
  );
  const urgentCount = useMemo(
    () =>
      summaries.filter(
        (s) =>
          s.urgency === "overdue" ||
          s.urgency === "due-now" ||
          s.urgency === "due-this-month"
      ).length,
    [summaries]
  );

  const activeZone = useMemo(
    () => SALON_ZONES.find((z) => z.id === activeZoneId) ?? SALON_ZONES[0],
    [activeZoneId]
  );

  const handleSelectZone = useCallback((zoneId: SalonZoneId, stopTour = true) => {
    if (stopTour) setAutoTour(false);
    setActiveZoneId(zoneId);
    setFlyNonce((n) => n + 1);
  }, []);

  const stepZone = useCallback(
    (dir: -1 | 1, stopTour = true) => {
      if (stopTour) setAutoTour(false);
      setActiveZoneId((prev) => {
        const idx = SALON_ZONES.findIndex((z) => z.id === prev);
        const nextIdx = (idx + dir + SALON_ZONES.length) % SALON_ZONES.length;
        return SALON_ZONES[nextIdx].id;
      });
      setFlyNonce((n) => n + 1);
    },
    []
  );

  // Auto Cinematic Tour loop (cycles every 6.5s when enabled and overlays are closed)
  useEffect(() => {
    if (!autoTour || followUpOpen || reviewStudioOpen) return;
    setCameraMode("orbit");
    const timer = setInterval(() => {
      stepZone(1, false);
    }, 6500);
    return () => clearInterval(timer);
  }, [autoTour, followUpOpen, reviewStudioOpen, stepZone]);

  const handlePersistAction = useCallback(
    async (payload: Record<string, unknown>) => {
      const res = await fetch("/api/salon-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        throw new Error("Failed to save salon data");
      }
      const updated = (await res.json()) as SalonDatabase;
      setDb(updated);
    },
    []
  );

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#080706] select-none">
      {/* Full-Viewport 3D Interior Canvas */}
      <div className="absolute inset-0">
        <SalonCanvas
          activeZoneId={activeZoneId}
          onSelectZone={(z) => handleSelectZone(z)}
          lightingMood={lightingMood}
          materialPalette={materialPalette}
          cameraMode={cameraMode}
          showHotspots={showHotspots}
          flyNonce={flyNonce}
          onOpenReviewStudio={() => setReviewStudioOpen(true)}
        />
      </div>

      {/* Top & Bottom Atmospheric Gradient Vignettes */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-black/80 via-black/35 to-transparent" />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 h-32 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

      {/* Top HUD Bar */}
      <header className="fixed inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <SlideBarMenu
            branchName={db.settings.branchName}
            dueCount={urgentCount}
            triggerVariant="dark"
          />
          <div className="flex items-center gap-3 rounded-2xl border border-amber-300/25 bg-[#0e0c0a]/80 px-4 py-2 backdrop-blur-xl">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-600 text-xs font-black tracking-tighter text-stone-950 shadow">
              T&amp;G
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold tracking-[0.16em] text-amber-100 uppercase">
                  {db.settings.branchName}
                </h1>
                <span className="hidden rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300 sm:inline-block">
                  LIVE 3D INTERIOR
                </span>
              </div>
              <p className="text-[11px] text-stone-400">
                {db.settings.cityLabel} · Monthly Billing Follow-Ups
              </p>
            </div>
          </div>
        </div>

        {/* Primary Action Pill Group */}
        <nav className="flex flex-wrap items-center gap-1.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-2xl border border-white/15 bg-[#0e0c0a]/80 px-2.5 py-2 text-xs font-medium text-stone-200 backdrop-blur-xl transition hover:border-amber-300/60 hover:text-amber-100"
          >
            <Home className="h-3.5 w-3.5 text-amber-300" />
            <span>Home</span>
          </Link>

          <button
            type="button"
            onClick={() => setAutoTour((a) => !a)}
            className={`inline-flex items-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-semibold backdrop-blur-xl transition ${
              autoTour
                ? "border-emerald-300/60 bg-emerald-400 text-stone-950"
                : "border-amber-300/25 bg-[#0e0c0a]/80 text-stone-100 hover:border-amber-300/60"
            }`}
          >
            {autoTour ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5 text-amber-300" />
            )}
            {autoTour ? "Pause" : "Auto Tour"}
          </button>

          <button
            type="button"
            onClick={() => setBlueprintOpen((o) => !o)}
            className={`inline-flex items-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-semibold backdrop-blur-xl transition ${
              blueprintOpen
                ? "border-amber-300 bg-amber-400 text-stone-950 shadow-lg"
                : "border-amber-300/25 bg-[#0e0c0a]/80 text-stone-100 hover:border-amber-300/60"
            }`}
          >
            <Compass className="h-4 w-4" />
            Blueprint
          </button>

          <button
            type="button"
            onClick={() => setFollowUpOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-amber-300/35 bg-[#0e0c0a]/85 px-3 py-2 text-xs font-semibold text-amber-100 backdrop-blur-xl transition hover:border-amber-300 hover:bg-amber-400/15"
          >
            <BellRing className="h-4 w-4 text-amber-300" />
            <span>Follow-Ups</span>
            <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-stone-950">
              {urgentCount} due
            </span>
          </button>

          <button
            type="button"
            onClick={() => setReviewStudioOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-amber-300/25 bg-[#0e0c0a]/80 px-3 py-2 text-xs font-medium text-amber-200 backdrop-blur-xl transition hover:border-amber-300/60 hover:bg-amber-400/15"
          >
            <QrCode className="h-4 w-4 text-amber-300" />
            <span>Review QR</span>
          </button>
        </nav>
      </header>

      {/* Left Floating Look-Dev & Camera Controls */}
      <aside className="fixed top-36 left-4 z-20 flex flex-col gap-2.5 xl:top-20">
        <button
          type="button"
          onClick={() => setLookDevExpanded((v) => !v)}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-300/25 bg-[#0e0c0a]/85 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-amber-200 backdrop-blur-xl transition hover:border-amber-300/60"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-400" />
          3D Studio Controls
          <span className="text-stone-400">{lookDevExpanded ? "−" : "+"}</span>
        </button>

        {lookDevExpanded && (
          <div className="w-64 space-y-3 rounded-3xl border border-amber-300/20 bg-[#0e0c0a]/85 p-3.5 text-xs text-stone-200 shadow-2xl backdrop-blur-xl">
            <div>
              <p className="mb-1.5 text-[10px] font-semibold tracking-widest text-stone-400 uppercase">
                Camera Navigation
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setCameraMode("orbit");
                    setAutoTour(false);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                    cameraMode === "orbit"
                      ? "bg-amber-400 text-stone-950"
                      : "bg-white/5 text-stone-300 hover:bg-white/10"
                  }`}
                >
                  <Orbit className="h-3.5 w-3.5" />
                  Orbit Fly
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCameraMode("walk");
                    setAutoTour(false);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                    cameraMode === "walk"
                      ? "bg-amber-400 text-stone-950"
                      : "bg-white/5 text-stone-300 hover:bg-white/10"
                  }`}
                >
                  <Footprints className="h-3.5 w-3.5" />
                  Walk (WASD)
                </button>
              </div>
              <p className="mt-1.5 text-[10px] text-stone-400">
                {cameraMode === "walk"
                  ? "Use WASD / Arrows or click floor rings to step around"
                  : "Drag to orbit, scroll to zoom, or click any 3D station"}
              </p>
            </div>

            <div>
              <p className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold tracking-widest text-stone-400 uppercase">
                <Sun className="h-3 w-3 text-amber-400" />
                Lighting Ambience
              </p>
              <div className="space-y-1">
                {(Object.keys(LIGHTING_MOODS) as LightingMoodId[]).map((id) => {
                  const m = LIGHTING_MOODS[id];
                  const active = lightingMood === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setLightingMood(id)}
                      className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-[11px] transition ${
                        active
                          ? "border border-amber-300/50 bg-amber-400/15 text-amber-100"
                          : "bg-white/[0.03] text-stone-300 hover:bg-white/[0.08]"
                      }`}
                    >
                      <span className="font-medium">{m.label}</span>
                      <span className="font-mono text-[10px] text-amber-300/80">
                        {m.kelvin}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold tracking-widest text-stone-400 uppercase">
                <Layers className="h-3 w-3 text-amber-400" />
                Interior Material Palette
              </p>
              <div className="space-y-1">
                {(Object.keys(MATERIAL_PALETTES) as MaterialPaletteId[]).map(
                  (id) => {
                    const p = MATERIAL_PALETTES[id];
                    const active = materialPalette === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setMaterialPalette(id)}
                        className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-[11px] transition ${
                          active
                            ? "border border-amber-300/50 bg-amber-400/15 text-amber-100"
                            : "bg-white/[0.03] text-stone-300 hover:bg-white/[0.08]"
                        }`}
                      >
                        <span
                          className="h-3 w-3 shrink-0 rounded-full border border-white/25"
                          style={{ backgroundColor: p.marbleBase }}
                        />
                        <span className="truncate font-medium">{p.label}</span>
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-2">
              <button
                type="button"
                onClick={() => setShowHotspots((s) => !s)}
                className="inline-flex items-center gap-1.5 text-[11px] text-stone-300 hover:text-amber-200"
              >
                {showHotspots ? (
                  <Eye className="h-3.5 w-3.5 text-amber-300" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" />
                )}
                {showHotspots ? "Hide 3D Pins" : "Show 3D Pins"}
              </button>
              <a
                href={GOOGLE_REVIEW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-medium text-amber-300 hover:underline"
              >
                Rate Studio ★
              </a>
            </div>
          </div>
        )}
      </aside>

      {/* Bottom-Left Floor Mini-Map + Active Zone Micro-Card */}
      <div className="fixed bottom-20 left-4 z-20 flex items-end gap-3">
        <SalonFloorMiniMap
          activeZoneId={activeZoneId}
          onSelectZone={(z) => handleSelectZone(z)}
        />
        {!blueprintOpen && (
          <div className="max-w-xs rounded-3xl border border-amber-300/25 bg-[#0e0c0a]/85 p-4 text-xs text-stone-200 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold tracking-widest text-amber-300 uppercase">
                {activeZone.phaseLabel}
              </span>
              <span className="text-[10px] text-stone-400">
                {formatCurrency(activeZone.avgTicketInr, db.settings.currencySymbol)} avg
              </span>
            </div>
            <h2 className="mt-1 text-sm font-semibold text-white">
              {activeZone.title}
            </h2>
            <p className="mt-1 line-clamp-2 text-[11px] text-stone-300">
              {activeZone.heroAttraction}
            </p>
            <button
              type="button"
              onClick={() => setBlueprintOpen(true)}
              className="mt-2.5 rounded-xl bg-amber-400/15 px-3 py-1.5 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-400 hover:text-stone-950"
            >
              View Build Specs &amp; Checklist
            </button>
          </div>
        )}
      </div>

      {/* Bottom Cinematic Zone Navigator Bar */}
      <footer className="fixed inset-x-0 bottom-4 z-20 flex justify-center px-4">
        <div className="flex max-w-full items-center gap-1.5 rounded-full border border-amber-300/25 bg-[#0e0c0a]/85 p-1.5 shadow-2xl backdrop-blur-xl">
          <button
            type="button"
            onClick={() => stepZone(-1)}
            className="rounded-full p-2 text-stone-300 transition hover:bg-white/10 hover:text-white"
            aria-label="Previous Salon Zone"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1 overflow-x-auto px-1">
            {SALON_ZONES.map((zone) => {
              const active = zone.id === activeZoneId;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => handleSelectZone(zone.id)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-amber-400 font-semibold text-stone-950 shadow"
                      : "text-stone-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {zone.order}. {zone.title.split("&")[0].trim()}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => stepZone(1)}
            className="rounded-full p-2 text-stone-300 transition hover:bg-white/10 hover:text-white"
            aria-label="Next Salon Zone"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </footer>

      {/* Right First-to-Last Build Blueprint Drawer */}
      <ZoneBlueprintDrawer
        open={blueprintOpen && !followUpOpen}
        onClose={() => setBlueprintOpen(false)}
        activeZoneId={activeZoneId}
        onSelectZone={(z) => handleSelectZone(z)}
        currencySymbol={db.settings.currencySymbol}
        onOpenFollowUps={() => setFollowUpOpen(true)}
        onOpenReviewStudio={() => setReviewStudioOpen(true)}
      />

      {/* Fullscreen Monthly Billing Follow-Up OS */}
      {followUpOpen && (
        <FollowUpWorkspace
          db={db}
          onPersistAction={handlePersistAction}
          onFlyToZone={(zId) => {
            handleSelectZone(zId);
            setBlueprintOpen(true);
          }}
          onOpenReviewStudio={() => setReviewStudioOpen(true)}
          onCloseTo3D={() => setFollowUpOpen(false)}
        />
      )}

      {/* Printable Google Review QR & NFC Pedestal Studio */}
      <ReviewStudioModal
        open={reviewStudioOpen}
        onClose={() => setReviewStudioOpen(false)}
        branchName={db.settings.branchName}
      />
    </main>
  );
}
