"use client";

import { useRouter } from "next/navigation";
import { useT } from "@/components/locale-provider";
import { logout } from "./login/actions";

export function AdminHeader() {
  const { t } = useT();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <span className="text-sm font-semibold text-gray-700">
          {t("adminPanel")}
        </span>
        <button
          onClick={handleLogout}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-600 transition-colors hover:bg-gray-50"
        >
          {t("logout")}
        </button>
      </div>
    </div>
  );
}
