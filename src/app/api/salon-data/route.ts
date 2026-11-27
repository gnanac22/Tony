import { NextResponse } from "next/server";
import { readSalonDatabase, writeSalonDatabase } from "@/lib/dbStore";
import { SEED_SALON_DATABASE } from "@/lib/seedData";
import type {
  BillingRecord,
  ClientRecord,
  FollowUpLog,
  ReviewStatus,
  SalonDatabase,
  StudioSettings,
} from "@/lib/types";

export async function GET() {
  try {
    const db = await readSalonDatabase();
    return NextResponse.json(db);
  } catch (err) {
    console.error("Failed to read salon database:", err);
    return NextResponse.json({ error: "Failed to load salon data" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as
      | { action: "add_billing"; client: ClientRecord; billing: BillingRecord }
      | { action: "log_followup"; log: FollowUpLog; markBooked?: boolean; bookedNextDate?: string; updateReviewStatus?: ReviewStatus }
      | { action: "import_billings"; clients: ClientRecord[]; billings: BillingRecord[] }
      | { action: "update_settings"; settings: Partial<StudioSettings> }
      | { action: "update_review_status"; clientId: string; reviewStatus: ReviewStatus }
      | { action: "reset_seed" };

    const db: SalonDatabase = await readSalonDatabase();

    if (body.action === "reset_seed") {
      await writeSalonDatabase(SEED_SALON_DATABASE);
      return NextResponse.json(SEED_SALON_DATABASE);
    }

    if (body.action === "update_settings") {
      db.settings = { ...db.settings, ...body.settings };
      await writeSalonDatabase(db);
      return NextResponse.json(db);
    }

    if (body.action === "update_review_status") {
      db.clients = db.clients.map((c) =>
        c.id === body.clientId
          ? {
              ...c,
              reviewStatus: body.reviewStatus,
              reviewRequestedAt: new Date().toISOString().slice(0, 10),
            }
          : c
      );
      await writeSalonDatabase(db);
      return NextResponse.json(db);
    }

    if (body.action === "add_billing") {
      const existsIdx = db.clients.findIndex((c) => c.id === body.client.id);
      if (existsIdx >= 0) {
        db.clients[existsIdx] = { ...db.clients[existsIdx], ...body.client };
      } else {
        db.clients.unshift(body.client);
      }
      db.billings.unshift(body.billing);
      await writeSalonDatabase(db);
      return NextResponse.json(db);
    }

    if (body.action === "import_billings") {
      const clientMap = new Map(db.clients.map((c) => [c.id, c]));
      for (const c of body.clients) {
        clientMap.set(c.id, { ...(clientMap.get(c.id) ?? c), ...c });
      }
      db.clients = Array.from(clientMap.values());

      const existingInvoices = new Set(db.billings.map((b) => b.invoiceNumber));
      for (const b of body.billings) {
        if (!existingInvoices.has(b.invoiceNumber)) {
          db.billings.unshift(b);
          existingInvoices.add(b.invoiceNumber);
        }
      }
      await writeSalonDatabase(db);
      return NextResponse.json(db);
    }

    if (body.action === "log_followup") {
      db.followUpLogs.unshift(body.log);

      if (body.markBooked) {
        db.billings = db.billings.map((b) =>
          b.id === body.log.billingId
            ? {
                ...b,
                followUpCompletedForBill: true,
                bookedNextDate: body.bookedNextDate ?? b.bookedNextDate,
              }
            : b
        );
      }

      if (body.updateReviewStatus) {
        db.clients = db.clients.map((c) =>
          c.id === body.log.clientId
            ? {
                ...c,
                reviewStatus: body.updateReviewStatus!,
                reviewRequestedAt: new Date().toISOString().slice(0, 10),
              }
            : c
        );
      }

      await writeSalonDatabase(db);
      return NextResponse.json(db);
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    console.error("Failed to update salon database:", err);
    return NextResponse.json({ error: "Failed to persist salon data" }, { status: 500 });
  }
}
