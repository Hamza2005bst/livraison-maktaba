"use client";

import { useState } from "react";
import Link from "next/link";
import { useT } from "@/components/locale-provider";

type Order = {
  id: string;
  ref: number;
  created_at: string;
  customer_name: string;
  phone: string;
  delivery_fee: number;
  supplies_amount: number | null;
  total_amount: number;
  status: string;
  cities: { name_fr: string; name_ar: string } | { name_fr: string; name_ar: string }[] | null;
};

const STATUSES = ["all", "new", "preparing", "ready", "delivered"] as const;

const statusLabelKey: Record<string, string> = {
  new: "statusNew",
  preparing: "statusPreparing",
  ready: "statusReady",
  delivered: "statusDelivered",
};

const statusColor: Record<string, string> = {
  new: "bg-blue-100 text-blue-800",
  preparing: "bg-amber-100 text-amber-800",
  ready: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
};

export function OrdersList({ orders }: { orders: Order[] }) {
  const { locale, t } = useT();
  const [filter, setFilter] = useState<string>("all");

  const filtered =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const cityName = (o: Order) => {
    const c = Array.isArray(o.cities) ? o.cities[0] : o.cities;
    return locale === "ar" ? c?.name_ar : c?.name_fr;
  };

  const statusLabel = (s: string) =>
    t((statusLabelKey[s] || s) as Parameters<typeof t>[0]);

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString(locale === "ar" ? "ar-MA" : "fr-MA", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div>
      {/* Filters */}
      <div className="mb-4 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              filter === s
                ? "bg-emerald-700 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {s === "all"
              ? t("all")
              : statusLabel(s)}
          </button>
        ))}
      </div>

      {/* Orders */}
      {filtered.length === 0 ? (
        <p className="py-12 text-center text-gray-400">{t("noOrders")}</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <Link
              key={order.id}
              href={`/admin/orders/${order.id}`}
              className="block rounded-lg border border-gray-200 bg-white p-4 transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-emerald-700">
                      #{order.ref}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        statusColor[order.status] || "bg-gray-100"
                      }`}
                    >
                      {statusLabel(order.status)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-gray-900">
                    {order.customer_name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {cityName(order)} · {formatDate(order.created_at)}
                  </p>
                </div>
                <div className="text-end">
                  <p className="text-sm font-bold text-gray-900">
                    {order.total_amount?.toFixed(2) || "—"}{" "}
                    <span className="text-xs font-normal">{t("mad")}</span>
                  </p>
                  {order.supplies_amount == null && (
                    <p className="text-xs text-amber-600">
                      {t("toBeDetermined")}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
