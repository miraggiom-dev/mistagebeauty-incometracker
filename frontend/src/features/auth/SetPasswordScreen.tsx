import { useState, type FormEvent } from "react";
import { Icon } from "../../components/ui/Icon";

export function SetPasswordScreen({
  onSave,
}: {
  onSave: (password: string) => Promise<string | null>;
}) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (password.length < 12) {
      setError("La contraseña debe tener al menos 12 caracteres.");
      return;
    }

    if (password !== confirmation) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    if (
      !/[a-z]/.test(password) ||
      !/[A-Z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[^a-zA-Z0-9]/.test(password)
    ) {
      setError(
        "La contraseña debe incluir mayúsculas, minúsculas, números y símbolos.",
      );
      return;
    }

    setSaving(true);

    try {
      const result = await onSave(password);

      if (result) {
        setError(result);
        return;
      }

      setSaved(true);
    } catch {
      setError(
        "No fue posible actualizar tu contraseña. Inténtalo nuevamente.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="login-screen">
      <div className="login-decoration">
        <span>MB</span>
      </div>

      <section className="login-card">
        <div className="login-brand">
          <img src="/mistage-login-logo.png" alt="Mistage Beauty" />
          <span>NAIL TECH · INCOME TRACKER</span>
        </div>

        <div className="login-heading">
          <span>{saved ? "¡TODO LISTO!" : "SEGURIDAD DE TU CUENTA"}</span>
          <h1>{saved ? "Contraseña guardada." : "Crea tu contraseña."}</h1>
          <p>
            {saved
              ? "Tu contraseña se actualizó correctamente. Ya puedes continuar en Mistage Beauty."
              : "Elige una contraseña segura para acceder a tu espacio de trabajo."}
          </p>
        </div>

        {saved ? (
          <button
            className="primary-btn login-submit"
            type="button"
            onClick={() => {
              window.history.replaceState({}, "", "/");
              window.location.assign("/");
            }}
          >
            Continuar <Icon name="arrow" size={16} />
          </button>
        ) : (
          <form onSubmit={submit} noValidate>
            <label>
              Nueva contraseña
              <div className="password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Mínimo 12 caracteres, incluyendo mayúsculas, minúsculas, números y símbolos"
                />
                <button
                  type="button"
                  className={showPassword ? "visible" : ""}
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={
                    showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                  title={
                    showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                >
                  <Icon name={showPassword ? "eyeOff" : "eye"} size={18} />
                </button>
              </div>
            </label>

            <label>
              Confirmar contraseña
              <div className="password-field">
                <input
                  type={showConfirmation ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  placeholder="Repite tu contraseña"
                />
                <button
                  type="button"
                  className={showConfirmation ? "visible" : ""}
                  onClick={() => setShowConfirmation((visible) => !visible)}
                  aria-label={
                    showConfirmation
                      ? "Ocultar contraseña"
                      : "Mostrar contraseña"
                  }
                  title={
                    showConfirmation
                      ? "Ocultar contraseña"
                      : "Mostrar contraseña"
                  }
                >
                  <Icon name={showConfirmation ? "eyeOff" : "eye"} size={18} />
                </button>
              </div>
            </label>

            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="primary-btn login-submit"
              type="submit"
              disabled={saving}
            >
              {saving ? "Guardando..." : "Guardar contraseña"}
              {!saving && <Icon name="arrow" size={16} />}
            </button>
          </form>
        )}

        <p className="login-footnote">
          Tu contraseña es privada y solo tú puedes utilizarla.
        </p>
      </section>
    </main>
  );
}
