import Link from "next/link";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/i18n";

export default async function MerciPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const locale = await getLocale();
  const { ref } = await searchParams;

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
        <svg
          className="h-8 w-8 text-emerald-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>

      <h1 className="text-3xl font-bold text-emerald-800">
        {t(locale, "thankYou")}
      </h1>

      {ref && (
        <p className="mt-4 text-lg">
          <span className="text-gray-600">{t(locale, "orderRef")} : </span>
          <span className="font-bold text-emerald-700">#{ref}</span>
        </p>
      )}

      <p className="mt-4 text-gray-600">{t(locale, "thankYouMessage")}</p>

      <div className="mt-4 inline-block rounded-full bg-amber-100 px-4 py-2 text-sm font-medium text-amber-800">
        {t(locale, "cod")}
      </div>

      <div className="mt-8">
        <Link
          href="/"
          className="rounded-lg bg-emerald-700 px-6 py-3 font-medium text-white transition-colors hover:bg-emerald-800"
        >
          {t(locale, "backHome")}
        </Link>
      </div>
    </div>
  );
}
