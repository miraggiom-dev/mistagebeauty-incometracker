import type { BackupData, BusinessProfile, Transaction } from "../../features/shared/model";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isDateKey = (value: unknown): value is string =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  (() => {
    const [year, month, day] = value.split("-").map(Number);
    const parsed = new Date(year, month - 1, day);
    return parsed.getFullYear() === year &&
      parsed.getMonth() === month - 1 &&
      parsed.getDate() === day;
  })();

const isTransaction = (value: unknown): value is Transaction => {
  if (!isRecord(value)) return false;
  return typeof value.id === "number" && Number.isSafeInteger(value.id) &&
    isDateKey(value.date) &&
    typeof value.amount === "number" &&
    Number.isFinite(value.amount) &&
    value.amount > 0 &&
    typeof value.method === "string" &&
    value.method.trim().length > 0 &&
    typeof value.note === "string";
};

const isBusinessProfile = (value: unknown): value is BusinessProfile =>
  isRecord(value) &&
  typeof value.businessName === "string" &&
  typeof value.ownerName === "string" &&
  typeof value.description === "string";

/** Validates imported backup data before any application state is replaced. */
export function validateBackup(value: unknown): value is BackupData {
  if (!isRecord(value)) return false;
  if (![1, 2].includes(Number(value.version))) return false;
  if (typeof value.createdAt !== "string" || Number.isNaN(Date.parse(value.createdAt))) return false;
  if (!Array.isArray(value.transactions) || !value.transactions.every(isTransaction)) return false;
  const transactionIds = value.transactions.map((item) => (item as Transaction).id);
  if (new Set(transactionIds).size !== transactionIds.length) return false;
  if (!Array.isArray(value.paymentMethods) || !value.paymentMethods.every((item) => typeof item === "string" && item.trim().length > 0)) return false;
  if (new Set(value.paymentMethods).size !== value.paymentMethods.length) return false;
  if (value.activePaymentMethods !== undefined &&
      (!Array.isArray(value.activePaymentMethods) ||
       (value.paymentMethods.length > 0 && value.activePaymentMethods.length === 0) ||
       !value.activePaymentMethods.every((item) =>
         typeof item === "string" &&
         (value.paymentMethods as unknown[]).includes(item)))) return false;
  if (value.paymentMethodColors !== undefined &&
      (!isRecord(value.paymentMethodColors) ||
       !Object.values(value.paymentMethodColors).every((color) => typeof color === "string"))) return false;
  if (value.businessProfile !== undefined && !isBusinessProfile(value.businessProfile)) return false;
  if (value.monthlyGoal !== undefined &&
      (typeof value.monthlyGoal !== "number" || !Number.isFinite(value.monthlyGoal) || value.monthlyGoal < 0)) return false;
  if (value.selectedMonth !== undefined &&
      (typeof value.selectedMonth !== "string" ||
       !/^\d{4}-(0[1-9]|1[0-2])$/.test(value.selectedMonth))) return false;
  return true;
}
