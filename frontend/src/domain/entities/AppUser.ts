export type UserRole = "Propietaria" | "Asistente";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
}

/** UI affordances only. Real authorization must also be enforced by backend/RLS. */
export const rolePermissions = {
  Propietaria: {
    viewDashboard: true,
    viewIncome: true,
    createIncome: true,
    updateIncome: true,
    deleteIncome: true,
    viewStatistics: true,
    viewReports: true,
    exportReports: true,
    managePaymentMethods: true,
    manageMonthlyGoal: true,
    manageBusinessProfile: true,
    manageAssistants: true,
    manageBackups: true,
  },
  Asistente: {
    viewDashboard: true,
    viewIncome: true,
    createIncome: true,
    updateIncome: false,
    deleteIncome: false,
    viewStatistics: true,
    viewReports: true,
    exportReports: true,
    managePaymentMethods: false,
    manageMonthlyGoal: false,
    manageBusinessProfile: false,
    manageAssistants: false,
    manageBackups: false,
  },
} as const;

export type Permission = keyof (typeof rolePermissions)["Propietaria"];
