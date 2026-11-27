"use client";

import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { computeFollowUpSummaries } from "@/lib/followUpEngine";
import type { SalonDatabase, SalonZoneId } from "@/lib/types";
import { FollowUpWorkspace } from "./FollowUpWorkspace";
import { SiteHeader } from "./SiteHeader";

export function FollowUpsPageClient({
  initialDb,
}: {
  initialDb: SalonDatabase;
}) {
  const router = useRouter();
  const [db, setDb] = useState<SalonDatabase>(initialDb);

  const dueCount = useMemo(
    () =>
      computeFollowUpSummaries(db, "2026-11-27").filter(
        (s) =>
          s.urgency === "overdue" ||
          s.urgency === "due-now" ||
          s.urgency === "due-this-month"
      ).length,
    [db]
  );

  const handlePersistAction = useCallback(
    async (payload: Record<string, unknown>) => {
      const res = await fetch("/api/salon-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to save salon data");
      const updated = (await res.json()) as SalonDatabase;
      setDb(updated);
    },
    []
  );

  return (
    <div className="min-h-screen bg-[#080706] text-stone-100">
      <SiteHeader branchName={db.settings.branchName} dueCount={dueCount} />
      <FollowUpWorkspace
        standalone
        db={db}
        onPersistAction={handlePersistAction}
        onFlyToZone={(zoneId: SalonZoneId) =>
          router.push(`/experience?zone=${zoneId}`)
        }
        onOpenReviewStudio={() => router.push("/reviews")}
        onCloseTo3D={() => router.push("/experience")}
      />
    </div>
  );
}
