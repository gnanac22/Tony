import { ReviewsPageClient } from "@/components/ReviewsPageClient";
import { readSalonDatabase } from "@/lib/dbStore";

export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  const db = await readSalonDatabase();
  return <ReviewsPageClient initialDb={db} />;
}
