import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/i18n";
import { requireAdmin } from "@/lib/auth/dal";
import { getAdminClient } from "@/lib/supabase/admin";
import { formatDate } from "@/lib/format";
import { OrderDetail } from "./order-detail";
import { DownloadOrderButton } from "./download-order";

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
    .select("*, cities(name_fr, name_ar)")
    .eq("id", id)
    .single();

  if (!order) notFound();

  const city = Array.isArray(order.cities) ? order.cities[0] : order.cities;
  const cityName = locale === "ar" ? city?.name_ar : city?.name_fr;

  let imageUrl: string | null = null;
  if (order.list_image_path) {
    const { data } = await getAdminClient()
      .storage.from("supply-lists")
      .createSignedUrl(order.list_image_path, 300);
    imageUrl = data?.signedUrl || null;
  }

  const orderData = {
    ref: order.ref,
    customerName: order.customer_name,
    phone: order.phone,
    cityName: cityName || "",
    address: order.address,
    schoolName: order.school_name,
    schoolLevel: order.school_level,
    notes: order.notes,
    deliveryFee: order.delivery_fee,
    createdAt: order.created_at,
    imageUrl,
  };

  return (
    <div>
      <div className="mb-6 space-y-3">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1 text-sm text-emerald-700 transition-colors hover:text-emerald-900"
        >
          <svg className="h-4 w-4 rtl:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          {t(locale, "back")}
        </Link>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-700">
            {t(locale, "orderDetail")} #{order.ref}
          </h3>
          <DownloadOrderButton order={orderData} />
        </div>
      </div>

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

        {/* Statut */}
        <OrderDetail
          orderId={order.id}
          currentStatus={order.status}
          deliveryFee={order.delivery_fee}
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
