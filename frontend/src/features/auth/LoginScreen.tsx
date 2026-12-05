import { useState, type FormEvent } from "react";
import { Icon } from "../../components/ui/Icon";

type LoginErrors = {
  email?: string;
  password?: string;
};

export function LoginScreen({
  onLogin,
  onRequestPasswordReset,
}: {
  onLogin: (email: string, password: string) => Promise<string | null>;
  onRequestPasswordReset: (email: string) => Promise<string | null>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [resetMessage, setResetMessage] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: LoginErrors = {};
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      nextErrors.email = "Ingresa tu correo electrónico.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextErrors.email = "Ingresa un correo electrónico válido.";
    }

    if (!password) {
      nextErrors.password = "Ingresa tu contraseña.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const loginError = await onLogin(normalizedEmail, password);
    setErrors(loginError ? { password: loginError } : {});
  };

  const updateEmail = (value: string) => {
    setEmail(value);
    setErrors((current) => ({ ...current, email: undefined }));
  };

  const updatePassword = (value: string) => {
    setPassword(value);
    setErrors((current) => ({ ...current, password: undefined }));
  };

  const requestReset = async () => {
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      setErrors({ email: "Ingresa tu correo electrónico primero." });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErrors({ email: "Ingresa un correo electrónico válido." });
      return;
    }

    setResetMessage("");
    setErrors({});
    setResetLoading(true);

    const result = await onRequestPasswordReset(normalizedEmail);

    setResetLoading(false);

    if (result) {
      setErrors({ password: result });
      return;
    }

    setResetMessage(
      "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.",
    );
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
          <span>BIENVENIDA</span>
          <h1>Tu espacio, tu negocio.</h1>
          <p>Inicia sesión para gestionar los ingresos de tu negocio.</p>
        </div>
        <form onSubmit={submit} noValidate>
          <label>
            Correo electrónico
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => updateEmail(event.target.value)}
              placeholder="Tu correo electrónico"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "login-email-error" : undefined}
            />
            {errors.email && (
              <span
                className="login-field-error"
                id="login-email-error"
                role="alert"
              >
                {errors.email}
              </span>
            )}
          </label>
          <label>
            Contraseña
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => updatePassword(event.target.value)}
                placeholder="••••••••"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "login-password-error" : undefined
                }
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
            {errors.password && (
              <span
                className="login-field-error"
                id="login-password-error"
                role="alert"
              >
                {errors.password}
              </span>
            )}
          </label>

          <div className="password-reset-link">
            <button
              type="button"
              onClick={requestReset}
              disabled={resetLoading}
            >
              {resetLoading
                ? "Enviando correo..."
                : "¿Olvidaste tu contraseña?"}
            </button>
          </div>

          {resetMessage && (
            <p className="login-success" role="status">
              {resetMessage}
            </p>
          )}

          <button className="primary-btn login-submit" type="submit">
            Iniciar sesión <Icon name="arrow" size={16} />
          </button>
        </form>
        <p className="login-footnote">
          Acceso privado. Si todavía no tienes una cuenta, contacta a la
          propietaria del negocio.
        </p>
      </section>
    </main>
  );
}
