import type { AppUser } from "../../domain/entities/AppUser";
import type {
  AssistantInput,
  AssistantRepository,
} from "../../domain/repositories/AssistantRepository";
import { supabase } from "../supabase/client";

interface AssistantRecord {
  id: string;
  full_name: string;
  email: string;
  role: "assistant";
  is_active: boolean;
}

function mapAssistant(record: AssistantRecord): AppUser {
  return {
    id: record.id,
    name: record.full_name,
    email: record.email,
    role: "Asistente",
    active: record.is_active,
  };
}

async function invokeAssistantAction(
  action: string,
  payload: Record<string, unknown>,
): Promise<AppUser> {
  const { data, error } = await supabase.functions.invoke("manage-assistants", {
    body: { action, ...payload },
  });

  if (error) {
    console.error("Error en la operación de asistentes:", error);
    throw new Error(
      "No fue posible completar la operación. Verifica tu conexión e inténtalo nuevamente.",
    );
  }

  if (!data?.assistant) {
    throw new Error("El servidor no devolvió los datos de la asistente.");
  }

  return mapAssistant(data.assistant as AssistantRecord);
}

export class SupabaseAssistantRepository implements AssistantRepository {
  async findAll(): Promise<AppUser[]> {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, is_active")
      .eq("role", "assistant")
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error al consultar asistentes:", error);
      throw new Error("No fue posible cargar el equipo de asistentes.");
    }

    return (data as AssistantRecord[]).map(mapAssistant);
  }

  async invite(input: AssistantInput): Promise<AppUser> {
    return invokeAssistantAction("invite", {
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
    });
  }

  async update(id: string, input: AssistantInput): Promise<AppUser> {
    return invokeAssistantAction("update", {
      id,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
    });
  }

  async setActive(id: string, active: boolean): Promise<AppUser> {
    return invokeAssistantAction("set-active", {
      id,
      active,
    });
  }
}

export const assistantRepository = new SupabaseAssistantRepository();
