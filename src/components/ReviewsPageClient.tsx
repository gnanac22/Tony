"use client";

import {
  Check,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  QrCode,
  Star,
  View,
} from "lucide-react";
import Link from "next/link";
import QRCode from "qrcode";
import { useEffect, useMemo, useState } from "react";
import {
  GOOGLE_MAPS_PLACE_URL,
  GOOGLE_PLACE_ID,
  GOOGLE_REVIEW_URL,
} from "@/lib/constants";
import {
  buildWhatsAppHref,
  computeFollowUpSummaries,
  formatCurrency,
  formatDisplayDate,
} from "@/lib/followUpEngine";
import type { ReviewStatus, SalonDatabase } from "@/lib/types";
import { SiteHeader } from "./SiteHeader";

export function ReviewsPageClient({
  initialDb,
}: {
  initialDb: SalonDatabase;
}) {
  const [db, setDb] = useState<SalonDatabase>(initialDb);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    QRCode.toDataURL(GOOGLE_REVIEW_URL, {
      width: 560,
      margin: 2,
      color: { dark: "#0d0b0a", light: "#faf6ee" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, []);

  const summaries = useMemo(
    () => computeFollowUpSummaries(db, "2026-11-27"),
    [db]
  );

  const dueCount = useMemo(
    () =>
      summaries.filter(
        (s) =>
          s.urgency === "overdue" ||
          s.urgency === "due-now" ||
          s.urgency === "due-this-month"
      ).length,
    [summaries]
  );

  const updateReviewStatus = async (
    clientId: string,
    reviewStatus: ReviewStatus
  ) => {
    const res = await fetch("/api/salon-data", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_review_status",
        clientId,
        reviewStatus,
      }),
    });
    if (res.ok) {
      const updated = (await res.json()) as SalonDatabase;
      setDb(updated);
    }
  };

  const handleDownloadPrintableCard = async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1200;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#0b0908";
    ctx.fillRect(0, 0, 900, 1200);
    ctx.strokeStyle = "#d4af6e";
    ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, 828, 1128);

    ctx.textAlign = "center";
    ctx.fillStyle = "#d4af6e";
    ctx.font = "700 54px Georgia, serif";
    ctx.fillText("TONI&GUY", 450, 136);

    ctx.fillStyle = "#f5f1ea";
    ctx.font = "600 28px system-ui, sans-serif";
    ctx.fillText(db.settings.branchName.toUpperCase(), 450, 194);

    ctx.fillStyle = "#f5c451";
    ctx.font = "700 44px system-ui, sans-serif";
    ctx.fillText("★  ★  ★  ★  ★", 450, 272);

    ctx.fillStyle = "#e8dfd2";
    ctx.font = "500 26px system-ui, sans-serif";
    ctx.fillText("LOVED YOUR STUDIO TRANSFORMATION?", 450, 340);

    const qrCanvas = document.createElement("canvas");
    await QRCode.toCanvas(qrCanvas, GOOGLE_REVIEW_URL, {
      width: 480,
      margin: 2,
      color: { dark: "#0b0908", light: "#faf6ee" },
    });
    ctx.fillStyle = "#faf6ee";
    ctx.fillRect(190, 390, 520, 520);
    ctx.drawImage(qrCanvas, 210, 410, 480, 480);

    ctx.fillStyle = "#d4af6e";
    ctx.font = "700 28px system-ui, sans-serif";
    ctx.fillText("SCAN TO RATE US ON GOOGLE", 450, 995);

    ctx.fillStyle = "#a69c8e";
    ctx.font = "500 21px system-ui, sans-serif";
    ctx.fillText("Tap NFC Stand at Reception · Takes 15 Seconds", 450, 1045);
    ctx.fillText(`Place ID: ${GOOGLE_PLACE_ID}`, 450, 1090);

    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = "toni-and-guy-google-review-stand.png";
    a.click();
  };

  return (
    <div className="min-h-screen bg-[#080706] text-stone-100">
      <SiteHeader branchName={db.settings.branchName} dueCount={dueCount} />

      <main className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
        {/* QR & Printable Studio Card */}
        <section className="grid gap-8 rounded-3xl border border-amber-300/25 bg-[#110f0d] p-7 lg:grid-cols-[280px_1fr]">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-300/25 bg-[#090807] p-6 text-center">
            <div className="mb-2 flex items-center gap-1 text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400" />
              ))}
            </div>
            <p className="mb-3 text-[11px] font-semibold tracking-[0.2em] text-amber-200 uppercase">
              {db.settings.branchName}
            </p>
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="Google Review QR Code"
                className="h-52 w-52 rounded-xl border border-amber-300/30 bg-[#faf6ee] p-1"
              />
            ) : (
              <div className="flex h-52 w-52 items-center justify-center rounded-xl bg-stone-900 text-xs text-stone-500">
                Generating QR...
              </div>
            )}
            <p className="mt-3 text-[11px] text-stone-400">
              Same live QR code displayed on the 3D Reception NFC pedestal
            </p>
          </div>

          <div className="flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <QrCode className="h-5 w-5 text-amber-300" />
                <span className="text-xs font-semibold tracking-[0.2em] text-amber-300 uppercase">
                  Google Review Solicitation Hub
                </span>
              </div>
              <h1 className="text-3xl font-bold text-white">
                3D Reception Pedestal, Print Cards &amp; Client Review Tracker
              </h1>
              <div className="rounded-xl border border-white/10 bg-black/40 p-3.5">
                <p className="mb-1 text-[11px] font-semibold tracking-wider text-amber-300 uppercase">
                  Direct Google Review Link (Place ID: {GOOGLE_PLACE_ID})
                </p>
                <p className="break-all font-mono text-xs text-stone-300">
                  {GOOGLE_REVIEW_URL}
                </p>
              </div>
              <p className="text-xs leading-relaxed text-stone-300">
                Print the high-resolution tent card for your Reception marble desk and styling
                mirror corners, or send personalized review invitations directly to recently billed
                clients below.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <a
                href={GOOGLE_REVIEW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-semibold text-stone-950 transition hover:bg-amber-300"
              >
                <ExternalLink className="h-4 w-4" />
                Open Google Review Page
              </a>
              <button
                type="button"
                onClick={handleDownloadPrintableCard}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-300/35 bg-amber-400/10 px-4 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/20"
              >
                <Download className="h-4 w-4" />
                Download Printable Tent Card
              </button>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(GOOGLE_REVIEW_URL);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-stone-200 transition hover:bg-white/10"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                {copied ? "Copied Link" : "Copy Review URL"}
              </button>
              <Link
                href="/experience?zone=reception"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-stone-200 transition hover:border-amber-300/50"
              >
                <View className="h-4 w-4 text-amber-300" />
                See Pedestal in 3D
              </Link>
              <a
                href={GOOGLE_MAPS_PLACE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3 py-2.5 text-xs text-stone-400 hover:text-stone-200"
              >
                Maps Place
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </section>

        {/* Client Review Solicitation Tracker */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-white">
                Billed Clients Review Outreach Queue
              </h2>
              <p className="text-xs text-stone-400">
                Invite guests based on their latest salon visit and track review conversions.
              </p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {summaries.map((s) => {
              const msg = `Hi ${s.client.name.split(" ")[0]} ✨, thank you for visiting ${db.settings.branchName} for your ${s.primaryService.serviceName} with ${s.latestBilling.stylistName}! If you loved your experience, we would be grateful for a quick 15-second Google Review:\n${GOOGLE_REVIEW_URL}`;
              return (
                <div
                  key={s.client.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#110f0d] p-4 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">
                        {s.client.name}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          s.client.reviewStatus === "Reviewed"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : s.client.reviewStatus === "Link Sent"
                              ? "bg-amber-400/20 text-amber-200"
                              : "bg-white/10 text-stone-300"
                        }`}
                      >
                        {s.client.reviewStatus}
                      </span>
                    </div>
                    <p className="mt-1 text-stone-400">
                      {s.primaryService.serviceName} ·{" "}
                      {formatCurrency(
                        s.latestBilling.totalAmount,
                        db.settings.currencySymbol
                      )}{" "}
                      ({formatDisplayDate(s.latestBilling.billingDate)})
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={buildWhatsAppHref(s.client.phone, msg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (s.client.reviewStatus === "Not Requested") {
                          void updateReviewStatus(s.client.id, "Link Sent");
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-1.5 font-semibold text-stone-950 transition hover:bg-emerald-400"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Send Invite
                    </a>
                    {s.client.reviewStatus !== "Reviewed" && (
                      <button
                        type="button"
                        onClick={() =>
                          void updateReviewStatus(s.client.id, "Reviewed")
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-amber-300/35 bg-amber-400/10 px-2.5 py-1.5 text-amber-200 hover:bg-amber-400/20"
                      >
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        Mark Reviewed
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
