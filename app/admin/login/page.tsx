import { getLocale } from "@/lib/locale";
import { t } from "@/lib/i18n";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const locale = await getLocale();

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-center text-2xl font-bold text-emerald-800">
          {t(locale, "login")}
        </h1>
        <LoginForm />
      </div>
    </div>
  );
}
