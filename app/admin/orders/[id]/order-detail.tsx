"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useT } from "@/components/locale-provider";
import { setStatus, setSuppliesAmount } from "./actions";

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
  currentSuppliesAmount,
  deliveryFee,
  totalAmount,
}: {
  orderId: string;
  currentStatus: string;
  currentSuppliesAmount: number | null;
  deliveryFee: number;
  totalAmount: number;
}) {
  const { t } = useT();
  const router = useRouter();

  const [status, setStatusLocal] = useState(currentStatus);
  const [amount, setAmount] = useState(
    currentSuppliesAmount?.toString() || ""
  );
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

  async function handleSaveAmount() {
    const num = parseFloat(amount);
    if (isNaN(num) || num < 0) {
      setError(t("required"));
      return;
    }
    setSaving(true);
    setError("");
    const result = await setSuppliesAmount(orderId, num);
    if (result.ok) {
      router.refresh();
    } else {
      setError(t(result.error as Parameters<typeof t>[0]));
    }
    setSaving(false);
  }

  const computedTotal =
    (amount && !isNaN(parseFloat(amount)) ? parseFloat(amount) : 0) +
    deliveryFee;

  return (
    <section className="space-y-4 rounded-lg border border-gray-200 bg-white p-4">
      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Montants */}
      <div>
        <p className="mb-2 text-sm font-medium text-gray-700">
          {t("setPrice")}
        </p>
        <div className="flex items-end gap-2">
          <label className="flex-1">
            <span className="mb-1 block text-xs text-gray-500">
              {t("suppliesPrice")} ({t("mad")})
            </span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              dir="ltr"
              className="input"
            />
          </label>
          <button
            onClick={handleSaveAmount}
            disabled={saving}
            className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-800 disabled:opacity-50"
          >
            {t("save")}
          </button>
        </div>

        <div className="mt-3 rounded-md bg-gray-50 p-3 text-sm">
          <div className="flex justify-between">
            <span>{t("suppliesPrice")}</span>
            <span>
              {amount && !isNaN(parseFloat(amount))
                ? `${parseFloat(amount).toFixed(2)} ${t("mad")}`
                : t("toBeDetermined")}
            </span>
          </div>
          <div className="mt-1 flex justify-between">
            <span>{t("deliveryFee")}</span>
            <span>
              {deliveryFee.toFixed(2)} {t("mad")}
            </span>
          </div>
          <hr className="my-2 border-gray-200" />
          <div className="flex justify-between font-bold">
            <span>{t("total")}</span>
            <span>
              {computedTotal.toFixed(2)} {t("mad")}
            </span>
          </div>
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
