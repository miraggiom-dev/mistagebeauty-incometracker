/**
 * Aggregated statistics for a selected calendar month.
 * Monthly attribution always follows each transaction's own date.
 */
import {
  getActiveDayCount,
  getBestIncomeDay,
  getMonthTransactions,
  getPercentageChange,
  getAnnualIncomeTotals,
  sumIncome,
  type IncomeRecord,
} from "../income/incomeCalculations";
import { getPaymentMethodTotals } from "../payments/paymentMethodCalculations";

export function getMonthlyStatistics<T extends IncomeRecord>(
  transactions: T[],
  selectedMonth: string,
  methods: string[],
  previousMonth: string,
) {
  const monthlyTransactions = getMonthTransactions(transactions, selectedMonth);
  const previousTransactions = getMonthTransactions(transactions, previousMonth);
  const total = sumIncome(monthlyTransactions);
  const previousTotal = sumIncome(previousTransactions);

  return {
    monthlyTransactions,
    total,
    activeDays: getActiveDayCount(monthlyTransactions),
    byMethod: getPaymentMethodTotals(monthlyTransactions, methods),
    bestDay: getBestIncomeDay(monthlyTransactions),
    previousTotal,
    monthlyChange: getPercentageChange(total, previousTotal),
    monthHistory: getAnnualIncomeTotals(transactions, selectedMonth.slice(0, 4)),
  };
}
