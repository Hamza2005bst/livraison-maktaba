"use client";

import { useState, useRef, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useT } from "./locale-provider";
import { createOrder } from "@/app/actions";

type City = {
  id: string;
  slug: string;
  name_fr: string;
  name_ar: string;
  delivery_fee: number;
};

export function OrderForm({ cities }: { cities: City[] }) {
  const { locale, t } = useT();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const [selectedCityId, setSelectedCityId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");

  const selectedCity = cities.find((c) => c.id === selectedCityId);
  const deliveryFee = selectedCity?.delivery_fee ?? null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const formData = new FormData(formRef.current!);
    const result = await createOrder(formData);

    if (result.ok) {
      router.push(`/merci?ref=${result.ref}`);
    } else {
      setError(t(result.error as Parameters<typeof t>[0]));
      setSubmitting(false);
    }
  }

  const cityName = (c: City) => (locale === "ar" ? c.name_ar : c.name_fr);

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="mx-auto max-w-lg space-y-5 px-4 py-8"
    >
      <h2 className="text-2xl font-bold text-emerald-800">
        {t("orderNow")}
      </h2>

      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <Field label={t("fullName")}>
        <input
          name="customer_name"
          required
          className="input"
        />
      </Field>

      <Field label={t("phone")}>
        <input
          name="phone"
          type="tel"
          dir="ltr"
          required
          placeholder="06XXXXXXXX"
          className="input"
        />
      </Field>

      <Field label={t("city")}>
        <select
          name="city_id"
          required
          value={selectedCityId}
          onChange={(e) => setSelectedCityId(e.target.value)}
          className="input"
        >
          <option value="">{t("selectCity")}</option>
          {cities.map((c) => (
            <option key={c.id} value={c.id}>
              {cityName(c)}
            </option>
          ))}
        </select>
      </Field>

      {deliveryFee !== null && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm">
          <div className="flex justify-between">
            <span>{t("suppliesPrice")}</span>
            <span className="text-gray-500">{t("toBeDetermined")}</span>
          </div>
          <div className="mt-1 flex justify-between">
            <span>{t("deliveryFee")}</span>
            <span className="font-semibold">
              {deliveryFee.toFixed(2)} {t("mad")}
            </span>
          </div>
          <hr className="my-2 border-emerald-200" />
          <div className="flex justify-between font-bold">
            <span>{t("total")}</span>
            <span className="text-gray-500">{t("toBeDetermined")}</span>
          </div>
          <p className="mt-2 text-xs text-emerald-700">{t("cod")}</p>
        </div>
      )}

      <Field label={t("address")}>
        <textarea
          name="address"
          required
          rows={2}
          className="input"
        />
      </Field>

      <Field label={t("schoolName")}>
        <input name="school_name" required className="input" />
      </Field>

      <Field label={t("schoolLevel")}>
        <input name="school_level" required className="input" />
      </Field>

      <Field label={t("listImage")}>
        <input
          name="list_image"
          type="file"
          accept="image/jpeg,image/png,image/heic,image/heif,image/webp"
          required
          onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}
          className="input file:me-3 file:rounded-md file:border-0 file:bg-emerald-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-emerald-800"
        />
        {fileName && (
          <p className="mt-1 text-xs text-gray-500">{fileName}</p>
        )}
      </Field>

      <Field label={t("notes")}>
        <textarea
          name="notes"
          rows={2}
          placeholder={t("notesPlaceholder")}
          className="input"
        />
      </Field>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-emerald-700 px-4 py-3 text-base font-bold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50"
      >
        {submitting ? t("submitting") : t("submit")}
      </button>
    </form>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </span>
      {children}
    </label>
  );
}
