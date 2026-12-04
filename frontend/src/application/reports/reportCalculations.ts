/**
 * Report selection and aggregation rules.
 * This module is framework-independent and does not generate files.
 */
import {
  getActiveDayCount,
  getMonthTransactions,
  sumIncome,
} from "../income/incomeCalculations";
import {
  getPaymentMethodTotals,
  getMostUsedPaymentMethod,
} from "../payments/paymentMethodCalculations";
import { getWorkWeekStart } from "../../domain/rules/workWeek";

export interface ReportTransaction {
  id: string;
  date: string;
  amount: number;
  method: string;
  note: string;
}

const weekStart = getWorkWeekStart;
const monthLabel = (value: string) => {
  const [year, month] = value.split("-").map(Number);
  const label = new Intl.DateTimeFormat("es-ES", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, 1));
  return label.charAt(0).toUpperCase() + label.slice(1);
};
const longDate = (value: string) =>
  new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));

export type ReportType =
  | "Semanal"
  | "Mensual"
  | "Anual"
  | "Comparación"
  | "Métodos de pago";

export interface ReportSummaryItem {
  label: string;
  value: string;
}

export interface AnnualReportMonth {
  key: string;
  period: string;
  movements: number;
  total: number;
}

export function getPreviousMonthKey(month: string): string {
  const [year, monthNumber] = month.split("-").map(Number);
  const date = new Date(year, monthNumber - 2, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function buildReportData(
  transactions: ReportTransaction[],
  selectedMonth: string,
  type: ReportType,
  methods: string[],
) {
  const monthlyTransactions = getMonthTransactions(transactions, selectedMonth);
  const previousMonth = getPreviousMonthKey(selectedMonth);
  const previousTransactions = getMonthTransactions(
    transactions,
    previousMonth,
  );
  const annualTransactions = transactions.filter((transaction) =>
    transaction.date.startsWith(`${selectedMonth.slice(0, 4)}-`),
  );

  const latestWeek = [
    ...new Set(monthlyTransactions.map((item) => weekStart(item.date))),
  ]
    .sort()
    .at(-1);
  const weeklyTransactions = latestWeek
    ? transactions.filter(
        (transaction) => weekStart(transaction.date) === latestWeek,
      )
    : [];

  const reportTransactions =
    type === "Anual"
      ? annualTransactions
      : type === "Semanal"
        ? weeklyTransactions
        : type === "Comparación"
          ? [...previousTransactions, ...monthlyTransactions]
          : monthlyTransactions;

  const reportTotal = sumIncome(reportTransactions);
  const currentTotal = sumIncome(monthlyTransactions);
  const previousTotal = sumIncome(previousTransactions);
  const activeDays = getActiveDayCount(reportTransactions);
  const methodTotalsRecord = getPaymentMethodTotals(
    reportTransactions,
    methods,
  );
  const methodTotals = methods.map((method) => ({
    method,
    amount: methodTotalsRecord[method] ?? 0,
    movements: reportTransactions.filter(
      (transaction) => transaction.method === method,
    ).length,
  }));
  const topMethod = getMostUsedPaymentMethod(methodTotalsRecord);
  const variation =
    previousTotal > 0
      ? ((currentTotal - previousTotal) / previousTotal) * 100
      : currentTotal > 0
        ? 100
        : 0;

  const annualBreakdown: AnnualReportMonth[] = Array.from(
    { length: 12 },
    (_, index) => {
      const key = `${selectedMonth.slice(0, 4)}-${String(index + 1).padStart(2, "0")}`;
      const monthTransactions = getMonthTransactions(transactions, key);
      return {
        key,
        period: monthLabel(key),
        movements: monthTransactions.length,
        total: sumIncome(monthTransactions),
      };
    },
  );

  const periodLabel =
    type === "Semanal"
      ? latestWeek
        ? `Semana del ${longDate(latestWeek)}`
        : `Semana de ${monthLabel(selectedMonth)}`
      : type === "Anual"
        ? `Año ${selectedMonth.slice(0, 4)}`
        : type === "Comparación"
          ? `${monthLabel(previousMonth)} vs. ${monthLabel(selectedMonth)}`
          : monthLabel(selectedMonth);

  return {
    type,
    selectedMonth,
    previousMonth,
    monthlyTransactions,
    previousTransactions,
    annualTransactions,
    weeklyTransactions,
    reportTransactions,
    reportTotal,
    currentTotal,
    previousTotal,
    activeDays,
    methodTotals,
    topMethod,
    variation,
    annualBreakdown,
    latestWeek,
    periodLabel,
  };
}

export function buildReportSummary(
  data: ReturnType<typeof buildReportData>,
  money: (value: number) => string,
): ReportSummaryItem[] {
  if (data.type === "Comparación") {
    return [
      { label: "MES ACTUAL", value: money(data.currentTotal) },
      { label: "MES ANTERIOR", value: money(data.previousTotal) },
      {
        label: "DIFERENCIA",
        value: money(data.currentTotal - data.previousTotal),
      },
      { label: "VARIACIÓN", value: `${data.variation.toFixed(1)}%` },
    ];
  }
  if (data.type === "Métodos de pago") {
    return [
      { label: "INGRESOS TOTALES", value: money(data.reportTotal) },
      {
        label: "MÉTODOS ACTIVOS",
        value: String(
          data.methodTotals.filter((item) => item.amount > 0).length,
        ),
      },
      { label: "MÉTODO PRINCIPAL", value: data.topMethod?.[0] ?? "Sin datos" },
      { label: "MOVIMIENTOS", value: String(data.reportTransactions.length) },
    ];
  }
  return [
    { label: "INGRESOS TOTALES", value: money(data.reportTotal) },
    { label: "MOVIMIENTOS", value: String(data.reportTransactions.length) },
    { label: "DÍAS CON ACTIVIDAD", value: String(data.activeDays) },
    {
      label: "PROMEDIO DIARIO",
      value: money(data.activeDays ? data.reportTotal / data.activeDays : 0),
    },
  ];
}
