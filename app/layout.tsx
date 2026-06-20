import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import { getLocale } from "@/lib/locale";
import { getDir, t } from "@/lib/i18n";
import { LocaleProvider } from "@/components/locale-provider";
import { Header } from "@/components/header";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  display: "swap",
  variable: "--font-cairo",
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: t(locale, "siteName"),
    description: t(locale, "siteTagline"),
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const dir = getDir(locale);

  return (
    <html lang={locale} dir={dir} className={cairo.variable}>
      <body className="min-h-screen bg-gray-50 font-[family-name:var(--font-cairo)] text-gray-900 antialiased">
        <LocaleProvider locale={locale}>
          <Header locale={locale} />
          <main>{children}</main>
        </LocaleProvider>
      </body>
    </html>
  );
}
