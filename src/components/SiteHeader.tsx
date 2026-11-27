"use client";

import { BellRing, View } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SlideBarMenu } from "./SlideBarMenu";

interface SiteHeaderProps {
  branchName?: string;
  dueCount?: number;
}

const ROUTE_LABELS: Record<string, string> = {
  "/": "Overview",
  "/experience": "3D Interior",
  "/treatments": "Treatments & Tariffs",
  "/blueprint": "Build Blueprint",
  "/follow-ups": "Monthly Follow-Ups",
  "/reviews": "Google Review Studio",
};

export function SiteHeader({
  branchName = "TONI&GUY Flagship Atelier",
  dueCount,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const isLightHome = pathname === "/";
  const currentTitle = ROUTE_LABELS[pathname] ?? "Atelier";

  return (
    <header
      className={
        isLightHome
          ? "sticky top-0 z-40 border-b border-[#c59642]/20 bg-[#fbf8f2]/92 text-[#1a1510] backdrop-blur-xl"
          : "sticky top-0 z-40 border-b border-amber-300/15 bg-[#090807]/92 text-stone-100 backdrop-blur-xl"
      }
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <SlideBarMenu
            branchName={branchName}
            dueCount={dueCount}
            triggerVariant={isLightHome ? "light" : "dark"}
          />

          <Link href="/" className="group flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#d9ac5b] to-[#a67625] text-xs font-black tracking-tighter text-white shadow">
              T&amp;G
            </div>
            <div className="hidden sm:block">
              <p
                className={
                  isLightHome
                    ? "text-sm font-bold tracking-[0.15em] text-[#1a1510] uppercase transition group-hover:text-[#96681c]"
                    : "text-sm font-bold tracking-[0.15em] text-amber-100 uppercase transition group-hover:text-amber-300"
                }
              >
                {branchName}
              </p>
              <p
                className={
                  isLightHome
                    ? "text-[11px] text-[#6d5d4b]"
                    : "text-[11px] text-stone-400"
                }
              >
                Paulsons Beauty &amp; Fashion · {currentTitle}
              </p>
            </div>
          </Link>
        </div>

        {/* Sleek Single-Row Quick Actions */}
        <div className="flex items-center gap-2">
          <span
            className={
              isLightHome
                ? "hidden rounded-full border border-[#c59642]/30 bg-[#f6ebd7] px-3 py-1 text-[11px] font-semibold text-[#7b5314] md:inline-block"
                : "hidden rounded-full border border-amber-300/25 bg-white/5 px-3 py-1 text-[11px] font-semibold text-amber-200 md:inline-block"
            }
          >
            {currentTitle}
          </span>

          <Link
            href="/follow-ups"
            className={
              isLightHome
                ? "inline-flex items-center gap-1.5 rounded-xl border border-[#c59642]/35 bg-white px-3 py-2 text-xs font-semibold text-[#5a3c0c] shadow-sm transition hover:border-[#b8862f]"
                : "inline-flex items-center gap-1.5 rounded-xl border border-amber-300/30 bg-white/5 px-3 py-2 text-xs font-semibold text-amber-100 transition hover:bg-amber-400/15"
            }
          >
            <BellRing className="h-3.5 w-3.5 text-[#b8862f]" />
            <span className="hidden sm:inline">Follow-Ups</span>
            {typeof dueCount === "number" && (
              <span className="rounded-full bg-[#b8862f] px-1.5 py-0.5 text-[10px] font-bold text-white">
                {dueCount}
              </span>
            )}
          </Link>

          <Link
            href="/experience"
            className={
              isLightHome
                ? "inline-flex items-center gap-1.5 rounded-xl bg-[#1a1510] px-3.5 py-2 text-xs font-semibold text-[#fbf8f2] shadow transition hover:bg-[#8a5d16]"
                : "inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-semibold text-stone-950 transition hover:bg-amber-300"
            }
          >
            <View className="h-3.5 w-3.5" />
            <span>3D View</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
