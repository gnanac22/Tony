import { FollowUpsPageClient } from "@/components/FollowUpsPageClient";
import { readSalonDatabase } from "@/lib/dbStore";

export const dynamic = "force-dynamic";

export default async function FollowUpsPage() {
  const db = await readSalonDatabase();
  return <FollowUpsPageClient initialDb={db} />;
}
