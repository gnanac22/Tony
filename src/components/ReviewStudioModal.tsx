"use client";

import { Check, Copy, Download, ExternalLink, QrCode, Star, X } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { GOOGLE_MAPS_PLACE_URL, GOOGLE_PLACE_ID, GOOGLE_REVIEW_URL } from "@/lib/constants";

interface ReviewStudioModalProps {
  open: boolean;
  onClose: () => void;
  branchName: string;
}

export function ReviewStudioModal({
  open,
  onClose,
  branchName,
}: ReviewStudioModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    QRCode.toDataURL(GOOGLE_REVIEW_URL, {
      width: 512,
      margin: 2,
      color: {
        dark: "#0d0b0a",
        light: "#faf6ee",
      },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [open]);

  if (!open) return null;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(GOOGLE_REVIEW_URL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
    ctx.fillText(branchName.toUpperCase(), 450, 194);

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-amber-300/30 bg-[#110f0d] text-stone-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-amber-300/15 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold tracking-wide text-amber-100">
                3D Google Review Pedestal & Print Studio
              </h3>
              <p className="text-xs text-stone-400">
                Live linked to Google Place ID <span className="font-mono text-amber-300/90">{GOOGLE_PLACE_ID}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-stone-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close Review Studio"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-[240px_1fr]">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-300/25 bg-[#0a0907] p-5 text-center">
            <div className="mb-2 flex items-center gap-1 text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400" />
              ))}
            </div>
            <p className="mb-3 text-[11px] font-semibold tracking-[0.2em] text-amber-200 uppercase">
              {branchName}
            </p>
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="Google Review QR Code"
                className="h-44 w-44 rounded-xl border border-amber-300/30 bg-[#faf6ee] p-1"
              />
            ) : (
              <div className="flex h-44 w-44 items-center justify-center rounded-xl bg-stone-900 text-xs text-stone-500">
                Generating QR...
              </div>
            )}
            <p className="mt-3 text-[11px] text-stone-400">
              Matches the live 3D brass pedestal on the Reception counter
            </p>
          </div>

          <div className="flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="mb-1 text-[11px] font-semibold tracking-wider text-amber-300 uppercase">
                  Direct Google Review Solicitation URL
                </p>
                <p className="break-all font-mono text-xs text-stone-300">
                  {GOOGLE_REVIEW_URL}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-xs leading-relaxed text-stone-300">
                <p className="mb-1 font-semibold text-stone-100">
                  Where to deploy this in the physical salon:
                </p>
                <ul className="list-disc space-y-1 pl-4 text-stone-400">
                  <li>Reception checkout brass NFC + acrylic QR totem (shown in Zone 2)</li>
                  <li>Bottom-right corner of each Styling Runway halo mirror</li>
                  <li>Automated 24h post-billing WhatsApp & monthly follow-up messages</li>
                </ul>
              </div>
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
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-300/30 bg-white/5 px-4 py-2.5 text-xs font-medium text-amber-100 transition hover:bg-white/10"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied Link" : "Copy Review Link"}
              </button>
              <button
                type="button"
                onClick={handleDownloadPrintableCard}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-stone-200 transition hover:bg-white/10"
              >
                <Download className="h-4 w-4" />
                Download Printable Tent Card
              </button>
              <a
                href={GOOGLE_MAPS_PLACE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3 py-2.5 text-xs text-stone-400 transition hover:text-stone-200"
              >
                Maps Place
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
