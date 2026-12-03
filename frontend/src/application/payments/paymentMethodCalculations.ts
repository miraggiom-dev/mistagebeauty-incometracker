/**
 * Payment-method aggregations shared by statistics and reports.
 * Pure functions: no React, browser storage or persistence dependencies.
 */
import type { IncomeRecord } from "../income/incomeCalculations";

export function getPaymentMethodTotals<T extends IncomeRecord>(
  transactions: T[],
  methods: string[] = [],
): Record<string, number> {
  const totals: Record<string, number> = Object.fromEntries(methods.map((method) => [method, 0]));
  for (const transaction of transactions) {
    totals[transaction.method] = (totals[transaction.method] ?? 0) + transaction.amount;
  }
  return totals;
}

export function getMostUsedPaymentMethod(totals: Record<string, number>): [string, number] | undefined {
  return Object.entries(totals)
    .filter(([, amount]) => amount > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
}

export function getPaymentMethodDistribution(totals: Record<string, number>): Record<string, number> {
  const total = Object.values(totals).reduce((sum, amount) => sum + amount, 0);
  return Object.fromEntries(
    Object.entries(totals).map(([method, amount]) => [method, total > 0 ? (amount / total) * 100 : 0]),
  );
}
