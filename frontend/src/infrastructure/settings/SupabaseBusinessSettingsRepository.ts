import type {
  BusinessSettings,
  BusinessSettingsRepository,
} from "../../domain/repositories/BusinessSettingsRepository";
import { supabase } from "../supabase/client";

interface BusinessSettingsRecord {
  business_id: string;
  business_name: string;
  owner_name: string;
  description: string;
  monthly_goal: number | string;
}

const columns =
  "business_id, business_name, owner_name, description, monthly_goal";

async function getBusinessId(): Promise<string> {
  const { data, error } = await supabase.rpc("current_business_id");

  if (error || !data) {
    throw new Error("No fue posible identificar el negocio de tu cuenta.");
  }

  return data;
}

function mapSettings(record: BusinessSettingsRecord): BusinessSettings {
  return {
    businessName: record.business_name,
    ownerName: record.owner_name,
    description: record.description,
    monthlyGoal: Number(record.monthly_goal),
  };
}

function getErrorMessage(error: { code?: string; message: string }): string {
  if (error.code === "42501") {
    return "No tienes permisos para modificar la configuración del negocio.";
  }

  return "No fue posible guardar la configuración. Inténtalo nuevamente.";
}

export class SupabaseBusinessSettingsRepository implements BusinessSettingsRepository {
  async find(): Promise<BusinessSettings | null> {
    const { data, error } = await supabase
      .from("business_settings")
      .select(columns)
      .maybeSingle();

    if (error) {
      throw new Error(getErrorMessage(error));
    }

    if (!data) {
      return null;
    }

    return mapSettings(data as BusinessSettingsRecord);
  }

  async save(settings: BusinessSettings): Promise<BusinessSettings> {
    const businessId = await getBusinessId();

    const { data, error } = await supabase
      .from("business_settings")
      .upsert(
        {
          business_id: businessId,
          business_name: settings.businessName.trim(),
          owner_name: settings.ownerName.trim(),
          description: settings.description.trim(),
          monthly_goal: settings.monthlyGoal,
        },
        { onConflict: "business_id" },
      )
      .select(columns)
      .single();

    if (error) {
      throw new Error(getErrorMessage(error));
    }

    return mapSettings(data as BusinessSettingsRecord);
  }
}

export const businessSettingsRepository =
  new SupabaseBusinessSettingsRepository();
