import { notFound } from "next/navigation";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/i18n";
import { requireAdmin } from "@/lib/auth/dal";
import { getAdminClient } from "@/lib/supabase/admin";
import { formatMAD, formatDate } from "@/lib/format";
import { OrderDetail } from "./order-detail";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdmin();
  const locale = await getLocale();

  const { data: order } = await getAdminClient()
    .from("orders")
    .select(
      "*, cities(name_fr, name_ar)"
    )
    .eq("id", id)
    .single();

  if (!order) notFound();

  const city = Array.isArray(order.cities)
    ? order.cities[0]
    : order.cities;
  const cityName = locale === "ar" ? city?.name_ar : city?.name_fr;

  let imageUrl: string | null = null;
  if (order.list_image_path) {
    const { data } = await getAdminClient()
      .storage.from("supply-lists")
      .createSignedUrl(order.list_image_path, 300);
    imageUrl = data?.signedUrl || null;
  }

  return (
    <div>
      <h3 className="mb-6 text-lg font-semibold text-gray-700">
        {t(locale, "orderDetail")} #{order.ref}
      </h3>

      <div className="space-y-6">
        {/* Info client */}
        <section className="rounded-lg border border-gray-200 bg-white p-4">
          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <InfoRow label={t(locale, "fullName")} value={order.customer_name} />
            <InfoRow
              label={t(locale, "phone")}
              value={
                <a
                  href={`tel:${order.phone}`}
                  className="text-emerald-700 underline"
                  dir="ltr"
                >
                  {order.phone}
                </a>
              }
            />
            <InfoRow label={t(locale, "city")} value={cityName || ""} />
            <InfoRow label={t(locale, "address")} value={order.address} />
            <InfoRow label={t(locale, "schoolName")} value={order.school_name} />
            <InfoRow label={t(locale, "schoolLevel")} value={order.school_level} />
            {order.notes && (
              <InfoRow label={t(locale, "notes")} value={order.notes} />
            )}
            <InfoRow
              label={t(locale, "date")}
              value={formatDate(order.created_at, locale)}
            />
          </dl>
        </section>

        {/* Photo */}
        {imageUrl && (
          <section className="rounded-lg border border-gray-200 bg-white p-4">
            <p className="mb-3 text-sm font-medium text-gray-700">
              {t(locale, "listImage")}
            </p>
            <img
              src={imageUrl}
              alt={t(locale, "listImage")}
              className="max-h-96 w-full rounded-md object-contain"
            />
            <a
              href={imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block rounded-md bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-800 transition-colors hover:bg-emerald-200"
            >
              {t(locale, "downloadImage")}
            </a>
          </section>
        )}

        {/* Prix + Statut (interactive) */}
        <OrderDetail
          orderId={order.id}
          currentStatus={order.status}
          currentSuppliesAmount={order.supplies_amount}
          deliveryFee={order.delivery_fee}
          totalAmount={order.total_amount}
        />
      </div>
    </div>
  );
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs text-gray-500">{label}</dt>
      <dd className="mt-0.5 font-medium text-gray-900">{value}</dd>
    </div>
  );
}
