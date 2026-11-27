"use client";

import type { SalonZoneId } from "@/lib/types";

interface SalonFloorMiniMapProps {
  activeZoneId: SalonZoneId;
  onSelectZone: (zoneId: SalonZoneId) => void;
}

const MINI_ZONES: Array<{
  id: SalonZoneId;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
}> = [
  { id: "head-spa", label: "5. Head Spa", x: 10, y: 10, w: 84, h: 52 },
  { id: "vip-suite", label: "6. VIP Suite", x: 106, y: 10, w: 76, h: 52 },
  { id: "styling", label: "3. Runway", x: 10, y: 70, w: 94, h: 54 },
  { id: "color-lab", label: "4. Color Lab", x: 112, y: 70, w: 70, h: 54 },
  { id: "reception", label: "2. Reception", x: 10, y: 132, w: 88, h: 46 },
  { id: "overview", label: "1. Atrium", x: 106, y: 132, w: 76, h: 46 },
];

export function SalonFloorMiniMap({
  activeZoneId,
  onSelectZone,
}: SalonFloorMiniMapProps) {
  return (
    <div className="hidden rounded-2xl border border-amber-300/20 bg-[#0e0c0a]/85 p-2.5 backdrop-blur-xl sm:block">
      <div className="mb-1.5 flex items-center justify-between px-1">
        <span className="text-[9px] font-semibold tracking-[0.2em] text-amber-300 uppercase">
          2,600 sq.ft Plan
        </span>
        <span className="text-[9px] text-stone-400">Click Zone</span>
      </div>
      <svg
        viewBox="0 0 192 188"
        className="h-32 w-40 rounded-xl bg-black/50"
        role="img"
        aria-label="Interactive Salon Floorplan Mini-Map"
      >
        {/* Central catwalk spine */}
        <rect x="92" y="16" width="12" height="156" fill="rgba(212,175,110,0.12)" />

        {MINI_ZONES.map((z) => {
          const active = z.id === activeZoneId;
          return (
            <g
              key={z.id}
              onClick={() => onSelectZone(z.id)}
              className="cursor-pointer"
            >
              <rect
                x={z.x}
                y={z.y}
                width={z.w}
                height={z.h}
                rx={7}
                fill={active ? "rgba(212, 175, 110, 0.28)" : "rgba(255,255,255,0.03)"}
                stroke={active ? "#f0c987" : "rgba(212,175,110,0.22)"}
                strokeWidth={active ? 1.8 : 1}
              />
              <text
                x={z.x + z.w / 2}
                y={z.y + z.h / 2 + 3}
                textAnchor="middle"
                fill={active ? "#fff7e6" : "#a89f92"}
                fontSize="9"
                fontWeight={active ? "700" : "500"}
              >
                {z.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
