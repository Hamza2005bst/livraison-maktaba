import type { Metadata, Viewport } from "next";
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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#047857",
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: t(locale, "siteName"),
    description: t(locale, "siteTagline"),
    openGraph: {
      title: t(locale, "siteName"),
      description: t(locale, "siteTagline"),
      type: "website",
    },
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
          <footer className="border-t border-gray-200 py-6 text-center text-xs text-gray-400">
            © {new Date().getFullYear()} {t(locale, "siteName")}
          </footer>
        </LocaleProvider>
      </body>
    </html>
  );
}
