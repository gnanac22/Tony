"use client";

import {
  BarChart3,
  CalendarCheck,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Mail,
  MessageCircle,
  Play,
  Plus,
  QrCode,
  Receipt,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Upload,
  UserPlus,
  View,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  GOOGLE_REVIEW_URL,
  SERVICE_CATALOG,
} from "@/lib/constants";
import {
  exportBillingsToCSV,
  parseBillingCSV,
  SAMPLE_BILLING_CSV,
} from "@/lib/csvUtils";
import {
  buildMailtoHref,
  buildPersonalizedFollowUpMessage,
  buildWhatsAppHref,
  computeFollowUpSummaries,
  computeMonthlyCohorts,
  formatCurrency,
  formatDisplayDate,
} from "@/lib/followUpEngine";
import type {
  BillingLineItem,
  BillingRecord,
  ClientFollowUpSummary,
  ClientRecord,
  FollowUpChannel,
  FollowUpLog,
  FollowUpUrgency,
  LoyaltyTier,
  ReviewStatus,
  SalonDatabase,
  SalonZoneId,
  StylistTier,
} from "@/lib/types";
import { SALON_ZONES } from "@/lib/zonesBlueprint";

interface FollowUpWorkspaceProps {
  db: SalonDatabase;
  onPersistAction: (payload: Record<string, unknown>) => Promise<void>;
  onFlyToZone: (zoneId: SalonZoneId) => void;
  onOpenReviewStudio: () => void;
  onCloseTo3D: () => void;
  standalone?: boolean;
}

const URGENCY_BADGES: Record<
  FollowUpUrgency,
  { label: string; className: string }
> = {
  overdue: {
    label: "Overdue",
    className: "border-rose-400/40 bg-rose-500/15 text-rose-200",
  },
  "due-now": {
    label: "Due Now",
    className: "border-amber-400/50 bg-amber-400/20 text-amber-200",
  },
  "due-this-month": {
    label: "Due This Month",
    className: "border-sky-400/40 bg-sky-500/15 text-sky-200",
  },
  upcoming: {
    label: "Upcoming",
    className: "border-stone-500/40 bg-stone-500/15 text-stone-300",
  },
  booked: {
    label: "Rebooked",
    className: "border-emerald-400/40 bg-emerald-500/15 text-emerald-200",
  },
};

