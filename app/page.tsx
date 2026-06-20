import { getLocale } from "@/lib/locale";
import { t } from "@/lib/i18n";
import { OrderForm } from "@/components/order-form";

async function getCities() {
  try {
    const { getAdminClient } = await import("@/lib/supabase/admin");
    const { data } = await getAdminClient()
      .from("cities")
      .select("id, slug, name_fr, name_ar, delivery_fee")
      .eq("active", true)
      .order("delivery_fee", { ascending: true });
    return data || [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const locale = await getLocale();
  const cities = await getCities();

  return (
    <div>
      <section className="bg-gradient-to-b from-emerald-50 to-white px-4 py-12 text-center">
        <h2 className="mx-auto max-w-lg text-3xl font-bold text-emerald-800 sm:text-4xl">
          {t(locale, "heroTitle")}
        </h2>
        <p className="mx-auto mt-4 max-w-md text-lg text-gray-600">
          {t(locale, "heroDescription")}
        </p>
        <div className="mt-6">
          <span className="inline-block rounded-full bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-800">
            {t(locale, "cod")}
          </span>
        </div>
      </section>

      <OrderForm cities={cities} />
    </div>
  );
}
