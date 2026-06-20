import { getLocale } from "@/lib/locale";
import { t } from "@/lib/i18n";
import { requireAdmin } from "@/lib/auth/dal";
import { OrdersList } from "./orders-list";

export default async function AdminPage() {
  const { supabase } = await requireAdmin();
  const locale = await getLocale();

  const { data: orders } = await supabase
    .from("orders")
    .select("id, ref, created_at, customer_name, phone, city_id, delivery_fee, supplies_amount, total_amount, status, cities(name_fr, name_ar)")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h3 className="mb-4 text-lg font-semibold text-gray-700">
        {t(locale, "allOrders")}
      </h3>
      <OrdersList orders={orders || []} />
    </div>
  );
}
