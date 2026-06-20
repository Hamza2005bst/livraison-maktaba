import { type Locale, t } from "@/lib/i18n";
import { LocaleToggle } from "./locale-toggle";

export function Header({ locale }: { locale: Locale }) {
  return (
    <header className="bg-emerald-700 text-white">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <h1 className="text-lg font-bold">{t(locale, "siteName")}</h1>
        <LocaleToggle />
      </div>
    </header>
  );
}
