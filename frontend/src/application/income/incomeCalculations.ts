/**
 * Pure income calculations shared by dashboard, statistics and reports.
 * These functions do not depend on React, browser storage or Supabase.
 */
export interface IncomeRecord {
  date: string;
  amount: number;
  method: string;
}

export function getMonthTransactions<T extends IncomeRecord>(
  transactions: T[],
  month: string,
): T[] {
  return transactions.filter((transaction) => transaction.date.startsWith(`${month}-`));
}

export function sumIncome<T extends IncomeRecord>(transactions: T[]): number {
  return transactions.reduce((total, transaction) => total + transaction.amount, 0);
}

export function getActiveDayCount<T extends IncomeRecord>(transactions: T[]): number {
  return new Set(transactions.map((transaction) => transaction.date)).size;
}

export function getDailyIncomeTotals<T extends IncomeRecord>(
  transactions: T[],
): Map<string, number> {
  const totals = new Map<string, number>();
  for (const transaction of transactions) {
    totals.set(transaction.date, (totals.get(transaction.date) ?? 0) + transaction.amount);
  }
  return totals;
}

export function getBestIncomeDay<T extends IncomeRecord>(
  transactions: T[],
): [string, number] | undefined {
  return [...getDailyIncomeTotals(transactions).entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
}

export function getIncomeByPaymentMethod<T extends IncomeRecord>(
  transactions: T[],
  methods: string[],
): Record<string, number> {
  const totals: Record<string, number> = Object.fromEntries(methods.map((method) => [method, 0]));
  for (const transaction of transactions) {
    totals[transaction.method] = (totals[transaction.method] ?? 0) + transaction.amount;
  }
  return totals;
}

export function getPercentageChange(current: number, previous: number): number | null {
  return previous > 0 ? ((current - previous) / previous) * 100 : null;
}

export function getAnnualIncomeTotals<T extends IncomeRecord>(
  transactions: T[],
  year: string,
): number[] {
  return Array.from({ length: 12 }, (_, index) => {
    const month = `${year}-${String(index + 1).padStart(2, "0")}`;
    return sumIncome(getMonthTransactions(transactions, month));
  });
}
