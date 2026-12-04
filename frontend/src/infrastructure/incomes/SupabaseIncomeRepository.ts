import type { Income } from "../../domain/entities/Income";
import type { IncomeRepository } from "../../domain/repositories/IncomeRepository";
import { supabase } from "../supabase/client";

interface IncomeRecord {
  id: string;
  payment_method_id: string;
  income_date: string;
  amount: number | string;
  note: string;
  created_at: string;
  updated_at: string;
}

const columns =
  "id, payment_method_id, income_date, amount, note, created_at, updated_at";

function mapIncome(record: IncomeRecord): Income {
  return {
    id: record.id,
    paymentMethodId: record.payment_method_id,
    date: record.income_date,
    amount: Number(record.amount),
    note: record.note,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function getErrorMessage(error: { code?: string; message: string }): string {
  if (error.code === "42501") {
    return "No tienes permisos para realizar esta operación.";
  }

  if (error.code === "23503") {
    return "El método de pago seleccionado no está disponible o tiene movimientos asociados.";
  }

  if (error.code === "23514") {
    return "El monto del ingreso debe ser mayor que cero.";
  }

  return "No fue posible guardar los ingresos. Inténtalo nuevamente.";
}

async function getBusinessContext(): Promise<{
  businessId: string;
  userId: string;
}> {
  const [
    { data: businessId, error: businessError },
    { data: userData, error: userError },
  ] = await Promise.all([
    supabase.rpc("current_business_id"),
    supabase.auth.getUser(),
  ]);

  if (businessError || !businessId) {
    throw new Error("No fue posible identificar el negocio de tu cuenta.");
  }

  if (userError || !userData.user) {
    throw new Error("No fue posible identificar tu sesión.");
  }

  return {
    businessId,
    userId: userData.user.id,
  };
}

export class SupabaseIncomeRepository implements IncomeRepository {
  async findAll(): Promise<Income[]> {
    const { data, error } = await supabase
      .from("incomes")
      .select(columns)
      .order("income_date", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(getErrorMessage(error));
    }

    return (data as IncomeRecord[]).map(mapIncome);
  }

  async create(input: {
    date: string;
    amount: number;
    paymentMethodId: string;
    note?: string;
  }): Promise<Income> {
    const { businessId, userId } = await getBusinessContext();

    const { data, error } = await supabase
      .from("incomes")
      .insert({
        business_id: businessId,
        payment_method_id: input.paymentMethodId,
        income_date: input.date,
        amount: input.amount,
        note: input.note?.trim() ?? "",
        created_by: userId,
      })
      .select(columns)
      .single();

    if (error) {
      throw new Error(getErrorMessage(error));
    }

    return mapIncome(data as IncomeRecord);
  }

  async update(
    id: string,
    input: {
      date: string;
      amount: number;
      paymentMethodId: string;
      note?: string;
    },
  ): Promise<Income> {
    const { data, error } = await supabase
      .from("incomes")
      .update({
        payment_method_id: input.paymentMethodId,
        income_date: input.date,
        amount: input.amount,
        note: input.note?.trim() ?? "",
      })
      .eq("id", id)
      .select(columns)
      .single();

    if (error) {
      throw new Error(getErrorMessage(error));
    }

    return mapIncome(data as IncomeRecord);
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from("incomes").delete().eq("id", id);

    if (error) {
      throw new Error(getErrorMessage(error));
    }
  }
}

export const incomeRepository = new SupabaseIncomeRepository();
