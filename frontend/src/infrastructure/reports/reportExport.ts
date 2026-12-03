import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import type { ReportTransaction, ReportType, ReportSummaryItem } from "../../application/reports/reportCalculations";

export interface ReportBusinessProfile {
  businessName: string;
}

const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
const longDate = (value: string) => new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${value}T12:00:00`));
const monthLabel = (value: string) => {
  const [year, month] = value.split("-").map(Number);
  const label = new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric" }).format(new Date(year, month - 1, 1));
  return label.charAt(0).toUpperCase() + label.slice(1);
};

export interface ReportExportData {
  type: ReportType;
  selectedMonth: string;
  previousMonth: string;
  periodLabel: string;
  summary: ReportSummaryItem[];
  reportTransactions: ReportTransaction[];
  reportTotal: number;
  currentTotal: number;
  previousTotal: number;
  monthlyTransactions: ReportTransaction[];
  previousTransactions: ReportTransaction[];
  methodTotals: Array<{ method: string; amount: number; movements: number }>;
  annualBreakdown: Array<{ period: string; movements: number; total: number }>;
  profile: ReportBusinessProfile;
}

function createFileBase(type: ReportType, selectedMonth: string) {
  return `Mistage_Beauty_${type.replace(/ /g, "_")}_${selectedMonth}`;
}

async function loadLogoDataUrl(): Promise<string> {
  const response = await fetch("/mistage-beauty-logo.png");
  if (!response.ok) throw new Error("No se pudo cargar el logotipo del informe.");
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("No se pudo procesar el logotipo del informe."));
    reader.readAsDataURL(blob);
  });
}

export async function exportReportPdf(data: ReportExportData): Promise<void> {
  const doc = new jsPDF({ unit: "mm", format: "letter" });
  const logo = await loadLogoDataUrl();
  doc.setFillColor(250, 248, 244);
  doc.rect(0, 0, 216, 279, "F");
  doc.setFillColor(206, 145, 145);
  doc.rect(0, 0, 216, 5, "F");
  doc.addImage(logo, "PNG", 16, 12, 34, 34);
  doc.setTextColor(63, 52, 50);
  doc.setFont("times", "bold");
  doc.setFontSize(23);
  doc.text("Informe de ingresos", 16, 59);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(164, 139, 135);
  doc.text(`${data.type.toUpperCase()}  ·  ${data.periodLabel.toUpperCase()}`, 16, 66);
  doc.setDrawColor(232, 223, 218);
  doc.line(16, 72, 200, 72);

  data.summary.forEach(({ label, value }, index) => {
    const x = 16 + (index % 2) * 94;
    const y = 82 + Math.floor(index / 2) * 23;
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(x, y, 88, 17, 2, 2, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(164, 139, 135);
    doc.text(label, x + 5, y + 6);
    doc.setFont("times", "bold");
    doc.setFontSize(13);
    doc.setTextColor(63, 52, 50);
    doc.text(value, x + 5, y + 13);
  });

  doc.setFont("times", "bold");
  doc.setFontSize(14);
  const primaryTitle = data.type === "Comparación"
    ? "Comparación entre períodos"
    : data.type === "Anual"
      ? "Resumen mensual del año"
      : "Distribución por método de pago";
  doc.text(primaryTitle, 16, 134);
  const primaryHead = data.type === "Comparación"
    ? [["Período", "Movimientos", "Total", "Promedio"]]
    : data.type === "Anual"
      ? [["Mes", "Movimientos", "Total", "% anual"]]
      : [["Método", "Movimientos", "Total", "% del ingreso"]];
  const primaryBody = data.type === "Comparación"
    ? [
        [monthLabel(data.previousMonth), String(data.previousTransactions.length), money(data.previousTotal), money(data.previousTransactions.length ? data.previousTotal / data.previousTransactions.length : 0)],
        [monthLabel(data.selectedMonth), String(data.monthlyTransactions.length), money(data.currentTotal), money(data.monthlyTransactions.length ? data.currentTotal / data.monthlyTransactions.length : 0)],
      ]
    : data.type === "Anual"
      ? data.annualBreakdown.map((item) => [item.period, String(item.movements), money(item.total), `${data.reportTotal ? Math.round((item.total / data.reportTotal) * 100) : 0}%`])
      : data.methodTotals.map((item) => [item.method, String(item.movements), money(item.amount), `${data.reportTotal ? Math.round((item.amount / data.reportTotal) * 100) : 0}%`]);

  autoTable(doc, {
    startY: 140,
    head: primaryHead,
    body: primaryBody,
    theme: "plain",
    headStyles: { fillColor: [237, 234, 227], textColor: [63, 52, 50], fontSize: 7, fontStyle: "bold" },
    bodyStyles: { fillColor: [255, 255, 255], textColor: [99, 82, 78], fontSize: 7 },
    alternateRowStyles: { fillColor: [249, 246, 243] },
    margin: { left: 16, right: 16 },
  });

  if (data.type !== "Métodos de pago") {
    const tableStart = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;
    doc.setFont("times", "bold");
    doc.setFontSize(14);
    doc.setTextColor(63, 52, 50);
    doc.text(data.type === "Comparación" ? "Movimientos de ambos períodos" : "Detalle de movimientos", 16, tableStart);
    autoTable(doc, {
      startY: tableStart + 6,
      head: [["Fecha", "Servicio", "Método", "Ingreso"]],
      body: data.reportTransactions.map((transaction) => [longDate(transaction.date), transaction.note || "Servicio de uñas", transaction.method, money(transaction.amount)]),
      theme: "striped",
      headStyles: { fillColor: [206, 145, 145], textColor: [255, 255, 255], fontSize: 7 },
      bodyStyles: { textColor: [75, 61, 58], fontSize: 7 },
      alternateRowStyles: { fillColor: [249, 246, 243] },
      margin: { left: 16, right: 16, bottom: 18 },
    });
  }

  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(164, 139, 135);
    doc.text(`${data.profile.businessName} · Mistage Beauty Income Tracker`, 16, 270);
    doc.text(`Página ${page} de ${pageCount}`, 200, 270, { align: "right" });
  }
  doc.save(`${createFileBase(data.type, data.selectedMonth)}.pdf`);
}

export function exportReportExcel(data: ReportExportData): void {
  const workbook = XLSX.utils.book_new();
  const summaryRows = [
    [data.profile.businessName.toUpperCase(), "INFORME DE INGRESOS"],
    ["Tipo de informe", data.type],
    ["Período", data.periodLabel],
    [],
    ["Resumen", "Valor"],
    ...data.summary.map(({ label, value }) => [label, value]),
  ];
  const summarySheet = XLSX.utils.aoa_to_sheet(summaryRows);
  summarySheet["!cols"] = [{ wch: 26 }, { wch: 22 }];
  XLSX.utils.book_append_sheet(workbook, summarySheet, "Resumen");

  if (data.type !== "Métodos de pago") {
    const transactionSheet = XLSX.utils.json_to_sheet(data.reportTransactions.map((transaction) => ({
      Fecha: transaction.date,
      Período: data.type === "Comparación"
        ? monthLabel(transaction.date.startsWith(data.previousMonth) ? data.previousMonth : data.selectedMonth)
        : monthLabel(transaction.date.slice(0, 7)),
      Servicio: transaction.note || "Servicio de uñas",
      "Método de pago": transaction.method,
      Ingreso: transaction.amount,
    })));
    transactionSheet["!cols"] = [{ wch: 14 }, { wch: 22 }, { wch: 30 }, { wch: 18 }, { wch: 14 }];
    XLSX.utils.book_append_sheet(workbook, transactionSheet, "Movimientos");
  }

  const methodSheet = XLSX.utils.json_to_sheet(data.methodTotals.map((item) => ({
    Método: item.method,
    Movimientos: item.movements,
    Total: item.amount,
    "Porcentaje del ingreso": data.reportTotal ? item.amount / data.reportTotal : 0,
  })));
  methodSheet["!cols"] = [{ wch: 18 }, { wch: 16 }, { wch: 14 }, { wch: 24 }];
  XLSX.utils.book_append_sheet(workbook, methodSheet, "Métodos de pago");

  if (data.type === "Anual") {
    const annualSheet = XLSX.utils.json_to_sheet(data.annualBreakdown.map((item) => ({ Mes: item.period, Movimientos: item.movements, Total: item.total })));
    annualSheet["!cols"] = [{ wch: 20 }, { wch: 16 }, { wch: 14 }];
    XLSX.utils.book_append_sheet(workbook, annualSheet, "Resumen mensual");
  }

  if (data.type === "Comparación") {
    const comparisonSheet = XLSX.utils.json_to_sheet([
      { Período: monthLabel(data.previousMonth), Movimientos: data.previousTransactions.length, Total: data.previousTotal, Promedio: data.previousTransactions.length ? data.previousTotal / data.previousTransactions.length : 0 },
      { Período: monthLabel(data.selectedMonth), Movimientos: data.monthlyTransactions.length, Total: data.currentTotal, Promedio: data.monthlyTransactions.length ? data.currentTotal / data.monthlyTransactions.length : 0 },
    ]);
    comparisonSheet["!cols"] = [{ wch: 22 }, { wch: 16 }, { wch: 14 }, { wch: 14 }];
    XLSX.utils.book_append_sheet(workbook, comparisonSheet, "Comparación");
  }

  XLSX.writeFile(workbook, `${createFileBase(data.type, data.selectedMonth)}.xlsx`);
}
