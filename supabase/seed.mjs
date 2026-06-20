// Seed script — run with: node supabase/seed.mjs
// Reads from .env.local automatically.

import { readFileSync } from "fs";
import { resolve } from "path";

function loadEnvLocal() {
  try {
    const envPath = resolve(import.meta.dirname, "..", ".env.local");
    const content = readFileSync(envPath, "utf-8");
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx);
      const val = trimmed.slice(eqIdx + 1);
      if (!process.env[key]) process.env[key] = val;
    }
  } catch {}
}

loadEnvLocal();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY env vars.");
  process.exit(1);
}

const cities = [
  { slug: "fes",         name_fr: "Fès",         name_ar: "فاس",           delivery_fee: 15, active: true },
  { slug: "rabat",       name_fr: "Rabat",        name_ar: "الرباط",        delivery_fee: 25, active: true },
  { slug: "temara",      name_fr: "Témara",       name_ar: "تمارة",         delivery_fee: 20, active: true },
  { slug: "casablanca",  name_fr: "Casablanca",   name_ar: "الدار البيضاء", delivery_fee: 30, active: true },
];

async function seed() {
  for (const city of cities) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/cities`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates",
      },
      body: JSON.stringify(city),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(`Failed to upsert ${city.slug}:`, text);
    } else {
      console.log(`✓ ${city.name_fr} (${city.name_ar}) — ${city.delivery_fee} MAD`);
    }
  }

  console.log("\n──────────────────────────────────────────");
  console.log("Rappel : créez le compte admin via le dashboard Supabase");
  console.log("(Authentication > Users > Invite User) et notez l'email.");
  console.log("──────────────────────────────────────────");
}

seed();
