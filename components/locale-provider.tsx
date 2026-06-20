"use client";

import {
  createContext,
  useContext,
  useCallback,
  useTransition,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { type Locale, type DictKey, dict } from "@/lib/i18n";

type LocaleContextValue = {
  locale: Locale;
  t: (key: DictKey) => string;
  toggleLocale: () => void;
  isPending: boolean;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const t = useCallback(
    (key: DictKey) => dict[locale][key],
    [locale]
  );

  const toggleLocale = useCallback(() => {
    const next = locale === "ar" ? "fr" : "ar";
    document.cookie = `locale=${next};path=/;max-age=${60 * 60 * 24 * 365}`;
    startTransition(() => {
      router.refresh();
    });
  }, [locale, router]);

  return (
    <LocaleContext value={{ locale, t, toggleLocale, isPending }}>
      {children}
    </LocaleContext>
  );
}

export function useT() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useT must be used within LocaleProvider");
  return ctx;
}
