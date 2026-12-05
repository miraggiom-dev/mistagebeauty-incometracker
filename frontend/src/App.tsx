import { Icon } from "./components/ui/Icon";
import { Sidebar, MobileNav, Logo } from "./components/layout";
import { TransactionModal, ConfirmModal } from "./components/shared/Modals";
import { Dashboard } from "./features/dashboard/components/Dashboard";
import { IncomePage } from "./features/income/components/IncomePage";
import { Statistics } from "./features/statistics/components/Statistics";
import { Reports } from "./features/reports/components/Reports";
import { LoginScreen } from "./features/auth/LoginScreen";
import { SetPasswordScreen } from "./features/auth/SetPasswordScreen";
import { Settings } from "./features/settings/components/Settings";
import { PaymentMethodsContext, money } from "./features/shared/model";
import { useMistageApp } from "./app/hooks/useMistageApp";

export default function App() {
  const app = useMistageApp();
  const {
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
    saveTransaction,
    deleteTransaction,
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
  } = app;

  if (authLoading) {
    return (
      <main className="login-screen">
        <div className="login-card">
          <p>Comprobando tu sesión...</p>
        </div>
      </main>
    );
  }

  if (passwordSetupRequired && currentUser) {
    return <SetPasswordScreen onSave={updatePassword} />;
  }

  if (!currentUser) {
    return (
      <LoginScreen
        onLogin={login}
        onRequestPasswordReset={requestPasswordReset}
      />
    );
  }
  const initials = currentUser.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <PaymentMethodsContext.Provider
      value={{
        methods: paymentMethods,
        setMethods: savePaymentMethods,
        activeMethods: activePaymentMethods,
        setActiveMethods: saveActivePaymentMethods,
        colors: paymentMethodColors,
        setColors: savePaymentColors,
      }}
    >
      <div
        className={`app-shell ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}
      >
        <Sidebar
          page={page}
          onChange={setPage}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((current) => !current)}
          onLogout={logout}
        />
        <main>
          <div className="mobile-header">
            <Logo onClick={() => setPage("dashboard")} />
            <button
              className="avatar"
              onClick={() => setPage("settings")}
              aria-label="Abrir configuración"
            >
              {initials}
            </button>
          </div>
          <div className="topbar">
            <span>INCOME TRACKER · V1.0</span>
            <div>
              <span className="status-dot" /> Todo al día{" "}
              <button
                className="avatar"
                onClick={() => setPage("settings")}
                aria-label="Abrir configuración"
              >
                {initials}
              </button>
            </div>
          </div>
          <div className="content">
            {page === "dashboard" && (
              <Dashboard
                transactions={transactions}
                selectedMonth={selectedMonth}
                onMonthChange={saveSelectedMonth}
                onAdd={() => setEditing(null)}
                onNavigate={setPage}
                userName={currentUser.name}
                goal={monthlyGoal}
              />
            )}
            {page === "income" && (
              <IncomePage
                transactions={transactions}
                selectedMonth={selectedMonth}
                onMonthChange={saveSelectedMonth}
                onAdd={() => setEditing(null)}
                onEdit={setEditing}
                onDelete={setDeleting}
                canManage={currentUser.role === "Propietaria"}
              />
            )}
            {page === "statistics" && (
              <Statistics
                transactions={transactions}
                selectedMonth={selectedMonth}
                onMonthChange={saveSelectedMonth}
              />
            )}
            {page === "reports" && (
              <Reports
                transactions={transactions}
                selectedMonth={selectedMonth}
                onMonthChange={saveSelectedMonth}
                profile={businessProfile}
              />
            )}
            {page === "settings" && (
              <Settings
                transactions={transactions}
                onRestore={restoreBackup}
                users={users}
                currentUser={currentUser}
                profile={businessProfile}
                goal={monthlyGoal}
                selectedMonth={selectedMonth}
                onSaveProfile={saveBusinessProfile}
                onSaveGoal={saveMonthlyGoal}
                onCreateUser={createUser}
                onUpdateUser={updateUser}
                onDeleteUser={deleteUser}
                onToggleUser={toggleUser}
                onSaveMethod={savePaymentMethod}
                onDeleteMethod={deletePaymentMethod}
                onLogout={logout}
              />
            )}
          </div>
        </main>
        <MobileNav page={page} onChange={setPage} />
        <button
          className="mobile-fab"
          onClick={() => setEditing(null)}
          aria-label="Nuevo ingreso"
        >
          <Icon name="plus" />
        </button>
        {editing !== undefined && (
          <TransactionModal
            transaction={editing}
            onClose={() => setEditing(undefined)}
            onSave={saveTransaction}
          />
        )}
        {deleting && (
          <ConfirmModal
            title="¿Eliminar este ingreso?"
            body={`${money(deleting.amount)} · ${deleting.method}. Esta acción no se puede deshacer.`}
            onCancel={() => setDeleting(null)}
            onConfirm={deleteTransaction}
          />
        )}
        {toast && (
          <div className="toast">
            <Icon name="check" />
            {toast}
          </div>
        )}
      </div>
    </PaymentMethodsContext.Provider>
  );
}
