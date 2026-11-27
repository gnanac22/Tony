import { HomeExperienceShowcase } from "@/components/HomeExperienceShowcase";
import { SiteHeader } from "@/components/SiteHeader";
import { readSalonDatabase } from "@/lib/dbStore";
import { computeFollowUpSummaries } from "@/lib/followUpEngine";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await readSalonDatabase();
  const summaries = computeFollowUpSummaries(db, "2026-11-27");
  const dueCount = summaries.filter(
    (s) =>
      s.urgency === "overdue" ||
      s.urgency === "due-now" ||
      s.urgency === "due-this-month"
  ).length;
  const totalBilled = db.billings.reduce((sum, b) => sum + b.totalAmount, 0);
  const reviewedCount = db.clients.filter(
    (c) => c.reviewStatus === "Reviewed"
  ).length;

  return (
    <div className="min-h-screen bg-[#fbf8f2] text-[#1a1510]">
      <SiteHeader branchName={db.settings.branchName} dueCount={dueCount} />
      <HomeExperienceShowcase
        branchName={db.settings.branchName}
        googlePlaceId={db.settings.googlePlaceId}
        currencySymbol={db.settings.currencySymbol}
        totalBilled={totalBilled}
        invoiceCount={db.billings.length}
        clientCount={db.clients.length}
        dueCount={dueCount}
        reviewedCount={reviewedCount}
      />
    </div>
  );
}
