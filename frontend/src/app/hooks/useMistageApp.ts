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
import type { PaymentMethod } from "../../domain/entities/PaymentMethod";
import { paymentMethodRepository } from "../../infrastructure/payments/SupabasePaymentMethodRepository";
import type { Income } from "../../domain/entities/Income";
import { incomeRepository } from "../../infrastructure/incomes/SupabaseIncomeRepository";
import { businessSettingsRepository } from "../../infrastructure/settings/SupabaseBusinessSettingsRepository";
import { assistantRepository } from "../../infrastructure/assistants/SupabaseAssistantRepository";
import { supabase } from "../../infrastructure/supabase/client";

function mapIncomeToTransaction(
  income: Income,
  methods: PaymentMethod[],
): Transaction {
  const paymentMethod = methods.find(
    (method) => method.id === income.paymentMethodId,
  );

  return {
    id: income.id,
    date: income.date,
    amount: income.amount,
    method: paymentMethod?.name ?? "Método no disponible",
    note: income.note ?? "",
  };
}

export function useMistageApp() {
  const [page, setPage] = useState<Page>("dashboard");
  const [selectedMonth, setSelectedMonth] = useState(() =>
    localDateKey().slice(0, 7),
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [paymentMethods, setPaymentMethods] =
    useState<string[]>(initialMethods);
  const [paymentMethodRecords, setPaymentMethodRecords] = useState<
    PaymentMethod[]
  >([]);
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
  const [passwordSetupRequired, setPasswordSetupRequired] = useState(() => {
    const authParams = `${window.location.hash}&${window.location.search}`;

    return (
      authParams.includes("type=invite") || authParams.includes("type=recovery")
    );
  });

  useEffect(() => {
    let mounted = true;
    let authStateChangedDuringRestore = false;

    const syncSessionFromAnotherTab = async (signedOut: boolean) => {
      authStateChangedDuringRestore = true;

      if (signedOut) {
        if (mounted) {
          setCurrentUser(null);
          setAuthLoading(false);
        }
        return;
      }

      try {
        const session: AuthSession | null = await authRepository.getSession();

        if (mounted) {
          setCurrentUser(session?.user ?? null);
        }
      } catch (error) {
        console.error("Error al sincronizar la sesión:", error);

        if (mounted) {
          setCurrentUser(null);
        }
      } finally {
        if (mounted) {
          setAuthLoading(false);
        }
      }
    };

    const handleStorageChange = (event: StorageEvent) => {
      if (event.storageArea !== window.localStorage) return;

      // Supabase guarda la sesión con una clave similar a:
      // sb-<project-ref>-auth-token
      const isSupabaseAuthKey =
        event.key === null ||
        (event.key.startsWith("sb-") && event.key.endsWith("-auth-token"));

      if (!isSupabaseAuthKey) return;

      void syncSessionFromAnotherTab(event.newValue === null);
    };

    window.addEventListener("storage", handleStorageChange);

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        authStateChangedDuringRestore = true;

        if (mounted) {
          setCurrentUser(null);
          setAuthLoading(false);
        }
      }
    });

    const restoreSession = async () => {
      try {
        const session: AuthSession | null = await authRepository.getSession();

        if (mounted && !authStateChangedDuringRestore) {
          setCurrentUser(session?.user ?? null);
        }
      } catch (error) {
        console.error("Error al recuperar la sesión:", error);

        if (mounted && !authStateChangedDuringRestore) {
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
      window.removeEventListener("storage", handleStorageChange);
      subscription.unsubscribe();
    };
  }, []);
  const isOwner = () => currentUser?.role === "Propietaria";

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  };

  useEffect(() => {
    if (!currentUser) {
      setPaymentMethodRecords([]);
      setPaymentMethods([]);
      setActivePaymentMethods([]);
      setPaymentMethodColors({});
      return;
    }

    let mounted = true;

    const loadPaymentMethods = async () => {
      try {
        const methods = await paymentMethodRepository.findAll();

        if (!mounted) return;

        setPaymentMethodRecords(methods);
        setPaymentMethods(methods.map((method) => method.name));
        setActivePaymentMethods(
          methods
            .filter((method) => method.active)
            .map((method) => method.name),
        );
        setPaymentMethodColors(
          Object.fromEntries(
            methods.map((method) => [method.name, method.color]),
          ),
        );
      } catch (error) {
        console.error("Error al cargar los métodos de pago:", error);

        if (mounted) {
          notify(
            error instanceof Error
              ? error.message
              : "No fue posible cargar los métodos de pago.",
          );
        }
      }
    };

    void loadPaymentMethods();

    return () => {
      mounted = false;
    };
  }, [currentUser?.id]);

  useEffect(() => {
    if (!currentUser) {
      setBusinessProfile(initialProfile);
      setMonthlyGoal(0);
      return;
    }

    let mounted = true;

    const loadBusinessSettings = async () => {
      try {
        const settings = await businessSettingsRepository.find();

        if (!mounted) return;

        if (settings) {
          setBusinessProfile({
            businessName: settings.businessName,
            ownerName: settings.ownerName,
            description: settings.description,
          });
          setMonthlyGoal(settings.monthlyGoal);
        } else {
          setBusinessProfile(initialProfile);
          setMonthlyGoal(0);
        }
      } catch (error) {
        console.error("Error al cargar la configuración del negocio:", error);

        if (mounted) {
          notify(
            error instanceof Error
              ? error.message
              : "No fue posible cargar la configuración del negocio.",
          );
        }
      }
    };

    void loadBusinessSettings();

    return () => {
      mounted = false;
    };
  }, [currentUser?.id]);

  useEffect(() => {
    if (!currentUser || currentUser.role !== "Propietaria") {
      setUsers([]);
      return;
    }

    let mounted = true;

    const loadAssistants = async () => {
      try {
        const assistants = await assistantRepository.findAll();

        if (mounted) {
          setUsers(assistants);
        }
      } catch (error) {
        console.error("Error al cargar las asistentes:", error);

        if (mounted) {
          notify(
            error instanceof Error
              ? error.message
              : "No fue posible cargar el equipo de asistentes.",
          );
        }
      }
    };

    void loadAssistants();

    return () => {
      mounted = false;
    };
  }, [currentUser?.id, currentUser?.role]);

  useEffect(() => {
    if (!currentUser) {
      setTransactions([]);
      return;
    }

    let mounted = true;

    const loadIncomes = async () => {
      try {
        const incomes = await incomeRepository.findAll();

        if (!mounted) return;

        setTransactions(
          incomes.map((income) =>
            mapIncomeToTransaction(income, paymentMethodRecords),
          ),
        );
      } catch (error) {
        console.error("Error al cargar los ingresos:", error);

        if (mounted) {
          notify(
            error instanceof Error
              ? error.message
              : "No fue posible cargar los ingresos.",
          );
        }
      }
    };

    void loadIncomes();

    return () => {
      mounted = false;
    };
  }, [currentUser?.id, paymentMethodRecords]);

  const saveTransactions = (next: Transaction[]) => setTransactions(next);
  const saveSelectedMonth = (month: string) => setSelectedMonth(month);
  const saveUsers = (next: AppUser[]) => {
    if (isOwner()) setUsers(next);
  };
  const savePaymentMethods = (next: string[]) => {
    if (isOwner()) setPaymentMethods(next);
  };
  const saveActivePaymentMethods = async (next: string[]) => {
    if (!isOwner()) {
      notify("No tienes permiso para administrar métodos de pago.");
      return;
    }

    try {
      const methodsToUpdate = paymentMethodRecords.filter((method) => {
        const shouldBeActive = next.includes(method.name);
        return method.active !== shouldBeActive;
      });

      await Promise.all(
        methodsToUpdate.map((method) =>
          paymentMethodRepository.setActive(
            method.id,
            next.includes(method.name),
          ),
        ),
      );

      setPaymentMethodRecords((current) =>
        current.map((method) => ({
          ...method,
          active: next.includes(method.name),
        })),
      );

      setActivePaymentMethods(next);
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "No fue posible actualizar los métodos de pago.",
      );
    }
  };
  const savePaymentColors = (next: Record<string, string>) => {
    if (isOwner()) setPaymentMethodColors(next);
  };

  const saveBusinessProfile = async (
    profile: BusinessProfile,
  ): Promise<void> => {
    if (!isOwner()) {
      notify("Solo la propietaria puede modificar el perfil del negocio.");
      return;
    }

    try {
      const savedSettings = await businessSettingsRepository.save({
        ...profile,
        monthlyGoal,
      });

      setBusinessProfile({
        businessName: savedSettings.businessName,
        ownerName: savedSettings.ownerName,
        description: savedSettings.description,
      });

      setMonthlyGoal(savedSettings.monthlyGoal);
      notify("Perfil del negocio guardado");
    } catch (error) {
      console.error("Error al guardar el perfil del negocio:", error);

      notify(
        error instanceof Error
          ? error.message
          : "No fue posible guardar el perfil del negocio.",
      );

      throw error;
    }
  };

  const saveMonthlyGoal = async (goal: number): Promise<void> => {
    if (!isOwner()) {
      notify("Solo la propietaria puede modificar el objetivo mensual.");
      return;
    }

    if (!Number.isFinite(goal) || goal < 0) {
      notify("Introduce un objetivo mensual válido.");
      return;
    }

    try {
      const savedSettings = await businessSettingsRepository.save({
        ...businessProfile,
        monthlyGoal: goal,
      });

      setBusinessProfile({
        businessName: savedSettings.businessName,
        ownerName: savedSettings.ownerName,
        description: savedSettings.description,
      });

      setMonthlyGoal(savedSettings.monthlyGoal);
      notify("Objetivo mensual actualizado");
    } catch (error) {
      console.error("Error al guardar el objetivo mensual:", error);

      notify(
        error instanceof Error
          ? error.message
          : "No fue posible actualizar el objetivo mensual.",
      );
      throw error;
    }
  };

  const saveTransaction = async (
    input: Omit<Transaction, "id"> & { id?: string },
  ): Promise<void> => {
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

    const paymentMethod = paymentMethodRecords.find(
      (method) => method.name === input.method,
    );

    if (!paymentMethod) {
      notify("El método de pago seleccionado no está disponible.");
      return;
    }

    try {
      const incomeInput = {
        date: input.date,
        amount: input.amount,
        paymentMethodId: paymentMethod.id,
        note: input.note,
      };

      const savedIncome = input.id
        ? await incomeRepository.update(input.id, incomeInput)
        : await incomeRepository.create(incomeInput);

      const savedTransaction = mapIncomeToTransaction(
        savedIncome,
        paymentMethodRecords,
      );

      setTransactions((current) =>
        input.id
          ? current.map((transaction) =>
              transaction.id === savedTransaction.id
                ? savedTransaction
                : transaction,
            )
          : [...current, savedTransaction],
      );

      saveSelectedMonth(input.date.slice(0, 7));
      setEditing(undefined);

      notify(input.id ? "Ingreso actualizado" : "Ingreso registrado");
    } catch (error) {
      console.error("Error al guardar el ingreso:", error);

      notify(
        error instanceof Error
          ? error.message
          : "No fue posible guardar el ingreso.",
      );
    }
  };

  const deleteTransaction = async (): Promise<void> => {
    if (!isOwner()) {
      notify("Solo la propietaria puede eliminar ingresos.");
      return;
    }

    if (!deleting) return;

    try {
      await incomeRepository.delete(deleting.id);

      setTransactions((current) =>
        current.filter((transaction) => transaction.id !== deleting.id),
      );

      setDeleting(null);
      notify("Movimiento eliminado");
    } catch (error) {
      console.error("Error al eliminar el ingreso:", error);

      notify(
        error instanceof Error
          ? error.message
          : "No fue posible eliminar el ingreso.",
      );
    }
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

  const requestPasswordReset = async (
    email: string,
  ): Promise<string | null> => {
    try {
      await authRepository.requestPasswordReset(email);
      return null;
    } catch (error) {
      return error instanceof Error
        ? error.message
        : "No fue posible enviar el correo de recuperación.";
    }
  };

  const updatePassword = async (password: string): Promise<string | null> => {
    try {
      await authRepository.updatePassword(password);

      // Limpia los parámetros del enlace de autenticación de la URL.
      window.history.replaceState({}, document.title, window.location.pathname);

      notify("Contraseña actualizada correctamente");
      return null;
    } catch (error) {
      return error instanceof Error
        ? error.message
        : "No fue posible actualizar la contraseña.";
    }
  };

  const createUser = async (
    input: Omit<AppUser, "id" | "active">,
  ): Promise<string | null> => {
    if (!isOwner()) {
      return "Solo la propietaria puede invitar asistentes.";
    }

    try {
      const assistant = await assistantRepository.invite({
        name: input.name,
        email: input.email,
      });

      setUsers((current) => [...current, assistant]);
      notify("Invitación enviada correctamente");
      return null;
    } catch (error) {
      return error instanceof Error
        ? error.message
        : "No fue posible enviar la invitación.";
    }
  };

  const updateUser = async (
    id: string,
    input: Omit<AppUser, "id" | "active">,
  ): Promise<string | null> => {
    if (!isOwner()) {
      return "Solo la propietaria puede editar asistentes.";
    }

    try {
      const assistant = await assistantRepository.update(id, {
        name: input.name,
        email: input.email,
      });

      setUsers((current) =>
        current.map((user) => (user.id === id ? assistant : user)),
      );

      return null;
    } catch (error) {
      return error instanceof Error
        ? error.message
        : "No fue posible actualizar la asistente.";
    }
  };

  const toggleUser = async (id: string): Promise<string | null> => {
    if (!isOwner()) {
      return "Solo la propietaria puede cambiar el acceso de las asistentes.";
    }

    const assistant = users.find((user) => user.id === id);

    if (!assistant || assistant.role !== "Asistente") {
      return "No se encontró la asistente.";
    }

    try {
      const updated = await assistantRepository.setActive(
        id,
        !assistant.active,
      );

      setUsers((current) =>
        current.map((user) => (user.id === id ? updated : user)),
      );

      notify(
        updated.active
          ? "Acceso de la asistente reactivado"
          : "Acceso de la asistente desactivado",
      );

      return null;
    } catch (error) {
      return error instanceof Error
        ? error.message
        : "No fue posible cambiar el acceso de la asistente.";
    }
  };

  // Retirar del equipo significa desactivar la cuenta, no borrar su historial.
  const deleteUser = async (id: string): Promise<string | null> => {
    if (!isOwner()) {
      return "Solo la propietaria puede retirar asistentes.";
    }

    const assistant = users.find((user) => user.id === id);

    if (!assistant || assistant.role !== "Asistente") {
      return "No se encontró la asistente.";
    }

    if (!assistant.active) {
      return "La asistente ya está desactivada.";
    }

    try {
      const updated = await assistantRepository.setActive(id, false);

      setUsers((current) =>
        current.map((user) => (user.id === id ? updated : user)),
      );

      notify("Acceso retirado. Su historial se ha conservado.");
      return null;
    } catch (error) {
      return error instanceof Error
        ? error.message
        : "No fue posible retirar el acceso de la asistente.";
    }
  };

  const savePaymentMethod = async (
    original: string | null,
    name: string,
    color: string,
  ): Promise<string | null> => {
    if (!isOwner()) {
      return "No tienes permiso para administrar métodos de pago.";
    }

    const normalized = name.trim();

    if (!normalized) {
      return "Escribe un nombre para el método de pago.";
    }

    if (
      paymentMethods.some(
        (method) =>
          method !== original &&
          method.toLowerCase() === normalized.toLowerCase(),
      )
    ) {
      return "Ya existe un método con este nombre.";
    }

    try {
      let savedMethod: PaymentMethod;

      if (original) {
        const existingMethod = paymentMethodRecords.find(
          (method) => method.name === original,
        );

        if (!existingMethod) {
          return "No se encontró el método de pago que deseas editar.";
        }

        savedMethod = await paymentMethodRepository.update(existingMethod.id, {
          name: normalized,
          color,
        });
      } else {
        savedMethod = await paymentMethodRepository.create({
          name: normalized,
          color,
        });
      }

      const nextMethods = original
        ? paymentMethods.map((method) =>
            method === original ? savedMethod.name : method,
          )
        : [...paymentMethods, savedMethod.name];

      const nextActive = original
        ? activePaymentMethods.map((method) =>
            method === original ? savedMethod.name : method,
          )
        : [...activePaymentMethods, savedMethod.name];

      const nextColors = { ...paymentMethodColors };

      if (original && original !== savedMethod.name) {
        delete nextColors[original];
      }

      nextColors[savedMethod.name] = savedMethod.color;

      setPaymentMethodRecords((current) =>
        original
          ? current.map((method) =>
              method.id === savedMethod.id ? savedMethod : method,
            )
          : [...current, savedMethod],
      );

      savePaymentMethods(nextMethods);
      setActivePaymentMethods([...new Set(nextActive)]);
      savePaymentColors(nextColors);

      return null;
    } catch (error) {
      return error instanceof Error
        ? error.message
        : "No fue posible guardar el método de pago.";
    }
  };
  const deletePaymentMethod = async (
    method: string,
  ): Promise<string | null> => {
    if (!isOwner()) {
      return "No tienes permiso para administrar métodos de pago.";
    }

    if (transactions.some((transaction) => transaction.method === method)) {
      return "No se puede eliminar porque existen movimientos con este método.";
    }

    if (paymentMethods.length === 1) {
      return "Debe quedar al menos un método de pago.";
    }

    const existingMethod = paymentMethodRecords.find(
      (item) => item.name === method,
    );

    if (!existingMethod) {
      return "No se encontró el método de pago que deseas eliminar.";
    }

    try {
      await paymentMethodRepository.delete(existingMethod.id);

      setPaymentMethodRecords((current) =>
        current.filter((item) => item.id !== existingMethod.id),
      );

      savePaymentMethods(paymentMethods.filter((item) => item !== method));

      setActivePaymentMethods(
        activePaymentMethods.filter((item) => item !== method),
      );

      const nextColors = { ...paymentMethodColors };
      delete nextColors[method];
      savePaymentColors(nextColors);

      return null;
    } catch (error) {
      return error instanceof Error
        ? error.message
        : "No fue posible eliminar el método de pago.";
    }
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
    paymentMethodRecords,
    activePaymentMethods,
    paymentMethodColors,
    users,
    currentUser,
    authLoading,
    passwordSetupRequired,
    requestPasswordReset,
    updatePassword,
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
