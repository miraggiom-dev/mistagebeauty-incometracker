import { createContext } from "react";
import { getWorkWeekStart } from "../../domain/rules/workWeek";
export type PaymentMethod = string;
export type Transaction = {
  id: string;
  date: string;
  amount: number;
  method: PaymentMethod;
  note: string;
};
export type UserRole = "Propietaria" | "Asistente";
export type AppUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
};
export type BusinessProfile = {
  businessName: string;
  ownerName: string;
  description: string;
};

// La instalación comienza sin datos de negocio ni cuentas precargadas.
// Los métodos de pago, perfil, objetivo, ingresos y usuarios se configuran
// mediante la cuenta real de la propietaria después de la autenticación.
export const initialMethods: PaymentMethod[] = [];
export const initialUsers: AppUser[] = [];
export const initialProfile: BusinessProfile = {
  businessName: "",
  ownerName: "",
  description: "",
};
export const methodColors: Record<string, string> = {};
export const customColors = [
  "#CE9191",
  "#A48B87",
  "#D9B5AE",
  "#C6B6AF",
  "#B9989B",
  "#C9A77D",
];
export const colorForMethod = (method: string) =>
  methodColors[method] ||
  customColors[
    [...method].reduce((sum, character) => sum + character.charCodeAt(0), 0) %
      customColors.length
  ];
export const PaymentMethodsContext = createContext<{
  methods: string[];
  setMethods: (methods: string[]) => void;
  activeMethods: string[];
  setActiveMethods: (methods: string[]) => void;
  colors: Record<string, string>;
  setColors: (colors: Record<string, string>) => void;
}>({
  methods: initialMethods,
  setMethods: () => undefined,
  activeMethods: initialMethods,
  setActiveMethods: () => undefined,
  colors: methodColors,
  setColors: () => undefined,
});

export const money = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    value,
  );
export const shortDate = (date: string) =>
  new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "short" }).format(
    new Date(`${date}T12:00:00`),
  );
export const longDate = (date: string) =>
  new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
export const monthLabel = (value: string) => {
  const [year, month] = value.split("-").map(Number);
  const label = new Intl.DateTimeFormat("es-ES", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, 1));
  return label.charAt(0).toUpperCase() + label.slice(1);
};
export const localDateKey = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
export const previousMonthKey = (value: string) => {
  const date = new Date(`${value}-01T12:00:00`);
  date.setMonth(date.getMonth() - 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
};
export function weekStart(date: string) {
  return getWorkWeekStart(date);
}
export type BackupData = {
  version: number;
  createdAt: string;
  transactions: Transaction[];
  paymentMethods: string[];
  activePaymentMethods?: string[];
  paymentMethodColors?: Record<string, string>;
  businessProfile?: BusinessProfile;
  monthlyGoal?: number;
  selectedMonth?: string;
};
