"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useT } from "@/components/locale-provider";
import { setStatus } from "./actions";

const STATUSES = ["new", "preparing", "ready", "delivered"] as const;

const statusLabelKey: Record<string, string> = {
  new: "statusNew",
  preparing: "statusPreparing",
  ready: "statusReady",
  delivered: "statusDelivered",
};

const statusColor: Record<string, string> = {
  new: "bg-blue-100 text-blue-800 border-blue-300",
  preparing: "bg-amber-100 text-amber-800 border-amber-300",
  ready: "bg-purple-100 text-purple-800 border-purple-300",
  delivered: "bg-green-100 text-green-800 border-green-300",
};

export function OrderDetail({
  orderId,
  currentStatus,
  deliveryFee,
}: {
  orderId: string;
  currentStatus: string;
  deliveryFee: number;
}) {
  const { t } = useT();
  const router = useRouter();

  const [status, setStatusLocal] = useState(currentStatus);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleStatusChange(newStatus: string) {
    setSaving(true);
    setError("");
    const result = await setStatus(orderId, newStatus);
    if (result.ok) {
      setStatusLocal(newStatus);
      router.refresh();
    } else {
      setError(t(result.error as Parameters<typeof t>[0]));
    }
    setSaving(false);
  }

  return (
    <section className="space-y-4 rounded-lg border border-gray-200 bg-white p-4">
      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Frais de livraison */}
      <div className="rounded-md bg-gray-50 p-3 text-sm">
        <div className="flex justify-between font-medium">
          <span>{t("deliveryFee")}</span>
          <span>
            {deliveryFee.toFixed(2)} {t("mad")}
          </span>
        </div>
      </div>

      {/* Statut */}
      <div>
        <p className="mb-2 text-sm font-medium text-gray-700">
          {t("status")}
        </p>
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => handleStatusChange(s)}
              disabled={saving || s === status}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${
                s === status
                  ? statusColor[s]
                  : "border-gray-200 bg-white text-gray-500 hover:bg-gray-50"
              }`}
            >
              {t(statusLabelKey[s] as Parameters<typeof t>[0])}
            </button>
          ))}
        </div>
        {status === "ready" && (
          <p className="mt-2 text-xs text-purple-700">
            {t("cod")}
          </p>
        )}
      </div>
    </section>
  );
}
