import type { AppUser } from "../entities/AppUser";

export interface AuthSession {
  accessToken: string;
  expiresAt: number | null;
  user: AppUser;
}

/** Provider-neutral contract. Supabase Auth will implement this in infrastructure. */
export interface AuthRepository {
  getSession(): Promise<AuthSession | null>;
  signIn(email: string, password: string): Promise<AuthSession>;
  signOut(): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  updatePassword(password: string): Promise<void>;
}
