import { cookies } from "next/headers";
import { type Locale, defaultLocale } from "./i18n";

export async function getLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const val = cookieStore.get("locale")?.value;
  if (val === "ar" || val === "fr") return val;
  return defaultLocale;
}
