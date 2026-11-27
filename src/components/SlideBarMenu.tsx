"use client";

import {
  ArrowRight,
  BellRing,
  Compass,
  ExternalLink,
  Home,
  Menu,
  QrCode,
  Sparkles,
  Star,
  View,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { GOOGLE_REVIEW_URL } from "@/lib/constants";
import { SALON_ZONES } from "@/lib/zonesBlueprint";

interface SlideBarMenuProps {
  branchName?: string;
  dueCount?: number;
  triggerVariant?: "light" | "dark";
}

const MENU_PAGES = [
  {
    index: "01",
    href: "/",
    label: "Overview Home",
    subtitle: "Light luxury hub, flashback heritage & live studio pulse",
    icon: Home,
  },
  {
    index: "02",
    href: "/experience",
    label: "3D Salon Interior",
    subtitle: "Interactive 6-zone walkthrough, Orbit/WASD & lighting lab",
    icon: View,
  },
  {
    index: "03",
    href: "/treatments",
    label: "Treatments & Tariffs",
    subtitle: "Reflexology, Chakra Spa, Jeannot/Lotus/Brillare, Nails & Waxing",
    icon: Sparkles,
  },
  {
    index: "04",
    href: "/blueprint",
    label: "Build Blueprint",
    subtitle: "First-to-last construction specs, Kelvin/CRI & checklists",
    icon: Compass,
  },
  {
    index: "05",
    href: "/follow-ups",
    label: "Monthly Billing Follow-Ups",
    subtitle: "Billing cohorts, batch WhatsApp outreach & POS CSV sync",
    icon: BellRing,
  },
  {
    index: "06",
    href: "/reviews",
    label: "Google Review Studio",
    subtitle: "Live QR generator, printable tent cards & outreach tracker",
    icon: QrCode,
  },
] as const;

export function SlideBarMenu({
  branchName = "TONI&GUY Flagship Atelier",
  dueCount,
  triggerVariant = "light",
}: SlideBarMenuProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* Stylish Slide-Bar Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open Studio Slide Menu"
        aria-expanded={open}
        className={
          triggerVariant === "light"
            ? "luxury-card-sheen inline-flex items-center gap-2 rounded-xl border border-[#c59642]/45 bg-white/95 px-3.5 py-2 text-xs font-semibold text-[#1a1510] shadow-sm transition hover:border-[#b8862f] hover:bg-[#fffaf0]"
            : "luxury-card-sheen inline-flex items-center gap-2 rounded-xl border border-[#e7be75]/45 bg-[#fbf8f2] px-3.5 py-2 text-xs font-semibold text-[#1a1510] shadow-md transition hover:bg-white"
        }
      >
        <Menu className="h-4 w-4 text-[#a87520]" />
        <span>Menu</span>
        <span className="rounded-full bg-[#f5e7cd] px-2 py-0.5 text-[10px] font-bold text-[#7d5413]">
          6 Pages
        </span>
      </button>

      {mounted &&
        createPortal(
          <>
            {/* Dimmed Atmospheric Backdrop */}
            {open && (
              <div
                onClick={() => setOpen(false)}
                className="fixed inset-0 z-50 bg-[#1a1510]/45 backdrop-blur-sm transition-opacity"
                aria-hidden="true"
              />
            )}

            {/* Premium Stylish Light Slide-Bar Drawer */}
            <aside
              aria-label="Studio Pages Slide Bar"
              className={`fixed top-0 bottom-0 left-0 z-50 flex w-[calc(100vw-2rem)] max-w-md flex-col border-r border-[#c59642]/35 bg-gradient-to-b from-[#fffdf9] via-[#fbf6ec] to-[#f4ead9] text-[#1a1510] shadow-[24px_0_70px_-15px_rgba(90,62,20,0.35)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                open ? "translate-x-0" : "-translate-x-full pointer-events-none"
              }`}
            >
              {/* Subtle Light Grid Overlay */}
              <div className="pointer-events-none absolute inset-0 atelier-light-grid-bg opacity-65" />

              {/* Drawer Header */}
              <div className="relative flex items-center justify-between border-b border-[#c59642]/20 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#d9ac5b] to-[#a67625] text-xs font-black tracking-tighter text-white shadow">
                    T&amp;G
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.22em] text-[#9b6b1e] uppercase">
                      Paulsons Beauty &amp; Fashion
                    </p>
                    <h2 className="font-serif text-lg font-semibold text-[#1a1510]">
                      {branchName}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Studio Slide Menu"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#c59642]/30 bg-white/85 text-[#5c4e3e] shadow-sm transition hover:border-[#b8862f] hover:text-[#1a1510]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable Pages Navigation */}
              <div className="relative flex-1 space-y-5 overflow-y-auto px-5 py-5">
                <div>
                  <p className="mb-3 px-1 text-[10px] font-semibold tracking-[0.22em] text-[#8a5d16] uppercase">
                    All Studio Pages · Select Destination
                  </p>
                  <nav className="space-y-2.5">
                    {MENU_PAGES.map((item, i) => {
                      const Icon = item.icon;
                      const active = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpen(false)}
                          style={{ animationDelay: open ? `${i * 55}ms` : "0ms" }}
                          className={`luxury-card-sheen group relative flex items-start gap-3.5 rounded-2xl border p-3.5 transition-all duration-200 ${
                            open ? "motigraphic-traverse" : ""
                          } ${
                            active
                              ? "border-[#b8862f] border-l-4 bg-gradient-to-r from-[#f7ebd3] via-white to-[#fffdf9] shadow-md shadow-amber-900/10"
                              : "border-[#c59642]/20 bg-white/80 hover:-translate-y-0.5 hover:border-[#b8862f]/70 hover:bg-white hover:shadow-sm"
                          }`}
                        >
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
                              active
                                ? "border-[#b8862f]/40 bg-gradient-to-br from-[#c9963c] to-[#9b6b1e] text-white shadow-sm"
                                : "border-[#c59642]/25 bg-[#faf2e3] text-[#9b6b1e] group-hover:bg-[#f4e4c7]"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="font-serif text-sm font-semibold text-[#b8862f]">
                                  {item.index}
                                </span>
                                <span className="text-sm font-semibold text-[#1a1510]">
                                  {item.label}
                                </span>
                              </div>

                              {item.href === "/follow-ups" &&
                              typeof dueCount === "number" ? (
                                <span className="rounded-full bg-[#b8862f] px-2 py-0.5 text-[10px] font-bold text-white">
                                  {dueCount} due
                                </span>
                              ) : active ? (
                                <span className="rounded-full bg-[#1a1510] px-2 py-0.5 text-[9px] font-semibold tracking-wider text-[#f7e7c7] uppercase">
                                  Active
                                </span>
                              ) : (
                                <ArrowRight className="h-3.5 w-3.5 text-[#9b6b1e] opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                              )}
                            </div>

                            <p className="mt-0.5 text-[11px] leading-snug text-[#615344]">
                              {item.subtitle}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </nav>
                </div>

                {/* Direct 3D Zone Quick Jumps */}
                <div className="rounded-2xl border border-[#c59642]/25 bg-white/75 p-4">
                  <p className="mb-2.5 text-[10px] font-semibold tracking-[0.2em] text-[#8a5d16] uppercase">
                    Direct 3D Interior Zone Jumps
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SALON_ZONES.map((z) => (
                      <Link
                        key={z.id}
                        href={`/experience?zone=${z.id}`}
                        onClick={() => setOpen(false)}
                        className="rounded-xl border border-[#c59642]/20 bg-[#fcfaf5] px-2.5 py-2 text-[11px] font-medium text-[#4f4337] transition hover:border-[#b8862f] hover:bg-[#f7ead1] hover:text-[#1a1510]"
                      >
                        0{z.order}. {z.title.split("&")[0].trim()}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {/* Drawer Footer */}
              <div className="relative flex flex-wrap items-center justify-between gap-2 border-t border-[#c59642]/20 bg-white/70 px-5 py-3.5 text-xs">
                <div className="flex items-center gap-1 text-[#b8862f]">
                  <Star className="h-3.5 w-3.5 fill-[#d49d39] text-[#d49d39]" />
                  <span className="text-[11px] font-semibold text-[#5c4e3e]">
                    Google Place Verified
                  </span>
                </div>
                <a
                  href={GOOGLE_REVIEW_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#1a1510] px-3 py-1.5 text-[11px] font-semibold text-[#fbf8f2] transition hover:bg-[#8a5d16]"
                >
                  Write Review
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </aside>
          </>,
          document.body
        )}
    </>
  );
}
