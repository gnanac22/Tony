"use client";

import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  CheckCircle2,
  Search,
  Sparkles,
  View,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { SERVICE_CATALOG } from "@/lib/constants";
import { formatCurrency } from "@/lib/followUpEngine";
import {
  DETAN_AND_THREADING_ITEMS,
  MANICURE_PEDICURE_ITEMS,
  NAIL_EXTENSION_ITEMS,
  PAULSONS_HERITAGE,
  REFLEXOLOGY_ITEMS,
  SCRUBS_AND_MASSAGES,
  SKINCARE_ITEMS,
  type TariffItem,
  WAXING_TARIFF_ROWS,
} from "@/lib/treatmentsCatalog";

type TariffTab =
  | "all"
  | "hair"
  | "spa"
  | "skincare"
  | "nails"
  | "detan"
  | "waxing";

export function TreatmentsCatalogClient({
  currencySymbol = "₹",
}: {
  currencySymbol?: string;
}) {
  const [tab, setTab] = useState<TariffTab>("all");
  const [search, setSearch] = useState("");
  const [skinConcern, setSkinConcern] = useState<string>("all");
  const [skinBrand, setSkinBrand] = useState<string>("all");

  const q = search.trim().toLowerCase();

  const matchesSearch = (text: string) =>
    !q || text.toLowerCase().includes(q);

  const filteredHair = useMemo(
    () =>
      SERVICE_CATALOG.slice(0, 9).filter((s) =>
        matchesSearch(`${s.serviceName} ${s.category} ${s.description}`)
      ),
    [q]
  );

  const filteredSpa = useMemo(
    () =>
      [...REFLEXOLOGY_ITEMS, ...SCRUBS_AND_MASSAGES].filter((s) =>
        matchesSearch(`${s.name} ${s.brand ?? ""} ${s.note ?? ""}`)
      ),
    [q]
  );

  const filteredSkincare = useMemo(
    () =>
      SKINCARE_ITEMS.filter((s) => {
        if (skinConcern !== "all" && s.skinConcern !== skinConcern) return false;
        if (skinBrand !== "all" && s.brand !== skinBrand) return false;
        return matchesSearch(
          `${s.name} ${s.brand ?? ""} ${s.skinConcern ?? ""} ${s.note ?? ""}`
        );
      }),
    [q, skinConcern, skinBrand]
  );

  const filteredManiPedi = useMemo(
    () =>
      MANICURE_PEDICURE_ITEMS.filter((s) =>
        matchesSearch(`${s.name} ${s.note ?? ""}`)
      ),
    [q]
  );

  const filteredExtensions = useMemo(
    () => NAIL_EXTENSION_ITEMS.filter((s) => matchesSearch(s.name)),
    [q]
  );

  const filteredDetan = useMemo(
    () => DETAN_AND_THREADING_ITEMS.detan.filter((s) => matchesSearch(s.name)),
    [q]
  );

  const filteredThreading = useMemo(
    () =>
      DETAN_AND_THREADING_ITEMS.threading.filter((s) => matchesSearch(s.name)),
    [q]
  );

  const filteredWaxing = useMemo(
    () => WAXING_TARIFF_ROWS.filter((r) => matchesSearch(r.area)),
    [q]
  );

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
      {/* Heritage & Tariff Banner */}
      <section className="rounded-3xl border border-amber-300/25 bg-gradient-to-br from-[#17130e] via-[#0e0c0a] to-[#080706] p-7">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-400/10 px-3 py-1 text-[11px] font-semibold tracking-[0.2em] text-amber-300 uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              {PAULSONS_HERITAGE.company} · Est. {PAULSONS_HERITAGE.launchYear}
            </span>
            <h1 className="font-serif text-3xl font-semibold text-white sm:text-5xl">
              Official Treatments &amp; Tariffs Menu
            </h1>
            <p className="text-sm leading-relaxed text-stone-300">
              {PAULSONS_HERITAGE.summary}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/follow-ups"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-semibold text-stone-950 transition hover:bg-amber-300"
            >
              <BellRing className="h-4 w-4" />
              Bill &amp; Schedule Follow-Up
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/experience"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-300/35 bg-white/5 px-4 py-2.5 text-xs font-semibold text-amber-100 transition hover:bg-amber-400/15"
            >
              <View className="h-4 w-4 text-amber-300" />
              Explore Treatment Suites in 3D
            </Link>
          </div>
        </div>

        {/* Caution & Policies Strip */}
        <div className="mt-6 grid gap-4 border-t border-white/10 pt-5 md:grid-cols-2">
          <div className="rounded-2xl border border-amber-400/20 bg-black/40 p-4 text-xs">
            <p className="mb-2 flex items-center gap-1.5 font-semibold text-amber-300 uppercase tracking-wider text-[11px]">
              <AlertTriangle className="h-3.5 w-3.5" />
              Medical Caution Notice
            </p>
            <p className="mb-2 text-stone-400">
              Spa &amp; massage therapies are not recommended during:{" "}
              <strong className="text-stone-200">
                {PAULSONS_HERITAGE.cautionList.join(" · ")}
              </strong>
              . Please inform reception if under medication.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-black/40 p-4 text-xs">
            <p className="mb-2 text-[11px] font-semibold tracking-wider text-amber-300 uppercase">
              Studio Service Policies
            </p>
            <ul className="grid gap-1 text-stone-300 sm:grid-cols-2">
              {PAULSONS_HERITAGE.policies.map((pol) => (
                <li key={pol} className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{pol}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Search & Category Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#110f0d] p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["all", "All Menus"],
              ["hair", "Hair & Head Spa"],
              ["spa", "Reflexology & Massages"],
              ["skincare", "Skin Care Facials"],
              ["nails", "Manicure, Pedicure & Nails"],
              ["detan", "De-Tan & Threading"],
              ["waxing", "Waxing Matrix"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                tab === id
                  ? "bg-amber-400 text-stone-950"
                  : "bg-white/5 text-stone-300 hover:bg-white/10"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search treatment, brand, or area..."
            className="w-full rounded-xl border border-white/10 bg-black/50 py-2 pr-3 pl-9 text-xs text-white placeholder:text-stone-500 focus:border-amber-300/60 focus:outline-none"
          />
        </div>
      </div>

      {/* SECTION: SIGNATURE HAIR & HEAD SPA */}
      {(tab === "all" || tab === "hair") && filteredHair.length > 0 && (
        <section className="space-y-4">
          <SectionHeader
            title="TONI&GUY Signature Hair, Color & Head Spa"
            subtitle="Flagship runway cuts, Creative Director balayage, keratin smoothing, and Japanese head spa"
            zoneHref="/experience?zone=styling"
          />
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {filteredHair.map((svc) => (
              <div
                key={svc.serviceName}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#110f0d] p-4"
              >
                <div>
                  <span className="text-[10px] font-semibold tracking-wider text-amber-300 uppercase">
                    {svc.category}
                  </span>
                  <h3 className="mt-1 text-sm font-semibold text-white">
                    {svc.serviceName}
                  </h3>
                  <p className="mt-1 text-xs text-stone-400">{svc.description}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                  <span className="font-semibold text-amber-300">
                    {formatCurrency(svc.amount, currencySymbol)} · {svc.cycleDays}d cycle
                  </span>
                  <Link
                    href={`/experience?zone=${svc.zoneId}`}
                    className="text-stone-300 hover:text-amber-200"
                  >
                    View 3D →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION: REFLEXOLOGY, SCRUBS & CHAKRA MASSAGES */}
      {(tab === "all" || tab === "spa") && filteredSpa.length > 0 && (
        <section className="space-y-4">
          <SectionHeader
            title="Reflexology, Scrubs & Chakra Body Therapies"
            subtitle="Includes 15 minutes steam after massages · Head oil massages include hair wash & blast dry"
            zoneHref="/experience?zone=head-spa"
          />
          <div className="grid gap-3 md:grid-cols-2">
            {filteredSpa.map((item) => (
              <TariffCard key={item.name} item={item} currencySymbol={currencySymbol} />
            ))}
          </div>
        </section>
      )}

      {/* SECTION: SKIN CARE (JEANNOT CEUTICALS, LOTUS, BRILLARE) */}
      {(tab === "all" || tab === "skincare") && (
        <section className="space-y-4">
          <SectionHeader
            title="Clinical & Botanical Skin Care Facials"
            subtitle="Featuring Jeannot Ceuticals (Barcelona), Lotus Professional, and Brillare Professional"
            zoneHref="/experience?zone=vip-suite"
          />

          <div className="flex flex-wrap gap-2">
            <select
              value={skinConcern}
              onChange={(e) => setSkinConcern(e.target.value)}
              className="rounded-xl border border-white/15 bg-[#12100e] px-3 py-2 text-xs text-stone-200"
            >
              <option value="all">All Skin Concerns</option>
              <option value="Dry & Dehydrated">Dry &amp; Dehydrated Skin</option>
              <option value="Oily & Acne">Oily Skin &amp; Acne</option>
              <option value="Ageing Skin">Ageing Skin (Premature Ageing)</option>
              <option value="Sensitive & Sensitised">Sensitive &amp; Sensitised Skin</option>
            </select>

            <select
              value={skinBrand}
              onChange={(e) => setSkinBrand(e.target.value)}
              className="rounded-xl border border-white/15 bg-[#12100e] px-3 py-2 text-xs text-stone-200"
            >
              <option value="all">All Brands</option>
              <option value="Jeannot Ceuticals">Jeannot Ceuticals</option>
              <option value="Brillare">Brillare Professional</option>
              <option value="Lotus Professional">Lotus Professional</option>
            </select>
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {filteredSkincare.map((item, idx) => (
              <TariffCard
                key={`${item.name}-${item.skinConcern}-${idx}`}
                item={item}
                currencySymbol={currencySymbol}
              />
            ))}
          </div>
        </section>
      )}

      {/* SECTION: MANICURE, PEDICURE & NAIL EXTENSIONS */}
      {(tab === "all" || tab === "nails") && (
        <section className="space-y-6">
          <SectionHeader
            title="Manicure, Pedicure & Nail Extensions"
            subtitle="Includes updated Ice Cream Luxury Manicure (₹1,500), Candle rituals (₹2,000), and Gel/Acrylic extensions"
            zoneHref="/experience?zone=styling"
          />

          {filteredManiPedi.length > 0 && (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {filteredManiPedi.map((item) => (
                <TariffCard
                  key={item.name}
                  item={item}
                  currencySymbol={currencySymbol}
                />
              ))}
            </div>
          )}

          {filteredExtensions.length > 0 && (
            <div className="rounded-2xl border border-white/10 bg-[#110f0d] p-5">
              <p className="mb-3 text-xs font-semibold tracking-wider text-amber-300 uppercase">
                Nail Extensions &amp; Art Tariff
              </p>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {filteredExtensions.map((ext) => (
                  <div
                    key={ext.name}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-black/35 px-3.5 py-2.5 text-xs"
                  >
                    <span className="text-stone-200">{ext.name}</span>
                    <span className="font-semibold text-amber-300">
                      {ext.price !== null
                        ? formatCurrency(ext.price, currencySymbol)
                        : "—"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* SECTION: DE-TAN & THREADING */}
      {(tab === "all" || tab === "detan") && (
        <section className="space-y-4">
          <SectionHeader
            title="De-Tan & Precision Threading"
            subtitle="Full-body de-tan zoning and facial contour threading tariffs"
            zoneHref="/experience?zone=vip-suite"
          />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#110f0d] p-5">
              <p className="mb-3 text-xs font-semibold tracking-wider text-amber-300 uppercase">
                De-Tan Menu
              </p>
              <div className="space-y-2">
                {filteredDetan.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-black/35 px-3.5 py-2 text-xs"
                  >
                    <span className="text-stone-200">{item.name.replace("De-Tan · ", "")}</span>
                    <span className="font-semibold text-amber-300">
                      {item.price !== null ? formatCurrency(item.price, currencySymbol) : "—"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#110f0d] p-5">
              <p className="mb-3 text-xs font-semibold tracking-wider text-amber-300 uppercase">
                Threading Menu
              </p>
              <div className="space-y-2">
                {filteredThreading.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-black/35 px-3.5 py-2 text-xs"
                  >
                    <span className="text-stone-200">
                      {item.name.replace("Threading · ", "")}
                    </span>
                    <span className="font-semibold text-amber-300">
                      {item.price !== null
                        ? formatCurrency(item.price, currencySymbol)
                        : "On Request"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION: 4-TIER WAXING MATRIX */}
      {(tab === "all" || tab === "waxing") && filteredWaxing.length > 0 && (
        <section className="space-y-4">
          <SectionHeader
            title="Waxing Tariff Matrix"
            subtitle="Men's Waxing 25% Extra · Government taxes applicable · Updated outlet pricing included"
            zoneHref="/experience?zone=vip-suite"
          />
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#110f0d]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-amber-300/20 bg-black/40 text-[11px] font-semibold tracking-wider text-amber-300 uppercase">
                <tr>
                  <th className="px-4 py-3">Area</th>
                  <th className="px-4 py-3">Premium Wax</th>
                  <th className="px-4 py-3">Brazilian Wax</th>
                  <th className="px-4 py-3">Luxury Wax</th>
                  <th className="px-4 py-3">Luxury Brazilian Wax</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredWaxing.map((row) => (
                  <tr key={row.area} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-2.5 font-medium text-stone-100">
                      {row.area}
                    </td>
                    <td className="px-4 py-2.5 text-amber-200">
                      {row.premium ? formatCurrency(row.premium, currencySymbol) : "—"}
                    </td>
                    <td className="px-4 py-2.5 text-amber-200">
                      {row.brazilian ? formatCurrency(row.brazilian, currencySymbol) : "—"}
                    </td>
                    <td className="px-4 py-2.5 text-amber-200">
                      {row.luxury ? formatCurrency(row.luxury, currencySymbol) : "—"}
                    </td>
                    <td className="px-4 py-2.5 text-amber-200">
                      {row.luxuryBrazilian
                        ? formatCurrency(row.luxuryBrazilian, currencySymbol)
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}

function SectionHeader({
  title,
  subtitle,
  zoneHref,
}: {
  title: string;
  subtitle: string;
  zoneHref: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-white">{title}</h2>
        <p className="text-xs text-stone-400">{subtitle}</p>
      </div>
      <Link
        href={zoneHref}
        className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:underline"
      >
        Inspect Treatment Zone in 3D →
      </Link>
    </div>
  );
}

function TariffCard({
  item,
  currencySymbol,
}: {
  item: TariffItem;
  currencySymbol: string;
}) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#110f0d] p-4">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px]">
          <span className="font-semibold tracking-wider text-amber-300 uppercase">
            {item.brand ?? "Signature"}
          </span>
          {item.skinConcern && (
            <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-stone-300">
              {item.skinConcern}
            </span>
          )}
        </div>
        <h3 className="mt-1 text-sm font-semibold text-white">{item.name}</h3>
        {item.note && (
          <p className="mt-1 text-xs leading-relaxed text-stone-400">
            {item.note}
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-amber-300">
            {item.duration ? `${item.duration}: ` : ""}
            {item.price !== null
              ? formatCurrency(item.price, currencySymbol)
              : "Consult"}
          </span>
          {item.secondaryPrice && (
            <span className="text-stone-300">
              · {item.secondaryDuration}:{" "}
              <strong className="text-amber-200">
                {formatCurrency(item.secondaryPrice, currencySymbol)}
              </strong>
            </span>
          )}
        </div>
        <span className="text-[11px] text-emerald-300">
          {item.cycleDays}d follow-up
        </span>
      </div>
    </div>
  );
}
