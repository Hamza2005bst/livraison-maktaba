import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 text-center">
      <div>
        <h1 className="text-6xl font-bold text-gray-300">404</h1>
        <p className="mt-4 text-gray-500">Page introuvable / الصفحة غير موجودة</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-emerald-700 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-emerald-800"
        >
          Accueil / الرئيسية
        </Link>
      </div>
    </div>
  );
}