export function FollowUpWorkspace({
  db,
  onPersistAction,
  onFlyToZone,
  onOpenReviewStudio,
  onCloseTo3D,
  standalone = false,
}: FollowUpWorkspaceProps) {
  const summaries = useMemo(() => computeFollowUpSummaries(db, "2026-11-27"), [db]);
  const cohorts = useMemo(
    () => computeMonthlyCohorts(db, summaries),
    [db, summaries]
  );

  const [selectedMonth, setSelectedMonth] = useState<string>("all");
  const [urgencyFilter, setUrgencyFilter] = useState<FollowUpUrgency | "all">("all");
  const [reviewFilter, setReviewFilter] = useState<ReviewStatus | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<string>(
    summaries[0]?.client.id ?? ""
  );

  // Composer state
  const [channel, setChannel] = useState<FollowUpChannel>("WhatsApp");
  const [includeReviewLink, setIncludeReviewLink] = useState(true);
  const [offerText, setOfferText] = useState(
    "a complimentary Smartbond Gloss Ritual"
  );
  const [customDraft, setCustomDraft] = useState<string | null>(null);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [bookedDateInput, setBookedDateInput] = useState("2026-12-03");
  const [busy, setBusy] = useState(false);

  // Modals & Batch Campaign
  const [showAddBillModal, setShowAddBillModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAnalyticsPanel, setShowAnalyticsPanel] = useState(true);
  const [batchActive, setBatchActive] = useState(false);
  const [batchSentIds, setBatchSentIds] = useState<string[]>([]);

  const dueCampaignList = useMemo(
    () =>
      summaries.filter(
        (s) =>
          s.urgency === "overdue" ||
          s.urgency === "due-now" ||
          s.urgency === "due-this-month"
      ),
    [summaries]
  );

  const zoneRevenueStats = useMemo(() => {
    const bills =
      selectedMonth === "all"
        ? db.billings
        : db.billings.filter((b) => b.billingDate.startsWith(selectedMonth));
    const map = new Map<SalonZoneId, number>();
    for (const b of bills) {
      for (const item of b.items) {
        map.set(item.zoneId, (map.get(item.zoneId) ?? 0) + item.amount);
      }
    }
    const rows = SALON_ZONES.filter((z) => z.id !== "overview").map((z) => ({
      zoneId: z.id,
      title: z.title.split("&")[0].trim(),
      amount: map.get(z.id) ?? 0,
    }));
    const max = Math.max(1, ...rows.map((r) => r.amount));
    return rows.map((r) => ({ ...r, pct: Math.round((r.amount / max) * 100) }));
  }, [db.billings, selectedMonth]);

  const filteredSummaries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return summaries.filter((s) => {
      if (selectedMonth !== "all" && s.billingMonthKey !== selectedMonth) {
        return false;
      }
      if (urgencyFilter !== "all" && s.urgency !== urgencyFilter) {
        return false;
      }
      if (reviewFilter !== "all" && s.client.reviewStatus !== reviewFilter) {
        return false;
      }
      if (q) {
        const hay = `${s.client.name} ${s.client.phone} ${s.latestBilling.invoiceNumber} ${s.latestBilling.stylistName} ${s.primaryService.serviceName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [summaries, selectedMonth, urgencyFilter, reviewFilter, searchQuery]);

  const activeSummary: ClientFollowUpSummary | undefined = useMemo(() => {
    return (
      filteredSummaries.find((s) => s.client.id === selectedClientId) ??
      filteredSummaries[0]
    );
  }, [filteredSummaries, selectedClientId]);

  const generatedMessage = useMemo(() => {
    if (!activeSummary) return "";
    return buildPersonalizedFollowUpMessage(activeSummary, {
      branchName: db.settings.branchName,
      senderName: db.settings.whatsappSenderName,
      currencySymbol: db.settings.currencySymbol,
      includeReviewLink,
      offerText: offerText.trim() || undefined,
    });
  }, [activeSummary, db.settings, includeReviewLink, offerText]);

  const effectiveMessage = customDraft ?? generatedMessage;

  // KPI metrics
  const kpis = useMemo(() => {
    const billsInScope =
      selectedMonth === "all"
        ? db.billings
        : db.billings.filter((b) => b.billingDate.startsWith(selectedMonth));
    const totalBilled = billsInScope.reduce((sum, b) => sum + b.totalAmount, 0);
    const dueQueue = summaries.filter(
      (s) =>
        s.urgency === "overdue" ||
        s.urgency === "due-now" ||
        s.urgency === "due-this-month"
    );
    const revenueAtStake = dueQueue.reduce(
      (sum, s) => sum + s.latestBilling.totalAmount,
      0
    );
    const reviewedCount = db.clients.filter(
      (c) => c.reviewStatus === "Reviewed"
    ).length;
    const linkSentCount = db.clients.filter(
      (c) => c.reviewStatus === "Link Sent"
    ).length;
    return {
      totalBilled,
      invoiceCount: billsInScope.length,
      dueCount: dueQueue.length,
      overdueCount: summaries.filter((s) => s.urgency === "overdue").length,
      revenueAtStake,
      reviewedCount,
      linkSentCount,
      totalClients: db.clients.length,
    };
  }, [db, summaries, selectedMonth]);

  const handleLogFollowUp = async (markBooked: boolean) => {
    if (!activeSummary) return;
    setBusy(true);
    try {
      const log: FollowUpLog = {
        id: `log-${Date.now()}`,
        clientId: activeSummary.client.id,
        billingId: activeSummary.latestBilling.id,
        sentAt: new Date().toISOString().slice(0, 16).replace("T", " "),
        channel,
        outcome: markBooked
          ? "Booked Revisit"
          : includeReviewLink
            ? "Review Link Shared"
            : "Sent - Awaiting Reply",
        includedReviewLink: includeReviewLink,
        messagePreview: effectiveMessage.slice(0, 120) + "...",
      };

      const nextReviewStatus: ReviewStatus | undefined =
        includeReviewLink && activeSummary.client.reviewStatus === "Not Requested"
          ? "Link Sent"
          : undefined;

      await onPersistAction({
        action: "log_followup",
        log,
        markBooked,
        bookedNextDate: markBooked ? bookedDateInput : undefined,
        updateReviewStatus: nextReviewStatus,
      });
      setCustomDraft(null);
      if (batchActive) {
        setBatchSentIds((prev) =>
          prev.includes(activeSummary.client.id)
            ? prev
            : [...prev, activeSummary.client.id]
        );
        const remaining = dueCampaignList.filter(
          (d) =>
            d.client.id !== activeSummary.client.id &&
            !batchSentIds.includes(d.client.id)
        );
        if (remaining.length > 0) {
          setSelectedClientId(remaining[0].client.id);
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleExportCSV = () => {
    const csv = exportBillingsToCSV(db);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `toni-and-guy-billings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const cur = db.settings.currencySymbol;

  return (
    <div
      className={
        standalone
          ? "flex min-h-[calc(100vh-65px)] flex-col bg-[#080706] text-stone-100"
          : "fixed inset-0 z-40 flex flex-col bg-[#080706]/95 text-stone-100 backdrop-blur-2xl"
      }
    >
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-300/20 px-6 py-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-amber-300/40 bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.2em] text-amber-300 uppercase">
              Monthly Billing Retention OS
            </span>
            <span className="text-xs text-stone-400">
              {db.settings.branchName}
            </span>
          </div>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-white">
            Previous Billings &amp; Monthly Client Follow-Up Engine
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !batchActive;
              setBatchActive(next);
              if (next && dueCampaignList.length > 0) {
                setSelectedClientId(dueCampaignList[0].client.id);
                setCustomDraft(null);
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              batchActive
                ? "bg-emerald-400 text-stone-950"
                : "border border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
            }`}
          >
            <Play className="h-3.5 w-3.5" />
            {batchActive ? "Batch Mode Active" : `Start Monthly Batch (${dueCampaignList.length})`}
          </button>
          <button
            type="button"
            onClick={() => setShowAnalyticsPanel((s) => !s)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
              showAnalyticsPanel
                ? "border-amber-300/40 bg-amber-400/15 text-amber-200"
                : "border-white/15 bg-white/5 text-stone-300"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Zone Revenue
          </button>
          <button
            type="button"
            onClick={() => setShowAddBillModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-semibold text-stone-950 transition hover:bg-amber-300"
          >
            <Plus className="h-4 w-4" />
            Add Billing Invoice
          </button>
          <button
            type="button"
            onClick={() => setShowImportModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/30 bg-white/5 px-3 py-2 text-xs font-medium text-amber-100 transition hover:bg-white/10"
          >
            <Upload className="h-3.5 w-3.5" />
            Import CSV
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-stone-200 transition hover:bg-white/10"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onOpenReviewStudio}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/30 bg-amber-400/10 px-3 py-2 text-xs font-medium text-amber-200 transition hover:bg-amber-400/20"
          >
            <QrCode className="h-3.5 w-3.5" />
            Google Review QR
          </button>
          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-stone-300 transition hover:bg-white/10"
          >
            Studio Settings
          </button>
          <button
            type="button"
            onClick={onCloseTo3D}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:border-amber-300/50"
          >
            <View className="h-3.5 w-3.5 text-amber-300" />
            Back to 3D Interior
          </button>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-6 py-5">
        <div className="mx-auto max-w-[1440px] space-y-5">
          {/* KPI Command Row */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-[#12100e] p-4">
              <p className="text-[11px] font-medium tracking-wider text-stone-400 uppercase">
                {selectedMonth === "all" ? "Total Tracked Billings" : "Month Billed Revenue"}
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-white">
                {formatCurrency(kpis.totalBilled, cur)}
              </p>
              <p className="mt-1 text-xs text-stone-400">
                Across {kpis.invoiceCount} invoices · {kpis.totalClients} active clients
              </p>
            </div>

            <div className="rounded-2xl border border-amber-300/25 bg-gradient-to-br from-amber-400/10 to-[#12100e] p-4">
              <p className="text-[11px] font-medium tracking-wider text-amber-300 uppercase">
                Monthly Follow-Up Queue
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-white">
                {kpis.dueCount} Guests Due
              </p>
              <p className="mt-1 text-xs text-amber-200/80">
                {kpis.overdueCount} overdue past service maintenance window
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#12100e] p-4">
              <p className="text-[11px] font-medium tracking-wider text-stone-400 uppercase">
                Retention Value at Stake
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-emerald-300">
                {formatCurrency(kpis.revenueAtStake, cur)}
              </p>
              <p className="mt-1 text-xs text-stone-400">
                Prior invoice spend of guests ready for monthly rebooking
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#12100e] p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium tracking-wider text-stone-400 uppercase">
                  Google Review Funnel
                </p>
                <a
                  href={GOOGLE_REVIEW_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-amber-300 hover:underline"
                >
                  Open Link
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <p className="mt-1.5 text-2xl font-semibold text-white">
                {kpis.reviewedCount} Reviewed · {kpis.linkSentCount} Invited
              </p>
              <p className="mt-1 text-xs text-stone-400">
                Place ID: <span className="font-mono text-stone-300">{db.settings.googlePlaceId}</span>
              </p>
            </div>
          </div>

          {/* Monthly Cohort Selector */}
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedMonth("all")}
              className={`shrink-0 rounded-2xl border px-4 py-2.5 text-left transition ${
                selectedMonth === "all"
                  ? "border-amber-300 bg-amber-400/15 text-white"
                  : "border-white/10 bg-[#12100e] text-stone-300 hover:border-amber-300/40"
              }`}
            >
              <p className="text-[11px] font-semibold tracking-wider uppercase">
                All Billing Months
              </p>
              <p className="mt-0.5 text-sm font-semibold">
                {db.billings.length} Invoices
              </p>
            </button>
            {cohorts.map((cohort) => {
              const active = selectedMonth === cohort.monthKey;
              return (
                <button
                  key={cohort.monthKey}
                  type="button"
                  onClick={() => setSelectedMonth(cohort.monthKey)}
                  className={`min-w-[180px] shrink-0 rounded-2xl border px-4 py-2.5 text-left transition ${
                    active
                      ? "border-amber-300 bg-amber-400/15 text-white"
                      : "border-white/10 bg-[#12100e] text-stone-300 hover:border-amber-300/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-amber-200">
                      {cohort.monthLabel}
                    </span>
                    <span className="text-[10px] text-stone-400">
                      {cohort.invoiceCount} bills
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm font-semibold text-white">
                    {formatCurrency(cohort.totalBilled, cur)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-stone-400">
                    {cohort.followUpsDueCount} due · {cohort.followUpsCompletedCount} engaged
                  </p>
                </button>
              );
            })}
          </div>

          {/* Batch Monthly Campaign Progress Bar */}
          {batchActive && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-xs">
              <div>
                <p className="font-semibold text-emerald-200">
                  Monthly Follow-Up Batch Queue · {batchSentIds.length} of{" "}
                  {dueCampaignList.length} contacted this session
                </p>
                <p className="text-[11px] text-stone-300">
                  Sending WhatsApp or clicking Mark Rebooked automatically logs and advances to the next due guest.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const idx = dueCampaignList.findIndex(
                      (d) => d.client.id === activeSummary?.client.id
                    );
                    const next =
                      dueCampaignList[(idx + 1) % Math.max(1, dueCampaignList.length)];
                    if (next) {
                      setSelectedClientId(next.client.id);
                      setCustomDraft(null);
                    }
                  }}
                  className="rounded-xl border border-emerald-300/40 bg-black/40 px-3 py-1.5 font-semibold text-emerald-200 hover:bg-emerald-500/20"
                >
                  Skip to Next Due Guest →
                </button>
                <button
                  type="button"
                  onClick={() => setBatchActive(false)}
                  className="rounded-xl px-2.5 py-1.5 text-stone-400 hover:text-white"
                >
                  Exit Batch
                </button>
              </div>
            </div>
          )}

          {/* Zone Revenue & Service Maintenance Cadence Breakdown */}
          {showAnalyticsPanel && (
            <div className="grid gap-4 rounded-2xl border border-white/10 bg-[#12100e] p-4 lg:grid-cols-[1.3fr_1fr]">
              <div>
                <p className="mb-2.5 text-[11px] font-semibold tracking-wider text-amber-200 uppercase">
                  Billed Revenue by 3D Salon Zone (Click to Fly in 3D)
                </p>
                <div className="space-y-2">
                  {zoneRevenueStats.map((zr) => (
                    <button
                      key={zr.zoneId}
                      type="button"
                      onClick={() => {
                        onFlyToZone(zr.zoneId);
                        onCloseTo3D();
                      }}
                      className="block w-full text-left group"
                    >
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-stone-200 group-hover:text-amber-300">
                          {zr.title}
                        </span>
                        <span className="font-semibold text-amber-300">
                          {formatCurrency(zr.amount, cur)}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-500"
                          style={{ width: `${Math.max(4, zr.pct)}%` }}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-black/35 p-3.5">
                <p className="mb-2 text-[11px] font-semibold tracking-wider text-amber-200 uppercase">
                  Automated Billing-to-Follow-Up Rules
                </p>
                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  {SERVICE_CATALOG.slice(0, 6).map((svc) => (
                    <div
                      key={svc.serviceName}
                      className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5"
                    >
                      <p className="truncate font-medium text-stone-200">
                        {svc.category}
                      </p>
                      <p className="text-amber-300">
                        Every {svc.cycleDays}d · {formatCurrency(svc.amount, cur)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Search & Filters */}
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-[#12100e] p-3">
            <div className="relative min-w-[230px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search guest, invoice #, service, or stylist..."
                className="w-full rounded-xl border border-white/10 bg-black/40 py-2 pr-3 pl-9 text-xs text-white placeholder:text-stone-500 focus:border-amber-300/60 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ["all", "All Status"],
                  ["overdue", "Overdue"],
                  ["due-now", "Due Now"],
                  ["due-this-month", "Due This Month"],
                  ["booked", "Rebooked"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setUrgencyFilter(val)}
                  className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition ${
                    urgencyFilter === val
                      ? "bg-amber-400 text-stone-950"
                      : "bg-white/5 text-stone-300 hover:bg-white/10"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <select
              value={reviewFilter}
              onChange={(e) => setReviewFilter(e.target.value as ReviewStatus | "all")}
              className="rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-stone-200 focus:border-amber-300/60 focus:outline-none"
            >
              <option value="all">All Review States</option>
              <option value="Not Requested">Review Not Requested</option>
              <option value="Link Sent">Review Link Sent</option>
              <option value="Reviewed">Reviewed on Google</option>
            </select>
          </div>

          {/* Main Split: Left Client Queue / Right Detail & Composer */}
          <div className="grid gap-5 lg:grid-cols-[1.05fr_1.25fr]">
            {/* Left Queue */}
            <div className="space-y-2.5">
              {filteredSummaries.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-[#12100e] p-8 text-center text-sm text-stone-400">
                  No guest billings match these filters.
                </div>
              ) : (
                filteredSummaries.map((s) => {
                  const selected = activeSummary?.client.id === s.client.id;
                  const badge = URGENCY_BADGES[s.urgency];
                  return (
                    <button
                      key={s.client.id}
                      type="button"
                      onClick={() => {
                        setSelectedClientId(s.client.id);
                        setCustomDraft(null);
                      }}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        selected
                          ? "border-amber-300 bg-amber-400/10 shadow-lg"
                          : "border-white/10 bg-[#12100e] hover:border-amber-300/35"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white">
                              {s.client.name}
                            </span>
                            <span className="rounded-full border border-amber-300/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-medium text-amber-200">
                              {s.client.loyaltyTier}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-stone-400">
                            {s.primaryService.serviceName} · {s.latestBilling.stylistName}
                          </p>
                        </div>

                        <div className="text-right">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${badge.className}`}
                          >
                            {badge.label}
                            {s.urgency === "overdue"
                              ? ` (${Math.abs(s.daysUntilDue)}d)`
                              : s.urgency === "due-now"
                                ? ` (${s.daysUntilDue}d)`
                                : ""}
                          </span>
                          <p className="mt-1 text-sm font-semibold text-amber-200">
                            {formatCurrency(s.latestBilling.totalAmount, cur)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[11px] text-stone-400">
                        <span>
                          Last Bill: {formatDisplayDate(s.latestBilling.billingDate)} (
                          {s.daysSinceBilling}d ago)
                        </span>
                        <span>
                          Review:{" "}
                          <strong
                            className={
                              s.client.reviewStatus === "Reviewed"
                                ? "text-emerald-300"
                                : s.client.reviewStatus === "Link Sent"
                                  ? "text-amber-300"
                                  : "text-stone-300"
                            }
                          >
                            {s.client.reviewStatus}
                          </strong>
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Right Inspector & Composer */}
            {activeSummary && (
              <div className="space-y-4 rounded-3xl border border-amber-300/20 bg-[#12100e] p-5">
                {/* Client Header */}
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-white">
                        {activeSummary.client.name}
                      </h3>
                      <span className="rounded-full border border-amber-300/40 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200">
                        {activeSummary.client.loyaltyTier}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-400">
                      {activeSummary.client.phone} · {activeSummary.client.email}
                    </p>
                    <p className="mt-1 text-xs text-stone-300">
                      {activeSummary.client.hairProfile}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-1.5">
                    <span className="text-[11px] text-stone-400">
                      Lifetime Spend ({activeSummary.totalVisits} visits)
                    </span>
                    <span className="text-lg font-semibold text-amber-300">
                      {formatCurrency(activeSummary.lifetimeSpend, cur)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onFlyToZone(activeSummary.primaryService.zoneId);
                        onCloseTo3D();
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-amber-300/35 bg-amber-400/10 px-2.5 py-1 text-[11px] font-medium text-amber-200 transition hover:bg-amber-400/20"
                    >
                      <View className="h-3 w-3" />
                      Inspect{" "}
                      {SALON_ZONES.find(
                        (z) => z.id === activeSummary.primaryService.zoneId
                      )?.title.split(" ")[0] ?? "Zone"}{" "}
                      in 3D
                    </button>
                  </div>
                </div>

                {/* Previous Billings Ledger */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h4 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-amber-200 uppercase">
                      <Receipt className="h-3.5 w-3.5" />
                      Previous Billings &amp; Maintenance Cycle
                    </h4>
                    <span className="text-[11px] text-stone-400">
                      Next Target: {formatDisplayDate(activeSummary.nextDueDate)} (
                      {activeSummary.latestBilling.recommendedCycleDays}d cycle)
                    </span>
                  </div>

                  <div className="space-y-2">
                    {[activeSummary.latestBilling, ...activeSummary.previousBillings].map(
                      (bill, idx) => (
                        <div
                          key={bill.id}
                          className={`rounded-xl border p-3 text-xs ${
                            idx === 0
                              ? "border-amber-300/30 bg-amber-400/[0.06]"
                              : "border-white/10 bg-black/30"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-white">
                              {bill.invoiceNumber} · {formatDisplayDate(bill.billingDate)}
                            </span>
                            <span className="font-semibold text-amber-300">
                              {formatCurrency(bill.totalAmount, cur)} ({bill.paymentMethod})
                            </span>
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {bill.items.map((item, i) => (
                              <span
                                key={i}
                                className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-stone-200"
                              >
                                {item.serviceName} ({formatCurrency(item.amount, cur)})
                              </span>
                            ))}
                          </div>
                          <p className="mt-1.5 text-[11px] text-stone-400">
                            Artist: {bill.stylistName} ({bill.stylistTier})
                            {bill.notes ? ` · ${bill.notes}` : ""}
                            {bill.bookedNextDate
                              ? ` · Rebooked for ${formatDisplayDate(bill.bookedNextDate)}`
                              : ""}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Personalized Monthly Follow-Up Composer */}
                <div className="rounded-2xl border border-amber-300/25 bg-black/40 p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h4 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-amber-200 uppercase">
                      <Sparkles className="h-3.5 w-3.5" />
                      Monthly Follow-Up &amp; Review Composer
                    </h4>
                    <div className="flex gap-1">
                      {(["WhatsApp", "SMS", "Email", "Call"] as const).map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          onClick={() => setChannel(ch)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                            channel === ch
                              ? "bg-amber-400 text-stone-950"
                              : "bg-white/5 text-stone-300 hover:bg-white/10"
                          }`}
                        >
                          {ch}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mb-3 grid gap-2.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] text-stone-400">
                        Loyalty Retention Perk
                      </label>
                      <select
                        value={offerText}
                        onChange={(e) => {
                          setOfferText(e.target.value);
                          setCustomDraft(null);
                        }}
                        className="w-full rounded-xl border border-white/10 bg-[#151311] px-2.5 py-1.5 text-xs text-stone-100 focus:border-amber-300/60 focus:outline-none"
                      >
                        <option value="a complimentary Smartbond Gloss Ritual">
                          Complimentary Smartbond Gloss Ritual
                        </option>
                        <option value="15% privilege on your Japanese Head Spa add-on">
                          15% Privilege on Head Spa Add-on
                        </option>
                        <option value="priority Creative Director weekend suite access">
                          Priority Creative Director Weekend Access
                        </option>
                        <option value="">No promo (Pure Care Check-In)</option>
                      </select>
                    </div>

                    <div className="flex items-end justify-between rounded-xl border border-white/10 bg-[#151311] px-3 py-2">
                      <div>
                        <p className="text-xs font-medium text-stone-100">
                          Embed Google Review URL
                        </p>
                        <p className="text-[10px] text-stone-400">
                          Place ID {db.settings.googlePlaceId.slice(0, 12)}...
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={includeReviewLink}
                        onChange={(e) => {
                          setIncludeReviewLink(e.target.checked);
                          setCustomDraft(null);
                        }}
                        className="h-4 w-4 accent-amber-400"
                      />
                    </div>
                  </div>

                  <textarea
                    rows={7}
                    value={effectiveMessage}
                    onChange={(e) => setCustomDraft(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#0b0a09] p-3 text-xs leading-relaxed text-stone-200 focus:border-amber-300/60 focus:outline-none"
                  />

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={buildWhatsAppHref(
                          activeSummary.client.phone,
                          effectiveMessage
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => void handleLogFollowUp(false)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-stone-950 transition hover:bg-emerald-400"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Send WhatsApp &amp; Log
                      </a>
                      <a
                        href={buildMailtoHref(
                          activeSummary.client.email,
                          `${db.settings.branchName} · Your Monthly Hair & Spa Check-In`,
                          effectiveMessage
                        )}
                        onClick={() => void handleLogFollowUp(false)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-stone-200 transition hover:bg-white/10"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Email
                      </a>
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(effectiveMessage);
                          setCopiedMsg(true);
                          setTimeout(() => setCopiedMsg(false), 1800);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-stone-200 transition hover:bg-white/10"
                      >
                        {copiedMsg ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedMsg ? "Copied" : "Copy"}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="date"
                        value={bookedDateInput}
                        onChange={(e) => setBookedDateInput(e.target.value)}
                        className="rounded-lg border border-white/15 bg-black/50 px-2 py-1.5 text-[11px] text-stone-200"
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleLogFollowUp(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-2 text-xs font-semibold text-stone-950 transition hover:bg-amber-300 disabled:opacity-50"
                      >
                        <CalendarCheck className="h-3.5 w-3.5" />
                        Mark Rebooked
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void onPersistAction({
                            action: "update_review_status",
                            clientId: activeSummary.client.id,
                            reviewStatus: "Reviewed",
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-amber-300/35 bg-amber-400/10 px-2.5 py-2 text-xs text-amber-200 transition hover:bg-amber-400/20"
                      >
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        Mark Reviewed
                      </button>
                    </div>
                  </div>
                </div>

                {/* Follow-Up Audit Logs */}
                {activeSummary.logsForLatestBill.length > 0 && (
                  <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                    <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-stone-400 uppercase">
                      Follow-Up History for {activeSummary.latestBilling.invoiceNumber}
                    </p>
                    <div className="space-y-1.5">
                      {activeSummary.logsForLatestBill.map((log) => (
                        <div
                          key={log.id}
                          className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-300"
                        >
                          <span>
                            {log.sentAt} · <strong>{log.channel}</strong> · {log.outcome}
                          </span>
                          {log.includedReviewLink && (
                            <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] text-amber-200">
                              Review URL Sent
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Billing Modal */}
      {showAddBillModal && (
        <AddBillingModal
          clients={db.clients}
          currencySymbol={cur}
          onClose={() => setShowAddBillModal(false)}
          onSubmit={async (client, billing) => {
            await onPersistAction({ action: "add_billing", client, billing });
            setSelectedClientId(client.id);
            setShowAddBillModal(false);
          }}
        />
      )}

      {/* Import CSV Modal */}
      {showImportModal && (
        <ImportCsvModal
          onClose={() => setShowImportModal(false)}
          onImport={async (clients, billings) => {
            await onPersistAction({ action: "import_billings", clients, billings });
            setShowImportModal(false);
          }}
        />
      )}

      {/* Studio Settings Modal */}
      {showSettingsModal && (
        <StudioSettingsModal
          db={db}
          onClose={() => setShowSettingsModal(false)}
          onSave={async (settings) => {
            await onPersistAction({ action: "update_settings", settings });
            setShowSettingsModal(false);
          }}
          onResetSeed={async () => {
            await onPersistAction({ action: "reset_seed" });
            setShowSettingsModal(false);
          }}
        />
      )}
    </div>
  );
}

function AddBillingModal({
  clients,
  currencySymbol,
  onClose,
  onSubmit,
}: {
  clients: ClientRecord[];
  currencySymbol: string;
  onClose: () => void;
  onSubmit: (client: ClientRecord, billing: BillingRecord) => Promise<void>;
}) {
  const [mode, setMode] = useState<"existing" | "new">("existing");
  const [existingClientId, setExistingClientId] = useState(clients[0]?.id ?? "");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+91 ");
  const [email, setEmail] = useState("");
  const [loyaltyTier, setLoyaltyTier] = useState<LoyaltyTier>("Gold");
  const [billingDate, setBillingDate] = useState("2026-11-27");
  const [stylistName, setStylistName] = useState("Vikram Oberoi");
  const [stylistTier, setStylistTier] = useState<StylistTier>("Creative Director");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "Card" | "Cash" | "Membership">("UPI");
  const [selectedServices, setSelectedServices] = useState<string[]>([
    SERVICE_CATALOG[1].serviceName,
  ]);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const chosenItems: BillingLineItem[] = SERVICE_CATALOG.filter((s) =>
    selectedServices.includes(s.serviceName)
  ).map(({ serviceName, category, zoneId, amount, cycleDays }) => ({
    serviceName,
    category,
    zoneId,
    amount,
    cycleDays,
  }));

  const totalAmount = chosenItems.reduce((sum, i) => sum + i.amount, 0);
  const recommendedCycleDays =
    chosenItems.length > 0
      ? Math.min(...chosenItems.map((i) => i.cycleDays))
      : 30;

  const toggleService = (sName: string) => {
    setSelectedServices((prev) =>
      prev.includes(sName)
        ? prev.length > 1
          ? prev.filter((x) => x !== sName)
          : prev
        : [...prev, sName]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const targetClient: ClientRecord =
        mode === "existing"
          ? clients.find((c) => c.id === existingClientId) ?? clients[0]
          : {
              id: `cli-${Date.now()}`,
              name: name.trim() || "Walk-In Guest",
              phone: phone.trim() || "+91 98000 00000",
              email: email.trim() || "guest@example.com",
              loyaltyTier,
              preferredStylist: stylistName,
              hairProfile: `${chosenItems[0]?.serviceName ?? "Salon"} client`,
              reviewStatus: "Not Requested",
              joinedDate: billingDate,
            };

      const billing: BillingRecord = {
        id: `bill-${Date.now()}`,
        invoiceNumber: `TG-2026-${String(Math.floor(1200 + Math.random() * 8700))}`,
        clientId: targetClient.id,
        billingDate,
        stylistName,
        stylistTier,
        paymentMethod,
        items: chosenItems,
        totalAmount,
        recommendedCycleDays,
        notes: notes.trim() || undefined,
      };

      await onSubmit(targetClient, billing);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <form
        onSubmit={handleSave}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-amber-300/30 bg-[#12100e] p-6 text-xs text-stone-200 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <UserPlus className="h-4 w-4 text-amber-300" />
            Record Salon Billing Invoice
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-stone-400 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 flex gap-2">
          <button
            type="button"
            onClick={() => setMode("existing")}
            className={`flex-1 rounded-xl py-2 font-semibold ${
              mode === "existing"
                ? "bg-amber-400 text-stone-950"
                : "border border-white/10 bg-white/5 text-stone-300"
            }`}
          >
            Existing Client
          </button>
          <button
            type="button"
            onClick={() => setMode("new")}
            className={`flex-1 rounded-xl py-2 font-semibold ${
              mode === "new"
                ? "bg-amber-400 text-stone-950"
                : "border border-white/10 bg-white/5 text-stone-300"
            }`}
          >
            New Client Profile
          </button>
        </div>

        {mode === "existing" ? (
          <div className="mb-4">
            <label className="mb-1 block text-stone-400">Select Client</label>
            <select
              value={existingClientId}
              onChange={(e) => setExistingClientId(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/50 p-2.5 text-white"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.loyaltyTier}) · {c.phone}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Client Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl border border-white/15 bg-black/50 p-2.5 text-white"
            />
            <input
              required
              placeholder="WhatsApp / Mobile (+91 ...)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-xl border border-white/15 bg-black/50 p-2.5 text-white"
            />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-xl border border-white/15 bg-black/50 p-2.5 text-white"
            />
            <select
              value={loyaltyTier}
              onChange={(e) => setLoyaltyTier(e.target.value as LoyaltyTier)}
              className="rounded-xl border border-white/15 bg-black/50 p-2.5 text-white"
            >
              <option value="Classic">Classic</option>
              <option value="Gold">Gold</option>
              <option value="Black Card VIP">Black Card VIP</option>
            </select>
          </div>
        )}

        <div className="mb-4">
          <label className="mb-1.5 block text-stone-400">
            Select Services Billed (Auto-calculates Monthly Follow-Up Cadence)
          </label>
          <div className="grid max-h-44 gap-1.5 overflow-y-auto rounded-xl border border-white/10 bg-black/30 p-2">
            {SERVICE_CATALOG.map((svc) => {
              const checked = selectedServices.includes(svc.serviceName);
              return (
                <button
                  key={svc.serviceName}
                  type="button"
                  onClick={() => toggleService(svc.serviceName)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-left transition ${
                    checked
                      ? "border border-amber-300/50 bg-amber-400/15 text-white"
                      : "bg-white/[0.03] text-stone-300 hover:bg-white/[0.07]"
                  }`}
                >
                  <span>{svc.serviceName}</span>
                  <span className="font-semibold text-amber-300">
                    {formatCurrency(svc.amount, currencySymbol)} · {svc.cycleDays}d
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-stone-400">Billing Date</label>
            <input
              type="date"
              value={billingDate}
              onChange={(e) => setBillingDate(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/50 p-2 text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-stone-400">Payment Method</label>
            <select
              value={paymentMethod}
              onChange={(e) =>
                setPaymentMethod(e.target.value as "UPI" | "Card" | "Cash" | "Membership")
              }
              className="w-full rounded-xl border border-white/15 bg-black/50 p-2 text-white"
            >
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Membership">Membership</option>
              <option value="Cash">Cash</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-stone-400">Stylist Name</label>
            <input
              value={stylistName}
              onChange={(e) => setStylistName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/50 p-2 text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-stone-400">Artist Tier</label>
            <select
              value={stylistTier}
              onChange={(e) => setStylistTier(e.target.value as StylistTier)}
              className="w-full rounded-xl border border-white/15 bg-black/50 p-2 text-white"
            >
              <option value="Creative Director">Creative Director</option>
              <option value="Art Director">Art Director</option>
              <option value="Senior Colorist">Senior Colorist</option>
              <option value="Top Stylist">Top Stylist</option>
              <option value="Head Spa Specialist">Head Spa Specialist</option>
            </select>
          </div>
        </div>

        <input
          placeholder="Stylist color formula or follow-up notes..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="mb-4 w-full rounded-xl border border-white/15 bg-black/50 p-2.5 text-white"
        />

        <div className="flex items-center justify-between border-t border-white/10 pt-4">
          <div>
            <p className="text-stone-400">
              Invoice Total · Follow-up in {recommendedCycleDays} days
            </p>
            <p className="text-lg font-semibold text-amber-300">
              {formatCurrency(totalAmount, currencySymbol)}
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-amber-400 px-5 py-2.5 font-semibold text-stone-950 transition hover:bg-amber-300 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Billing & Schedule Follow-Up"}
          </button>
        </div>
      </form>
    </div>
  );
}

function ImportCsvModal({
  onClose,
  onImport,
}: {
  onClose: () => void;
  onImport: (clients: ClientRecord[], billings: BillingRecord[]) => Promise<void>;
}) {
  const [csvText, setCsvText] = useState(SAMPLE_BILLING_CSV);
  const [importing, setImporting] = useState(false);

  const preview = useMemo(() => parseBillingCSV(csvText), [csvText]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvText(text);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-2xl rounded-3xl border border-amber-300/30 bg-[#12100e] p-6 text-xs text-stone-200 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <FileSpreadsheet className="h-4 w-4 text-amber-300" />
            Import Previous Salon Billings CSV
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-stone-400 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-3 text-stone-400">
          Upload or paste billing exports from Zenoti, Fresha, or your POS. Each row automatically creates/updates the client profile and schedules their monthly follow-up window.
        </p>

        <div className="mb-3 flex flex-wrap items-center gap-2">
          <label className="cursor-pointer rounded-xl border border-amber-300/30 bg-amber-400/10 px-3 py-2 font-medium text-amber-200 hover:bg-amber-400/20">
            Choose .CSV File
            <input type="file" accept=".csv,text/csv" onChange={handleFile} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => setCsvText(SAMPLE_BILLING_CSV)}
            className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-stone-300 hover:bg-white/10"
          >
            Load Sample POS Rows
          </button>
        </div>

        <textarea
          rows={7}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-black/50 p-3 font-mono text-[11px] text-stone-200"
        />

        <div className="mt-4 flex items-center justify-between">
          <span className="text-stone-400">
            Parsed <strong className="text-amber-300">{preview.billings.length}</strong> invoices across{" "}
            <strong className="text-white">{preview.clients.length}</strong> clients
          </span>
          <button
            type="button"
            disabled={importing || preview.billings.length === 0}
            onClick={async () => {
              setImporting(true);
              try {
                await onImport(preview.clients, preview.billings);
              } finally {
                setImporting(false);
              }
            }}
            className="rounded-xl bg-amber-400 px-4 py-2 font-semibold text-stone-950 transition hover:bg-amber-300 disabled:opacity-50"
          >
            {importing ? "Importing..." : `Import ${preview.billings.length} Invoices`}
          </button>
        </div>
      </div>
    </div>
  );
}

function StudioSettingsModal({
  db,
  onClose,
  onSave,
  onResetSeed,
}: {
  db: SalonDatabase;
  onClose: () => void;
  onSave: (settings: Partial<SalonDatabase["settings"]>) => Promise<void>;
  onResetSeed: () => Promise<void>;
}) {
  const [branchName, setBranchName] = useState(db.settings.branchName);
  const [cityLabel, setCityLabel] = useState(db.settings.cityLabel);
  const [whatsappSenderName, setWhatsappSenderName] = useState(
    db.settings.whatsappSenderName
  );
  const [currencySymbol, setCurrencySymbol] = useState(db.settings.currencySymbol);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl border border-amber-300/30 bg-[#12100e] p-6 text-xs text-stone-200 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">Studio &amp; Follow-Up Settings</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-stone-400 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-stone-400">Salon Branch Name</label>
            <input
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/50 p-2.5 text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-stone-400">Studio Subtitle / Location</label>
            <input
              value={cityLabel}
              onChange={(e) => setCityLabel(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/50 p-2.5 text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-stone-400">Concierge Signature</label>
            <input
              value={whatsappSenderName}
              onChange={(e) => setWhatsappSenderName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/50 p-2.5 text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-stone-400">Currency Symbol</label>
            <select
              value={currencySymbol}
              onChange={(e) => setCurrencySymbol(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/50 p-2.5 text-white"
            >
              <option value="₹">₹ (INR)</option>
              <option value="$">$ (USD)</option>
              <option value="£">£ (GBP)</option>
              <option value="AED ">AED</option>
            </select>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => void onResetSeed()}
            className="inline-flex items-center gap-1 rounded-xl border border-rose-400/30 px-3 py-2 text-rose-300 hover:bg-rose-500/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
          <button
            type="button"
            onClick={() =>
              void onSave({
                branchName,
                cityLabel,
                whatsappSenderName,
                currencySymbol,
              })
            }
            className="rounded-xl bg-amber-400 px-4 py-2 font-semibold text-stone-950 hover:bg-amber-300"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
