import { GOOGLE_REVIEW_URL } from "./constants";
import type {
  BillingRecord,
  ClientFollowUpSummary,
  ClientRecord,
  FollowUpLog,
  FollowUpUrgency,
  SalonDatabase,
} from "./types";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function parseISODate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
}

export function formatISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysISO(dateStr: string, days: number): string {
  const dt = parseISODate(dateStr);
  dt.setDate(dt.getDate() + days);
  return formatISODate(dt);
}

export function getMonthKey(dateStr: string): string {
  return dateStr.slice(0, 7);
}

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, 1);
  return dt.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
}

export function formatDisplayDate(dateStr: string): string {
  return parseISODate(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatCurrency(amount: number, symbol = "₹"): string {
  return `${symbol}${Math.round(amount).toLocaleString("en-IN")}`;
}

export function computeFollowUpSummaries(
  db: SalonDatabase,
  referenceDateStr = "2026-11-27"
): ClientFollowUpSummary[] {
  const refDate = parseISODate(referenceDateStr);
  const refMonthKey = getMonthKey(referenceDateStr);

  const billingsByClient = new Map<string, BillingRecord[]>();
  for (const bill of db.billings) {
    const arr = billingsByClient.get(bill.clientId) ?? [];
    arr.push(bill);
    billingsByClient.set(bill.clientId, arr);
  }

  const summaries: ClientFollowUpSummary[] = [];

  for (const client of db.clients) {
    const clientBills = (billingsByClient.get(client.id) ?? []).slice().sort((a, b) =>
      b.billingDate.localeCompare(a.billingDate)
    );
    if (clientBills.length === 0) continue;

    const latestBilling = clientBills[0];
    const previousBillings = clientBills.slice(1);
    const lifetimeSpend = clientBills.reduce((sum, b) => sum + b.totalAmount, 0);

    const billingDateObj = parseISODate(latestBilling.billingDate);
    const daysSinceBilling = Math.max(
      0,
      Math.round((refDate.getTime() - billingDateObj.getTime()) / MS_PER_DAY)
    );

    const nextDueDate = addDaysISO(
      latestBilling.billingDate,
      latestBilling.recommendedCycleDays
    );
    const nextDueObj = parseISODate(nextDueDate);
    const daysUntilDue = Math.round(
      (nextDueObj.getTime() - refDate.getTime()) / MS_PER_DAY
    );

    const dueMonthKey = getMonthKey(nextDueDate);
    const billingMonthKey = getMonthKey(latestBilling.billingDate);

    let urgency: FollowUpUrgency;
    if (latestBilling.followUpCompletedForBill || latestBilling.bookedNextDate) {
      urgency = "booked";
    } else if (daysUntilDue < 0) {
      urgency = "overdue";
    } else if (daysUntilDue <= 5) {
      urgency = "due-now";
    } else if (dueMonthKey === refMonthKey || daysUntilDue <= 15) {
      urgency = "due-this-month";
    } else {
      urgency = "upcoming";
    }

    const primaryService =
      latestBilling.items
        .slice()
        .sort((a, b) => b.amount - a.amount)[0] ?? latestBilling.items[0];

    const logsForLatestBill = db.followUpLogs
      .filter((log) => log.billingId === latestBilling.id)
      .sort((a, b) => b.sentAt.localeCompare(a.sentAt));

    let priorityScore = Math.min(100, Math.round(latestBilling.totalAmount / 250));
    if (urgency === "overdue") priorityScore += 45 + Math.min(30, Math.abs(daysUntilDue));
    if (urgency === "due-now") priorityScore += 38;
    if (urgency === "due-this-month") priorityScore += 22;
    if (client.loyaltyTier === "Black Card VIP") priorityScore += 18;
    if (client.loyaltyTier === "Gold") priorityScore += 9;
    if (client.reviewStatus === "Not Requested") priorityScore += 8;
    if (urgency === "booked") priorityScore = 10;

    summaries.push({
      client,
      latestBilling,
      previousBillings,
      lifetimeSpend,
      totalVisits: clientBills.length,
      billingMonthKey,
      dueMonthKey,
      daysSinceBilling,
      daysUntilDue,
      nextDueDate,
      urgency,
      priorityScore,
      primaryService,
      logsForLatestBill,
    });
  }

  return summaries.sort((a, b) => b.priorityScore - a.priorityScore);
}

export interface MonthlyBillingCohort {
  monthKey: string;
  monthLabel: string;
  invoiceCount: number;
  totalBilled: number;
  uniqueClients: number;
  followUpsDueCount: number;
  followUpsCompletedCount: number;
  reviewConversionCount: number;
}

export function computeMonthlyCohorts(
  db: SalonDatabase,
  summaries: ClientFollowUpSummary[]
): MonthlyBillingCohort[] {
  const byMonth = new Map<string, BillingRecord[]>();
  for (const bill of db.billings) {
    const key = getMonthKey(bill.billingDate);
    const list = byMonth.get(key) ?? [];
    list.push(bill);
    byMonth.set(key, list);
  }

  const summaryByClient = new Map(summaries.map((s) => [s.client.id, s]));
  const keys = Array.from(byMonth.keys()).sort((a, b) => b.localeCompare(a));

  return keys.map((monthKey) => {
    const bills = byMonth.get(monthKey) ?? [];
    const clientIds = new Set(bills.map((b) => b.clientId));
    let followUpsDueCount = 0;
    let followUpsCompletedCount = 0;
    let reviewConversionCount = 0;

    for (const cid of clientIds) {
      const s = summaryByClient.get(cid);
      if (!s) continue;
      if (s.billingMonthKey === monthKey) {
        if (s.urgency === "overdue" || s.urgency === "due-now" || s.urgency === "due-this-month") {
          followUpsDueCount += 1;
        }
        if (s.urgency === "booked" || s.logsForLatestBill.length > 0) {
          followUpsCompletedCount += 1;
        }
        if (s.client.reviewStatus === "Reviewed") {
          reviewConversionCount += 1;
        }
      }
    }

    return {
      monthKey,
      monthLabel: formatMonthLabel(monthKey),
      invoiceCount: bills.length,
      totalBilled: bills.reduce((sum, b) => sum + b.totalAmount, 0),
      uniqueClients: clientIds.size,
      followUpsDueCount,
      followUpsCompletedCount,
      reviewConversionCount,
    };
  });
}

export function buildPersonalizedFollowUpMessage(
  summary: ClientFollowUpSummary,
  options: {
    branchName: string;
    senderName: string;
    currencySymbol: string;
    includeReviewLink: boolean;
    offerText?: string;
  }
): string {
  const { client, latestBilling, daysSinceBilling, primaryService } = summary;
  const firstName = client.name.split(" ")[0];
  const billFormatted = formatCurrency(latestBilling.totalAmount, options.currencySymbol);
  const dateLabel = formatDisplayDate(latestBilling.billingDate);

  let careLine = "";
  switch (primaryService.category) {
    case "Color & Balayage":
      careLine =
        "Your pigment luminosity and root blend hit the ideal 4-week gloss & bond-hydration refresh window this month.";
      break;
    case "Keratin & Smoothing":
      careLine =
        "It's your monthly post-keratin check-in—we'd love to check cuticle smoothness and replenish your sulfate-free homecare.";
      break;
    case "Head Spa & Scalp":
      careLine =
        "Your scalp microbiome & micro-mist hydration cycle is ready for this month's sanctuary reset.";
      break;
    case "Bridal & Couture":
      careLine =
        "Following your bespoke VIP couture session, we'd love to schedule your complimentary monthly hair vitality gloss.";
      break;
    case "Skin Care & Facials":
      careLine =
        "Your skin's 28-day cellular turnover cycle is right on cue for your next Jeannot / Lotus / Brillare brightening & barrier renewal ritual.";
      break;
    case "Manicure, Pedicure & Nails":
      careLine =
        "It's been 3 weeks since your nail & manicure ritual—your ideal window for a clean gel refill, cuticle polish, or Ice Cream spa refresh.";
      break;
    case "Reflexology & Body Spa":
      careLine =
        "Your Chakra wellness & steam recovery cycle is ready for this month's restorative therapy reset.";
      break;
    case "Waxing, De-Tan & Threading":
      careLine =
        "Your 4-week smooth skin & de-tan maintenance window is open—reserve a quick private suite session this week.";
      break;
    case "Grooming":
      careLine =
        "Your precision fade & beard architecture is due for its monthly sharp contour refresh.";
      break;
    default:
      careLine =
        "Your signature cut shape and texture are right at the monthly sweet spot for a clean restyle & blowdry.";
  }

  const offerLine = options.offerText
    ? `\n\nAs a ${client.loyaltyTier} guest, enjoy ${options.offerText} when booking this week with ${latestBilling.stylistName}.`
    : `\n\nWe have priority slots reserved this week with ${latestBilling.stylistName} (${latestBilling.stylistTier}).`;

  const reviewSection = options.includeReviewLink
    ? `\n\nIf you loved your experience in our studio, a quick 15-second Google Review helps our artists tremendously:\n${GOOGLE_REVIEW_URL}`
    : "";

  return `Hi ${firstName} ✨,\n\nWarm greetings from ${options.branchName}!\n\nIt has been ${daysSinceBilling} days since your ${primaryService.serviceName} visit on ${dateLabel} (Invoice ${latestBilling.invoiceNumber} · ${billFormatted}). ${careLine}${offerLine}${reviewSection}\n\nReply with your preferred day & time and we'll reserve your suite.\n— ${options.senderName}, Concierge`;
}

export function buildWhatsAppHref(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoHref(email: string, subject: string, body: string): string {
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
