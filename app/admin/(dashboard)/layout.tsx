import { getLocale } from "@/lib/locale";
import { t } from "@/lib/i18n";
import { requireAdmin } from "@/lib/auth/dal";
import { AdminHeader } from "../admin-header";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  const locale = await getLocale();

  return (
    <div>
      <AdminHeader />
      <div className="mx-auto max-w-4xl px-4 py-6">
        <h2 className="mb-4 text-xl font-bold text-gray-800">
          {t(locale, "adminPanel")}
        </h2>
        {children}
      </div>
    </div>
  );
}
