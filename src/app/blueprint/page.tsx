import { BlueprintPageClient } from "@/components/BlueprintPageClient";
import { SiteHeader } from "@/components/SiteHeader";
import { readSalonDatabase } from "@/lib/dbStore";
import { computeFollowUpSummaries } from "@/lib/followUpEngine";

export const dynamic = "force-dynamic";

export default async function BlueprintPage() {
  const db = await readSalonDatabase();
  const summaries = computeFollowUpSummaries(db, "2026-11-27");
  const dueCount = summaries.filter(
    (s) =>
      s.urgency === "overdue" ||
      s.urgency === "due-now" ||
      s.urgency === "due-this-month"
  ).length;

  return (
    <div className="min-h-screen bg-[#080706] text-stone-100">
      <SiteHeader branchName={db.settings.branchName} dueCount={dueCount} />
      <BlueprintPageClient currencySymbol={db.settings.currencySymbol} />
    </div>
  );
}
