"use client";

import { useT } from "./locale-provider";

export function LocaleToggle() {
  const { t, toggleLocale, isPending } = useT();

  return (
    <button
      onClick={toggleLocale}
      disabled={isPending}
      className="rounded-md border border-white/30 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/10 disabled:opacity-50"
    >
      {t("toggleLocale")}
    </button>
  );
}
