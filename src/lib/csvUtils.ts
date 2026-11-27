import { SERVICE_CATALOG } from "./constants";
import type { BillingRecord, ClientRecord, SalonDatabase, StylistTier } from "./types";

export const SAMPLE_BILLING_CSV = `clientName,phone,email,loyaltyTier,billingDate,invoiceNumber,serviceName,stylistName,stylistTier,paymentMethod,totalAmount,cycleDays,notes
Kavya Sharma,+91 98200 11223,kavya.sharma@example.com,Gold,2026-10-24,TG-2026-1091,Editorial Balayage & Smartbond Gloss,Vikram Oberoi,Creative Director,Card,11800,30,Requested caramel gloss refresh in Nov
Pranav Joshi,+91 98111 33445,pranav.joshi@example.com,Classic,2026-11-05,TG-2026-1144,Men's Precision Fade & Beard Sculpt,Kabir Sethi,Top Stylist,UPI,1900,21,Monthly grooming follow-up
Aishwarya Menon,+91 99002 77889,aishwarya.m@example.com,Black Card VIP,2026-10-29,TG-2026-1098,Japanese Misty Head Spa & Scalp Detox,Rhea Menon,Head Spa Specialist,Membership,4600,25,Interested in monthly head spa pack`;

export function exportBillingsToCSV(db: SalonDatabase): string {
  const clientMap = new Map(db.clients.map((c) => [c.id, c]));
  const headers = [
    "invoiceNumber",
    "billingDate",
    "clientName",
    "phone",
    "email",
    "loyaltyTier",
    "services",
    "stylistName",
    "stylistTier",
    "paymentMethod",
    "totalAmount",
    "recommendedCycleDays",
    "reviewStatus",
  ];

  const rows = db.billings.map((b) => {
    const c = clientMap.get(b.clientId);
    const services = b.items.map((i) => i.serviceName).join(" | ");
    return [
      b.invoiceNumber,
      b.billingDate,
      c?.name ?? "Guest",
      c?.phone ?? "",
      c?.email ?? "",
      c?.loyaltyTier ?? "Classic",
      services,
      b.stylistName,
      b.stylistTier,
      b.paymentMethod,
      String(b.totalAmount),
      String(b.recommendedCycleDays),
      c?.reviewStatus ?? "Not Requested",
    ]
      .map((val) => `"${String(val).replace(/"/g, '""')}"`)
      .join(",");
  });

  return [headers.join(","), ...rows].join("\n");
}

function parseCSVLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

export function parseBillingCSV(csvText: string): {
  clients: ClientRecord[];
  billings: BillingRecord[];
} {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return { clients: [], billings: [] };

  const headers = parseCSVLine(lines[0]).map((h) => h.toLowerCase());
  const idx = (name: string) => headers.indexOf(name.toLowerCase());

  const clients: ClientRecord[] = [];
  const billings: BillingRecord[] = [];

  for (let r = 1; r < lines.length; r++) {
    const cols = parseCSVLine(lines[r]);
    const get = (key: string, fallback = "") => {
      const i = idx(key);
      return i >= 0 && cols[i] !== undefined ? cols[i] : fallback;
    };

    const name = get("clientName");
    const phone = get("phone");
    if (!name) continue;

    const cleanId =
      "cli-" +
      (phone || name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const loyaltyRaw = get("loyaltyTier", "Classic");
    const loyaltyTier =
      loyaltyRaw === "Black Card VIP" || loyaltyRaw === "Gold" ? loyaltyRaw : "Classic";

    const stylistName = get("stylistName", "Vikram Oberoi");
    const serviceName = get("serviceName", "Creative Director Restyle & Blowdry");
    const matchedCatalog =
      SERVICE_CATALOG.find(
        (s) => s.serviceName.toLowerCase() === serviceName.toLowerCase()
      ) ?? SERVICE_CATALOG[0];

    const totalAmount = Number(get("totalAmount")) || matchedCatalog.amount;
    const cycleDays = Number(get("cycleDays")) || matchedCatalog.cycleDays;
    const billingDate = get("billingDate") || "2026-11-15";
    const invoiceNumber =
      get("invoiceNumber") || `TG-CSV-${Date.now().toString().slice(-4)}-${r}`;

    clients.push({
      id: cleanId,
      name,
      phone: phone || "+91 98000 00000",
      email: get("email", `${cleanId}@example.com`),
      loyaltyTier,
      preferredStylist: stylistName,
      hairProfile: `${serviceName} · Imported billing profile`,
      reviewStatus: "Not Requested",
      joinedDate: billingDate,
    });

    const tierRaw = get("stylistTier", "Top Stylist") as StylistTier;
    const paymentRaw = get("paymentMethod", "Card");
    const paymentMethod =
      paymentRaw === "UPI" || paymentRaw === "Cash" || paymentRaw === "Membership"
        ? paymentRaw
        : "Card";

    billings.push({
      id: `bill-${invoiceNumber.toLowerCase().replace(/[^a-z0-9]/g, "")}`,
      invoiceNumber,
      clientId: cleanId,
      billingDate,
      stylistName,
      stylistTier: tierRaw,
      paymentMethod,
      items: [
        {
          serviceName,
          category: matchedCatalog.category,
          zoneId: matchedCatalog.zoneId,
          amount: totalAmount,
          cycleDays,
        },
      ],
      totalAmount,
      recommendedCycleDays: cycleDays,
      notes: get("notes") || undefined,
    });
  }

  return { clients, billings };
}
