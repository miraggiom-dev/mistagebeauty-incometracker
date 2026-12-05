import { useContext, useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "../../../components/ui/Icon";
import { Card } from "../../../components/ui/Card";
import { PageHeader } from "../../../components/layout";
import {
  CalendarPicker,
  CustomSelect,
} from "../../../components/shared/Controls";
import { ConfirmModal } from "../../../components/shared/Modals";
import {
  PaymentMethodsContext,
  colorForMethod,
  money,
  monthLabel,
  shortDate,
  type AppUser,
  type BackupData,
  type BusinessProfile,
  type Transaction,
  type UserRole,
  customColors,
} from "../../shared/model";
import { validateBackup } from "../../../application/backups/validateBackup";

export function UserModal({
  user,
  onClose,
  onSave,
}: {
  user?: AppUser | null;
  onClose: () => void;
  onSave: (user: Omit<AppUser, "id" | "active">) => Promise<string | null>;
}) {
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const role: UserRole = "Asistente";
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <form
        className="modal user-modal"
        onSubmit={async (event) => {
          event.preventDefault();

          if (saving) return;

          setSaving(true);
          setError("");

          try {
            const message = await onSave({
              name: name.trim(),
              email: email.trim().toLowerCase(),
              role,
            });

            if (message) {
              setError(message);
            }
          } catch {
            setError("No fue posible completar la operación.");
          } finally {
            setSaving(false);
          }
        }}
      >
        <div className="modal-header">
          <div>
            <span>GESTIÓN DE EQUIPO</span>
            <h2>{user ? "Editar asistente" : "Invitar asistente"}</h2>
            <p>
              {user
                ? "Actualiza los datos de la asistente."
                : "Se enviará un correo para que la asistente configure su contraseña."}
            </p>
          </div>
          <button type="button" onClick={onClose}>
            ×
          </button>
        </div>
        <label>
          Nombre completo
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ej. Ana Rodríguez"
            required
          />
        </label>
        <label>
          Correo electrónico
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nombre@mistagebeauty.com"
            required
          />
        </label>
        <div className="role-field">
          <span>Rol de acceso</span>
          <div>
            <button type="button" className="active" disabled>
              <Icon name="wallet" />
              <span>
                <b>Asistente</b>
                <small>Registra y consulta ingresos</small>
              </span>
            </button>
          </div>
        </div>
        {error && <div className="login-error">{error}</div>}
        <div className="modal-actions">
          <button type="button" className="secondary-btn" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="primary-btn" disabled={saving}>
            {saving
              ? "Procesando..."
              : user
                ? "Guardar cambios"
                : "Enviar invitación"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function PaymentMethodModal({
  method,
  initialColor,
  onClose,
  onSave,
}: {
  method?: string | null;
  initialColor?: string;
  onClose: () => void;
  onSave: (
    name: string,
    color: string,
  ) => string | null | Promise<string | null>;
}) {
  const [name, setName] = useState(method || "");
  const [color, setColor] = useState(initialColor || customColors[0]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      setError("Escribe un nombre para el método de pago.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const message = await onSave(name.trim(), color);

      if (message) {
        setError(message);
      }
    } catch {
      setError("No fue posible guardar el método de pago.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <form className="modal method-modal" onSubmit={handleSubmit}>
        <div className="modal-header">
          <div>
            <span>PERSONALIZACIÓN</span>
            <h2>{method ? "Editar método de pago" : "Nuevo método de pago"}</h2>
            <p>
              {method
                ? "Actualiza su nombre y color identificador."
                : "Añade una forma de cobro para utilizarla en tus próximos ingresos."}
            </p>
          </div>
          <button type="button" onClick={onClose}>
            ×
          </button>
        </div>

        <label>
          Nombre del método
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ej. Venmo"
            autoFocus
            disabled={saving}
          />
        </label>

        <fieldset>
          <legend>Color identificador</legend>
          <div className="color-options">
            {customColors.map((option) => (
              <button
                type="button"
                key={option}
                className={color === option ? "active" : ""}
                style={{ background: option }}
                onClick={() => setColor(option)}
                disabled={saving}
              >
                {color === option && <Icon name="check" size={15} />}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="method-preview">
          <span>Vista previa</span>
          <div className="method-tag">
            <i style={{ background: color }} />
            {name || "Nuevo método"}
          </div>
        </div>

        {error && <div className="login-error">{error}</div>}

        <div className="modal-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={onClose}
            disabled={saving}
          >
            Cancelar
          </button>
          <button type="submit" className="primary-btn" disabled={saving}>
            {saving
              ? "Guardando..."
              : method
                ? "Guardar cambios"
                : "Agregar método"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function Settings({
  transactions,
  onRestore,
  users,
  currentUser,
  profile,
  goal,
  selectedMonth,
  onSaveProfile,
  onSaveGoal,
  onCreateUser,
  onUpdateUser,
  onDeleteUser,
  onToggleUser,
  onSaveMethod,
  onDeleteMethod,
  onLogout,
}: {
  transactions: Transaction[];
  onRestore: (backup: BackupData) => void;
  users: AppUser[];
  currentUser: AppUser;
  profile: BusinessProfile;
  goal: number;
  selectedMonth: string;
  onSaveProfile: (profile: BusinessProfile) => Promise<void>;
  onSaveGoal: (goal: number) => Promise<void>;
  onCreateUser: (
    user: Omit<AppUser, "id" | "active">,
  ) => Promise<string | null>;
  onUpdateUser: (
    id: string,
    user: Omit<AppUser, "id" | "active">,
  ) => Promise<string | null>;
  onDeleteUser: (id: string) => Promise<string | null>;
  onToggleUser: (id: string) => Promise<string | null>;
  onSaveMethod: (
    original: string | null,
    name: string,
    color: string,
  ) => string | null | Promise<string | null>;
  onDeleteMethod: (method: string) => string | null | Promise<string | null>;
  onLogout: () => void;
}) {
  const { methods, activeMethods, setActiveMethods, colors } = useContext(
    PaymentMethodsContext,
  );
  const [goalInput, setGoalInput] = useState(String(goal));
  const [profileInput, setProfileInput] = useState(profile);

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingGoal, setSavingGoal] = useState(false);

  useEffect(() => {
    setProfileInput(profile);
  }, [profile]);

  useEffect(() => {
    setGoalInput(String(goal));
  }, [goal]);

  const [saved, setSaved] = useState("");
  const [methodModalOpen, setMethodModalOpen] = useState(false);
  const [editingMethod, setEditingMethod] = useState<string | null>(null);
  const [deletingMethod, setDeletingMethod] = useState<string | null>(null);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AppUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<AppUser | null>(null);
  const [pendingBackup, setPendingBackup] = useState<BackupData | null>(null);
  const [lastBackupCreatedAt, setLastBackupCreatedAt] = useState<string | null>(
    null,
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const notify = (message: string) => {
    setSaved(message);
    setTimeout(() => setSaved(""), 2300);
  };
  const downloadBackup = () => {
    const backup: BackupData = {
      version: 2,
      createdAt: new Date().toISOString(),
      transactions,
      paymentMethods: methods,
      activePaymentMethods: activeMethods,
      paymentMethodColors: colors,
      businessProfile: profile,
      monthlyGoal: goal,
      selectedMonth,
    };
    const content = JSON.stringify(backup, null, 2);
    setLastBackupCreatedAt(backup.createdAt);
    const url = URL.createObjectURL(
      new Blob([content], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `Mistage_Beauty_backup_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    notify("Copia creada y descargada");
  };
  const consultBackup = () => {
    if (!lastBackupCreatedAt)
      return notify("No se ha creado una copia durante esta sesión.");
    notify(
      `Última copia: ${new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeStyle: "short" }).format(new Date(lastBackupCreatedAt))}`,
    );
  };
  const readBackup = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const backup = JSON.parse(String(reader.result)) as BackupData;
        if (!validateBackup(backup)) throw new Error("Invalid backup");
        setPendingBackup(backup);
      } catch {
        notify("El archivo no es una copia válida");
      }
    };
    reader.readAsText(file);
  };
  return (
    <>
      <PageHeader
        eyebrow="PERSONALIZA TU ESPACIO"
        title="Configuración"
        subtitle="Haz que la aplicación se adapte a tu negocio."
      />
      <div className="settings-grid">
        <Card className="settings-card account-card">
          <div className="profile-avatar">
            {currentUser.name
              .split(" ")
              .map((part) => part[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </div>
          <div className="setting-content">
            <span>MI CUENTA</span>
            <h3>{currentUser.name}</h3>
            <p>
              {currentUser.email} · {currentUser.role}
            </p>
            <button className="secondary-btn" onClick={onLogout}>
              Cerrar sesión
            </button>
          </div>
        </Card>
        {currentUser.role === "Propietaria" && (
          <Card className="settings-card">
            <div className="setting-icon">
              <Icon name="sparkle" />
            </div>
            <div className="setting-content">
              <span>PERFIL DEL NEGOCIO</span>
              <h3>Tu identidad</h3>
              <p>Datos que aparecerán en tus informes y copias.</p>
              <div className="form-grid">
                <label>
                  Nombre del negocio
                  <input
                    value={profileInput.businessName}
                    onChange={(event) =>
                      setProfileInput({
                        ...profileInput,
                        businessName: event.target.value,
                      })
                    }
                  />
                </label>
                <label>
                  Propietaria
                  <input
                    value={profileInput.ownerName}
                    onChange={(event) =>
                      setProfileInput({
                        ...profileInput,
                        ownerName: event.target.value,
                      })
                    }
                  />
                </label>
                <label className="full-field">
                  Descripción
                  <input
                    value={profileInput.description}
                    onChange={(event) =>
                      setProfileInput({
                        ...profileInput,
                        description: event.target.value,
                      })
                    }
                  />
                </label>
              </div>
              <button
                className="secondary-btn"
                disabled={savingProfile}
                onClick={async () => {
                  if (!profileInput.businessName.trim()) {
                    notify("El nombre del negocio es obligatorio.");
                    return;
                  }

                  setSavingProfile(true);

                  try {
                    await onSaveProfile(profileInput);
                    notify("Perfil guardado correctamente");
                  } catch {
                    // El hook ya comunica el error.
                  } finally {
                    setSavingProfile(false);
                  }
                }}
              >
                {savingProfile ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </Card>
        )}
        {currentUser.role === "Propietaria" && (
          <Card className="settings-card">
            <div className="setting-icon">
              <Icon name="wallet" />
            </div>
            <div className="setting-content">
              <span>MÉTODOS DE PAGO</span>
              <h3>Formas de cobro</h3>
              <p>Activa los métodos disponibles al registrar ingresos.</p>
              <div className="method-settings">
                {methods.map((method) => (
                  <div key={method}>
                    <span>
                      <i
                        style={{
                          background: colors[method] || colorForMethod(method),
                        }}
                      />
                      {method}
                    </span>
                    <div className="method-actions">
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={activeMethods.includes(method)}
                          onChange={() => {
                            if (
                              activeMethods.includes(method) &&
                              activeMethods.length === 1
                            )
                              return notify(
                                "Debe quedar al menos un método activo",
                              );
                            setActiveMethods(
                              activeMethods.includes(method)
                                ? activeMethods.filter(
                                    (item) => item !== method,
                                  )
                                : [...activeMethods, method],
                            );
                          }}
                        />
                        <span />
                      </label>
                      <button
                        type="button"
                        onClick={() => setEditingMethod(method)}
                        aria-label={`Editar ${method}`}
                      >
                        <Icon name="edit" size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingMethod(method)}
                        aria-label={`Eliminar ${method}`}
                      >
                        <Icon name="trash" size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button
                className="add-method"
                onClick={() => setMethodModalOpen(true)}
              >
                <Icon name="plus" size={15} /> Agregar método
              </button>
            </div>
          </Card>
        )}
        {currentUser.role === "Propietaria" && (
          <Card className="settings-card team-card">
            <div className="setting-icon">
              <Icon name="settings" />
            </div>
            <div className="setting-content">
              <span>USUARIAS Y PERMISOS</span>
              <h3>Equipo de Mistage Beauty</h3>
              <p>
                Invita asistentes y controla el acceso a los datos del negocio.
              </p>
              <div className="user-list">
                {users.map((user) => (
                  <div key={user.id} className={!user.active ? "inactive" : ""}>
                    <div className="user-avatar">
                      {user.name
                        .split(" ")
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                    </div>
                    <div>
                      <b>{user.name}</b>
                      <span>{user.email}</span>
                    </div>
                    <em>{user.role}</em>
                    <div className="user-actions">
                      <button
                        type="button"
                        className="status-action"
                        disabled={
                          user.id === currentUser.id ||
                          user.role !== "Asistente"
                        }
                        onClick={async () => {
                          const message = await onToggleUser(user.id);
                          if (message) notify(message);
                        }}
                      >
                        {user.active ? "Activo" : "Inactivo"}
                      </button>
                      <button
                        type="button"
                        disabled={user.role !== "Asistente"}
                        onClick={() => setEditingUser(user)}
                        aria-label={`Editar ${user.name}`}
                      >
                        <Icon name="edit" size={15} />
                      </button>
                      <button
                        type="button"
                        className="delete-action"
                        disabled={
                          user.id === currentUser.id ||
                          user.role !== "Asistente"
                        }
                        onClick={() => setDeletingUser(user)}
                        aria-label={`Eliminar ${user.name}`}
                      >
                        <Icon name="trash" size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button
                className="primary-btn add-user-btn"
                onClick={() => setUserModalOpen(true)}
              >
                <Icon name="plus" /> Invitar asistente
              </button>
            </div>
          </Card>
        )}
        {currentUser.role === "Propietaria" && (
          <Card className="settings-card compact-setting">
            <div className="setting-icon">
              <Icon name="chart" />
            </div>
            <div className="setting-content">
              <span>OBJETIVO MENSUAL</span>
              <h3>Tu próxima meta</h3>
              <p>Define un objetivo para medir tu progreso cada mes.</p>
              <div className="goal-input">
                <span>$</span>
                <input
                  type="number"
                  min="1"
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                />
                <button
                  disabled={savingGoal}
                  onClick={async () => {
                    const value = Number(goalInput);

                    if (!Number.isFinite(value) || value <= 0) {
                      notify("Introduce un objetivo mensual mayor que cero.");
                      return;
                    }

                    setSavingGoal(true);

                    try {
                      await onSaveGoal(value);
                      notify("Objetivo mensual actualizado");
                    } catch {
                      // El hook ya comunica el error.
                    } finally {
                      setSavingGoal(false);
                    }
                  }}
                >
                  {savingGoal ? "Guardando..." : "Actualizar"}
                </button>
              </div>
            </div>
          </Card>
        )}
        {currentUser.role === "Propietaria" && (
          <Card className="settings-card compact-setting">
            <div className="setting-icon">
              <Icon name="database" />
            </div>
            <div className="setting-content">
              <span>COPIAS DE SEGURIDAD</span>
              <h3>Protege tus registros</h3>
              <p>
                Descarga todos tus movimientos y métodos de pago en un archivo
                JSON que podrás restaurar cuando lo necesites.
              </p>
              <div className="backup-actions">
                <button onClick={downloadBackup}>
                  <Icon name="download" /> Descargar copia
                </button>
                <button onClick={consultBackup}>
                  <Icon name="check" /> Consultar última
                </button>
                <button
                  className="danger"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Restaurar copia
                </button>
                <input
                  ref={fileInputRef}
                  className="hidden-file"
                  type="file"
                  accept="application/json,.json"
                  onChange={(event) => {
                    readBackup(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </div>
            </div>
          </Card>
        )}
      </div>
      {saved && (
        <div className="toast">
          <Icon name="check" />
          {saved}
        </div>
      )}
      {(userModalOpen || editingUser) && (
        <UserModal
          user={editingUser}
          onClose={() => {
            setUserModalOpen(false);
            setEditingUser(null);
          }}
          onSave={async (user) => {
            const message = editingUser
              ? await onUpdateUser(editingUser.id, user)
              : await onCreateUser(user);

            if (!message) {
              setUserModalOpen(false);
              setEditingUser(null);
            }

            return message;
          }}
        />
      )}
      {deletingUser && (
        <ConfirmModal
          title="¿Retirar el acceso de esta asistente?"
          body={`${deletingUser.name} perderá el acceso al negocio, pero sus ingresos y su historial se conservarán.`}
          onCancel={() => setDeletingUser(null)}
          onConfirm={() => {
            void (async () => {
              const message = await onDeleteUser(deletingUser.id);
              if (message) {
                notify(message);
                return;
              }
              setDeletingUser(null);
            })();
          }}
        />
      )}
      {(methodModalOpen || editingMethod) && (
        <PaymentMethodModal
          method={editingMethod}
          initialColor={editingMethod ? colors[editingMethod] : undefined}
          onClose={() => {
            setMethodModalOpen(false);
            setEditingMethod(null);
          }}
          onSave={async (name, color) => {
            const message = await onSaveMethod(editingMethod, name, color);

            if (!message) {
              setMethodModalOpen(false);
              setEditingMethod(null);
              notify(editingMethod ? "Método actualizado" : "Método agregado");
            }

            return message;
          }}
        />
      )}
      {deletingMethod && (
        <ConfirmModal
          title="¿Eliminar este método?"
          body={`Se eliminará ${deletingMethod} de las opciones disponibles. Los métodos usados en movimientos históricos no se pueden eliminar.`}
          onCancel={() => setDeletingMethod(null)}
          onConfirm={() => {
            void (async () => {
              const message = await onDeleteMethod(deletingMethod);

              if (message) {
                notify(message);
              } else {
                notify("Método eliminado");
              }

              setDeletingMethod(null);
            })();
          }}
        />
      )}
      {pendingBackup && (
        <ConfirmModal
          title="¿Restaurar esta copia?"
          body={`Se restaurarán ${pendingBackup.transactions.length} movimientos y ${pendingBackup.paymentMethods.length} métodos de pago. Los datos actuales serán reemplazados.`}
          onCancel={() => setPendingBackup(null)}
          onConfirm={() => {
            onRestore(pendingBackup);
            if (pendingBackup.monthlyGoal)
              setGoalInput(String(pendingBackup.monthlyGoal));
            if (pendingBackup.businessProfile)
              setProfileInput(pendingBackup.businessProfile);
            setPendingBackup(null);
            notify("Copia restaurada correctamente");
          }}
        />
      )}
    </>
  );
}
