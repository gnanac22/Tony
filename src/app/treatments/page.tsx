import { SiteHeader } from "@/components/SiteHeader";
import { TreatmentsCatalogClient } from "@/components/TreatmentsCatalogClient";
import { readSalonDatabase } from "@/lib/dbStore";
import { computeFollowUpSummaries } from "@/lib/followUpEngine";

export const dynamic = "force-dynamic";

export default async function TreatmentsPage() {
  const db = await readSalonDatabase();
  const dueCount = computeFollowUpSummaries(db, "2026-11-27").filter(
    (s) =>
      s.urgency === "overdue" ||
      s.urgency === "due-now" ||
      s.urgency === "due-this-month"
  ).length;

  return (
    <div className="min-h-screen bg-[#070605] text-stone-100">
      <SiteHeader branchName={db.settings.branchName} dueCount={dueCount} />
      <TreatmentsCatalogClient currencySymbol={db.settings.currencySymbol} />
    </div>
  );
}
