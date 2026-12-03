import { useEffect, useState } from "react";
import {
  initialMethods,
  initialUsers,
  initialProfile,
  methodColors,
  PaymentMethodsContext,
  type AppUser,
  type BusinessProfile,
  type Transaction,
  localDateKey,
} from "../../features/shared/model";
import type { Page } from "../../types/navigation";
import { authRepository } from "../../infrastructure/auth/SupabaseAuthRepository";
import type { AuthSession } from "../../domain/repositories/AuthRepository";

export function useMistageApp() {
  const [page, setPage] = useState<Page>("dashboard");
  const [selectedMonth, setSelectedMonth] = useState(() =>
    localDateKey().slice(0, 7),
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [paymentMethods, setPaymentMethods] =
    useState<string[]>(initialMethods);
  const [activePaymentMethods, setActivePaymentMethods] =
    useState<string[]>(initialMethods);
  const [paymentMethodColors, setPaymentMethodColors] =
    useState<Record<string, string>>(methodColors);
  const [users, setUsers] = useState<AppUser[]>(initialUsers);
  const [businessProfile, setBusinessProfile] =
    useState<BusinessProfile>(initialProfile);
  const [monthlyGoal, setMonthlyGoal] = useState(0);
  const [editing, setEditing] = useState<Transaction | null | undefined>(
    undefined,
  );
  const [deleting, setDeleting] = useState<Transaction | null>(null);
  const [toast, setToast] = useState("");
  // La sesión comienza vacía. Supabase Auth proporcionará el usuario autenticado.
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const restoreSession = async () => {
      try {
        const session: AuthSession | null = await authRepository.getSession();

        if (mounted) {
          setCurrentUser(session?.user ?? null);
        }
      } catch (error) {
        console.error("Error al recuperar la sesión:", error);

        if (mounted) {
          setCurrentUser(null);
        }
      } finally {
        if (mounted) {
          setAuthLoading(false);
        }
      }
    };

    void restoreSession();

    return () => {
      mounted = false;
    };
  }, []);
  const isOwner = () => currentUser?.role === "Propietaria";

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  };

  const saveTransactions = (next: Transaction[]) => setTransactions(next);
  const saveSelectedMonth = (month: string) => setSelectedMonth(month);
  const saveUsers = (next: AppUser[]) => {
    if (isOwner()) setUsers(next);
  };
  const savePaymentMethods = (next: string[]) => {
    if (isOwner()) setPaymentMethods(next);
  };
  const saveActivePaymentMethods = (next: string[]) => {
    if (isOwner()) setActivePaymentMethods(next);
  };
  const savePaymentColors = (next: Record<string, string>) => {
    if (isOwner()) setPaymentMethodColors(next);
  };
  const saveBusinessProfile = (profile: BusinessProfile) => {
    if (isOwner()) setBusinessProfile(profile);
  };
  const saveMonthlyGoal = (goal: number) => {
    if (isOwner()) setMonthlyGoal(goal);
  };

  const saveTransaction = (
    input: Omit<Transaction, "id"> & { id?: number },
  ) => {
    if (
      !input.date ||
      !Number.isFinite(input.amount) ||
      input.amount <= 0 ||
      !input.method.trim()
    ) {
      notify("Completa la fecha, un monto válido y el método de pago.");
      return;
    }
    if (input.id && !isOwner()) {
      notify("No tienes permiso para editar ingresos.");
      return;
    }
    if (input.id) {
      saveTransactions(
        transactions.map((transaction) =>
          transaction.id === input.id
            ? { ...input, id: input.id! }
            : transaction,
        ),
      );
      notify("Ingreso actualizado");
    } else {
      saveTransactions([...transactions, { ...input, id: Date.now() }]);
      notify("Ingreso registrado");
    }
    saveSelectedMonth(input.date.slice(0, 7));
    setEditing(undefined);
  };
  const deleteTransaction = () => {
    if (!isOwner()) {
      notify("Solo la propietaria puede eliminar ingresos.");
      return;
    }
    if (!deleting) return;
    saveTransactions(
      transactions.filter((transaction) => transaction.id !== deleting.id),
    );
    setDeleting(null);
    notify("Movimiento eliminado");
  };

  const login = async (
    email: string,
    password: string,
  ): Promise<string | null> => {
    try {
      const session = await authRepository.signIn(email, password);
      setCurrentUser(session.user);
      return null;
    } catch (error) {
      return error instanceof Error
        ? error.message
        : "No fue posible iniciar sesión. Inténtalo nuevamente.";
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await authRepository.signOut();
      setCurrentUser(null);
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "No fue posible cerrar la sesión.",
      );
    }
  };

  const createUser = (_input: Omit<AppUser, "id" | "active">) =>
    "Las invitaciones estarán disponibles cuando se conecte la autenticación segura.";
  const updateUser = (_id: string, _input: Omit<AppUser, "id" | "active">) =>
    "La gestión de cuentas se realizará desde el servicio de autenticación.";
  const deleteUser = (_id: string) => undefined;
  const toggleUser = (_id: string) => undefined;

  const savePaymentMethod = (
    original: string | null,
    name: string,
    color: string,
  ) => {
    if (!isOwner())
      return "No tienes permiso para administrar métodos de pago.";
    const normalized = name.trim();
    if (!normalized) return "Escribe un nombre para el método de pago.";
    if (
      paymentMethods.some(
        (method) =>
          method !== original &&
          method.toLowerCase() === normalized.toLowerCase(),
      )
    )
      return "Ya existe un método con este nombre.";
    const nextMethods = original
      ? paymentMethods.map((method) =>
          method === original ? normalized : method,
        )
      : [...paymentMethods, normalized];
    const nextActive = original
      ? activePaymentMethods.map((method) =>
          method === original ? normalized : method,
        )
      : [...activePaymentMethods, normalized];
    const nextColors = { ...paymentMethodColors };
    if (original && original !== normalized) delete nextColors[original];
    nextColors[normalized] = color;
    savePaymentMethods(nextMethods);
    saveActivePaymentMethods([...new Set(nextActive)]);
    savePaymentColors(nextColors);
    if (original && original !== normalized)
      saveTransactions(
        transactions.map((transaction) =>
          transaction.method === original
            ? { ...transaction, method: normalized }
            : transaction,
        ),
      );
    return null;
  };
  const deletePaymentMethod = (method: string) => {
    if (!isOwner())
      return "No tienes permiso para administrar métodos de pago.";
    if (transactions.some((transaction) => transaction.method === method))
      return "No se puede eliminar porque existen movimientos con este método.";
    if (paymentMethods.length === 1)
      return "Debe quedar al menos un método de pago.";
    savePaymentMethods(paymentMethods.filter((item) => item !== method));
    saveActivePaymentMethods(
      activePaymentMethods.filter((item) => item !== method),
    );
    const nextColors = { ...paymentMethodColors };
    delete nextColors[method];
    savePaymentColors(nextColors);
    return null;
  };

  const restoreBackup = (backup: {
    transactions: Transaction[];
    paymentMethods: string[];
    activePaymentMethods?: string[];
    paymentMethodColors?: Record<string, string>;
    businessProfile?: BusinessProfile;
    monthlyGoal?: number;
    selectedMonth?: string;
  }) => {
    if (!isOwner()) {
      notify("Solo la propietaria puede restaurar copias.");
      return;
    }
    saveTransactions(backup.transactions);
    savePaymentMethods(backup.paymentMethods);
    saveActivePaymentMethods(
      backup.activePaymentMethods || backup.paymentMethods,
    );
    savePaymentColors(backup.paymentMethodColors || {});
    if (backup.businessProfile) saveBusinessProfile(backup.businessProfile);
    if (backup.monthlyGoal !== undefined) saveMonthlyGoal(backup.monthlyGoal);
    if (backup.selectedMonth) saveSelectedMonth(backup.selectedMonth);
  };

  return {
    page,
    setPage,
    selectedMonth,
    saveSelectedMonth,
    sidebarCollapsed,
    setSidebarCollapsed,
    transactions,
    paymentMethods,
    activePaymentMethods,
    paymentMethodColors,
    users,
    currentUser,
    authLoading,
    businessProfile,
    monthlyGoal,
    editing,
    setEditing,
    deleting,
    setDeleting,
    toast,
    saveTransactions,
    saveTransaction,
    deleteTransaction,
    saveUsers,
    savePaymentMethods,
    saveActivePaymentMethods,
    savePaymentColors,
    saveBusinessProfile,
    saveMonthlyGoal,
    login,
    logout,
    createUser,
    updateUser,
    deleteUser,
    toggleUser,
    savePaymentMethod,
    deletePaymentMethod,
    restoreBackup,
  };
}
