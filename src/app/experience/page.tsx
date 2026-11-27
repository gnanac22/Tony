import { SalonExperienceApp } from "@/components/SalonExperienceApp";
import { readSalonDatabase } from "@/lib/dbStore";
import type { SalonZoneId } from "@/lib/types";
import { SALON_ZONES } from "@/lib/zonesBlueprint";

export const dynamic = "force-dynamic";

export default async function ExperiencePage({
  searchParams,
}: {
  searchParams: Promise<{ zone?: string }>;
}) {
  const [db, params] = await Promise.all([readSalonDatabase(), searchParams]);
  const validZone = SALON_ZONES.find((z) => z.id === params.zone)?.id as
    | SalonZoneId
    | undefined;

  return (
    <SalonExperienceApp
      initialDb={db}
      initialZoneId={validZone ?? "overview"}
    />
  );
}
