"use client";

import { useT } from "@/components/locale-provider";

type OrderData = {
  ref: number;
  customerName: string;
  phone: string;
  cityName: string;
  address: string;
  schoolName: string;
  schoolLevel: string;
  notes: string | null;
  deliveryFee: number;
  createdAt: string;
  imageUrl: string | null;
};

export function DownloadOrderButton({ order }: { order: OrderData }) {
  const { locale, t } = useT();

  function handleDownload() {
    const dir = locale === "ar" ? "rtl" : "ltr";
    const date = new Date(order.createdAt).toLocaleDateString(
      locale === "ar" ? "ar-MA" : "fr-MA",
      { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" }
    );

    const rows = [
      [t("orderRef"), `#${order.ref}`],
      [t("date"), date],
      [t("fullName"), order.customerName],
      [t("phone"), order.phone],
      [t("city"), order.cityName],
      [t("address"), order.address],
      [t("schoolName"), order.schoolName],
      [t("schoolLevel"), order.schoolLevel],
      [t("deliveryFee"), `${order.deliveryFee.toFixed(2)} ${t("mad")}`],
    ];

    if (order.notes) {
      rows.push([t("notes"), order.notes]);
    }

    const tableRows = rows
      .map(
        ([label, value]) =>
          `<tr><td style="padding:6px 12px;font-weight:600;color:#555;white-space:nowrap;border-bottom:1px solid #eee">${label}</td><td style="padding:6px 12px;border-bottom:1px solid #eee">${value}</td></tr>`
      )
      .join("");

    const imageSection = order.imageUrl
      ? `<div style="margin-top:24px">
           <p style="font-weight:600;color:#555;margin-bottom:8px">${t("listImage")}</p>
           <img src="${order.imageUrl}" style="max-width:100%;max-height:600px;border:1px solid #ddd;border-radius:8px" />
         </div>`
      : "";

    const html = `<!DOCTYPE html>
<html lang="${locale}" dir="${dir}">
<head>
  <meta charset="utf-8">
  <title>${t("orderSummary")} #${order.ref}</title>
  <style>
    body { font-family: 'Cairo', 'Segoe UI', sans-serif; max-width: 700px; margin: 0 auto; padding: 24px; color: #333; }
    @media print { body { padding: 0; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div style="text-align:center;margin-bottom:24px">
    <h1 style="color:#047857;margin:0">${t("siteName")}</h1>
    <p style="color:#888;margin:4px 0">${t("orderSummary")} #${order.ref}</p>
  </div>
  <table style="width:100%;border-collapse:collapse;font-size:14px">
    ${tableRows}
  </table>
  ${imageSection}
  <div style="margin-top:32px;text-align:center">
    <button class="no-print" onclick="window.print()" style="background:#047857;color:white;border:none;padding:10px 24px;border-radius:8px;font-size:14px;cursor:pointer">
      ${t("printOrder")}
    </button>
  </div>
</body>
</html>`;

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
    }
  }

  return (
    <button
      onClick={handleDownload}
      className="flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800"
    >
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      {t("downloadOrder")}
    </button>
  );
}
