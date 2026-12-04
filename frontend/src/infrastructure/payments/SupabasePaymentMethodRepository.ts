import type { PaymentMethod } from "../../domain/entities/PaymentMethod";
import type { PaymentMethodRepository } from "../../domain/repositories/PaymentMethodRepository";
import { supabase } from "../supabase/client";

interface PaymentMethodRecord {
  id: string;
  name: string;
  color: string;
  is_active: boolean;
}

const columns = "id, name, color, is_active";

function mapPaymentMethod(record: PaymentMethodRecord): PaymentMethod {
  return {
    id: record.id,
    name: record.name,
    color: record.color,
    active: record.is_active,
  };
}

function getErrorMessage(error: { code?: string; message: string }): string {
  if (error.code === "23505") {
    return "Ya existe un método de pago con ese nombre.";
  }

  if (error.code === "42501") {
    return "No tienes permisos para realizar esta operación.";
  }

  return "No fue posible guardar los métodos de pago. Inténtalo nuevamente.";
}

async function getBusinessId(): Promise<string> {
  const { data, error } = await supabase.rpc("current_business_id");

  if (error || !data) {
    throw new Error("No fue posible identificar el negocio de tu cuenta.");
  }

  return data;
}

export class SupabasePaymentMethodRepository implements PaymentMethodRepository {
  async findAll(): Promise<PaymentMethod[]> {
    const { data, error } = await supabase
      .from("payment_methods")
      .select(columns)
      .order("created_at", { ascending: true });

    if (error) {
      throw new Error(getErrorMessage(error));
    }

    return (data as PaymentMethodRecord[]).map(mapPaymentMethod);
  }

  async create(input: { name: string; color: string }): Promise<PaymentMethod> {
    const businessId = await getBusinessId();

    const { data, error } = await supabase
      .from("payment_methods")
      .insert({
        business_id: businessId,
        name: input.name.trim(),
        color: input.color,
      })
      .select(columns)
      .single();

    if (error) {
      throw new Error(getErrorMessage(error));
    }

    return mapPaymentMethod(data as PaymentMethodRecord);
  }

  async update(
    id: string,
    input: {
      name: string;
      color: string;
    },
  ): Promise<PaymentMethod> {
    const { data, error } = await supabase
      .from("payment_methods")
      .update({
        name: input.name.trim(),
        color: input.color,
      })
      .eq("id", id)
      .select(columns)
      .single();

    if (error) {
      throw new Error(getErrorMessage(error));
    }

    return mapPaymentMethod(data as PaymentMethodRecord);
  }

  async setActive(id: string, active: boolean): Promise<void> {
    const { error } = await supabase
      .from("payment_methods")
      .update({ is_active: active })
      .eq("id", id);

    if (error) {
      throw new Error(getErrorMessage(error));
    }
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from("payment_methods")
      .delete()
      .eq("id", id);

    if (error) {
      if (error.code === "23503") {
        throw new Error(
          "No se puede eliminar este método porque tiene ingresos asociados.",
        );
      }

      throw new Error(getErrorMessage(error));
    }
  }
}

export const paymentMethodRepository = new SupabasePaymentMethodRepository();
