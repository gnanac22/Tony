import { promises as fs } from "node:fs";
import path from "node:path";
import { SEED_SALON_DATABASE } from "./seedData";
import type { SalonDatabase } from "./types";

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "salon-db.json");

export async function readSalonDatabase(): Promise<SalonDatabase> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf-8");
    const parsed = JSON.parse(raw) as SalonDatabase;
    if (!parsed || !Array.isArray(parsed.clients) || !Array.isArray(parsed.billings)) {
      throw new Error("Malformed database shape");
    }
    return parsed;
  } catch {
    await writeSalonDatabase(SEED_SALON_DATABASE);
    return SEED_SALON_DATABASE;
  }
}

export async function writeSalonDatabase(db: SalonDatabase): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
}
