import type { AuthError, Session } from "@supabase/supabase-js";
import type { AppUser } from "../../domain/entities/AppUser";
import type {
  AuthRepository,
  AuthSession,
} from "../../domain/repositories/AuthRepository";
import { supabase } from "../supabase/client";

interface ProfileRecord {
  id: string;
  full_name: string;
  email: string;
  role: "owner" | "assistant";
  is_active: boolean;
}

function getAuthErrorMessage(error: AuthError): string {
  switch (error.message) {
    case "Invalid login credentials":
      return "El correo electrónico o la contraseña son incorrectos.";
    case "Email not confirmed":
      return "Debes confirmar tu correo electrónico antes de iniciar sesión.";
    default:
      return "No fue posible iniciar sesión. Inténtalo nuevamente.";
  }
}

function mapProfile(profile: ProfileRecord): AppUser {
  return {
    id: profile.id,
    name: profile.full_name,
    email: profile.email,
    role: profile.role === "owner" ? "Propietaria" : "Asistente",
    active: profile.is_active,
  };
}

async function createAuthSession(session: Session): Promise<AuthSession> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, is_active")
    .eq("id", session.user.id)
    .maybeSingle();

  if (error) {
    throw new Error("No fue posible consultar el perfil de tu cuenta.");
  }

  if (!data) {
    await supabase.auth.signOut();
    throw new Error(
      "Tu cuenta todavía no está configurada. Contacta a la propietaria.",
    );
  }

  const profile = mapProfile(data as ProfileRecord);

  if (!profile.active) {
    await supabase.auth.signOut();
    throw new Error("Tu cuenta está desactivada. Contacta a la propietaria.");
  }

  return {
    accessToken: session.access_token,
    expiresAt: session.expires_at ?? null,
    user: profile,
  };
}

export class SupabaseAuthRepository implements AuthRepository {
  async getSession(): Promise<AuthSession | null> {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      throw new Error("No fue posible recuperar tu sesión.");
    }

    if (!data.session) {
      return null;
    }

    return createAuthSession(data.session);
  }

  async signIn(email: string, password: string): Promise<AuthSession> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      throw new Error(getAuthErrorMessage(error));
    }

    if (!data.session) {
      throw new Error("No fue posible iniciar tu sesión.");
    }

    return createAuthSession(data.session);
  }

  async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw new Error("No fue posible cerrar la sesión.");
    }
  }

  async requestPasswordReset(email: string): Promise<void> {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/`,
    });

    if (error) {
      throw new Error(
        "No fue posible solicitar la recuperación de contraseña.",
      );
    }
  }

  async updatePassword(password: string): Promise<void> {
    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      throw new Error(
        "No fue posible actualizar tu contraseña. Inténtalo nuevamente.",
      );
    }
  }
}

export const authRepository = new SupabaseAuthRepository();
