import { getLocale } from "@/lib/locale";
import { t } from "@/lib/i18n";

export default async function HomePage() {
  const locale = await getLocale();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 text-center">
      <h2 className="text-3xl font-bold text-emerald-800 sm:text-4xl">
        {t(locale, "heroTitle")}
      </h2>
      <p className="mt-4 text-lg text-gray-600">
        {t(locale, "heroDescription")}
      </p>
      <div className="mt-8">
        <span className="inline-block rounded-full bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-800">
          {t(locale, "cod")}
        </span>
      </div>
    </div>
  );
}
