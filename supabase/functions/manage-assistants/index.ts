import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const appUrl = Deno.env.get("APP_URL");

const corsHeaders = {
  "Access-Control-Allow-Origin":
    "https://mistagebeauty-incometracker.vercel.app",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "600",
  Vary: "Origin",
};

const admin = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

type AssistantAction = "invite" | "update" | "set-active";

interface RequestBody {
  action: AssistantAction;
  id?: string;
  name?: string;
  email?: string;
  active?: boolean;
}

interface AssistantRecord {
  id: string;
  full_name: string;
  email: string;
  role: "assistant";
  is_active: boolean;
}

function response(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function validateName(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function mapAssistant(profile: AssistantRecord) {
  return {
    id: profile.id,
    full_name: profile.full_name,
    email: profile.email,
    role: profile.role,
    is_active: profile.is_active,
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return response({ error: "Método no permitido." }, 405);
  }

  try {
    if (!appUrl) {
      return response(
        { error: "Falta configurar APP_URL en las variables de la función." },
        500,
      );
    }

    const authorization = req.headers.get("Authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return response({ error: "Sesión no válida." }, 401);
    }

    const token = authorization.replace("Bearer ", "");

    // Validar la identidad real de quien realiza la solicitud.
    const callerClient = createClient(supabaseUrl, anonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });

    const {
      data: { user: caller },
      error: authError,
    } = await callerClient.auth.getUser(token);

    if (authError || !caller) {
      return response({ error: "La sesión ha expirado o no es válida." }, 401);
    }

    // La autorización se verifica en la base de datos, no en el frontend.
    const { data: ownerProfile, error: ownerError } = await admin
      .from("profiles")
      .select("id, business_id, role, is_active")
      .eq("id", caller.id)
      .maybeSingle();

    if (
      ownerError ||
      !ownerProfile ||
      ownerProfile.role !== "owner" ||
      !ownerProfile.is_active
    ) {
      return response(
        { error: "Solo una propietaria activa puede administrar asistentes." },
        403,
      );
    }

    const body = (await req.json()) as RequestBody;
    const action = body.action;

    if (!["invite", "update", "set-active"].includes(action)) {
      return response({ error: "Operación no válida." }, 400);
    }

    // INVITAR ASISTENTE
    if (action === "invite") {
      const name = validateName(body.name);
      const email = normalizeEmail(body.email);

      if (!name || name.length > 120) {
        return response({ error: "Introduce un nombre válido." }, 400);
      }

      if (!isValidEmail(email) || email.length > 254) {
        return response({ error: "Introduce un correo válido." }, 400);
      }

      const { data: existingProfile } = await admin
        .from("profiles")
        .select("id")
        .eq("business_id", ownerProfile.business_id)
        .ilike("email", email)
        .maybeSingle();

      if (existingProfile) {
        return response(
          { error: "Ya existe una cuenta con ese correo en el negocio." },
          409,
        );
      }

      const { data: invitation, error: invitationError } =
        await admin.auth.admin.inviteUserByEmail(email, {
          redirectTo: appUrl,
          data: {
            full_name: name,
            role: "assistant",
          },
        });

      if (invitationError || !invitation.user) {
        console.error("Error al invitar asistente:", invitationError);
        return response(
          {
            error:
              invitationError?.message ??
              "No fue posible enviar la invitación.",
          },
          400,
        );
      }

      const { data: newProfile, error: profileError } = await admin
        .from("profiles")
        .insert({
          id: invitation.user.id,
          business_id: ownerProfile.business_id,
          full_name: name,
          email,
          role: "assistant",
          is_active: true,
        })
        .select("id, full_name, email, role, is_active")
        .single();

      if (profileError || !newProfile) {
        // Evitar dejar una cuenta Auth huérfana si falla el perfil.
        await admin.auth.admin.deleteUser(invitation.user.id);

        console.error("Error al crear perfil de asistente:", profileError);
        return response(
          { error: "La invitación no pudo completarse. Inténtalo nuevamente." },
          500,
        );
      }

      return response({ assistant: mapAssistant(newProfile) }, 201);
    }

    // VALIDAR QUE LA CUENTA OBJETIVO SEA UNA ASISTENTE DEL NEGOCIO.
    const assistantId = body.id;

    if (
      typeof assistantId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        assistantId,
      )
    ) {
      return response({ error: "Identificador de asistente no válido." }, 400);
    }

    const { data: target, error: targetError } = await admin
      .from("profiles")
      .select("id, business_id, full_name, email, role, is_active")
      .eq("id", assistantId)
      .eq("business_id", ownerProfile.business_id)
      .eq("role", "assistant")
      .maybeSingle();

    if (targetError || !target) {
      return response(
        { error: "No se encontró la asistente en este negocio." },
        404,
      );
    }

    // EDITAR NOMBRE Y CORREO
    if (action === "update") {
      const name = validateName(body.name);
      const email = normalizeEmail(body.email);

      if (!name || name.length > 120) {
        return response({ error: "Introduce un nombre válido." }, 400);
      }

      if (!isValidEmail(email) || email.length > 254) {
        return response({ error: "Introduce un correo válido." }, 400);
      }

      const { data: duplicate } = await admin
        .from("profiles")
        .select("id")
        .eq("business_id", ownerProfile.business_id)
        .ilike("email", email)
        .neq("id", assistantId)
        .maybeSingle();

      if (duplicate) {
        return response(
          { error: "Otra cuenta del negocio ya utiliza ese correo." },
          409,
        );
      }

      const { data: authUserData, error: authUserError } =
        await admin.auth.admin.getUserById(assistantId);

      if (authUserError || !authUserData.user) {
        return response(
          { error: "No se encontró la cuenta de autenticación." },
          404,
        );
      }

      const oldEmail = authUserData.user.email ?? "";

      if (oldEmail.toLowerCase() !== email) {
        const { error: emailError } = await admin.auth.admin.updateUserById(
          assistantId,
          {
            email,
            email_confirm: true,
          },
        );

        if (emailError) {
          return response(
            {
              error: `No fue posible actualizar el correo: ${emailError.message}`,
            },
            400,
          );
        }
      }

      const { data: updatedProfile, error: updateError } = await admin
        .from("profiles")
        .update({
          full_name: name,
          email,
        })
        .eq("id", assistantId)
        .eq("business_id", ownerProfile.business_id)
        .select("id, full_name, email, role, is_active")
        .single();

      if (updateError || !updatedProfile) {
        // Si falla el perfil, intentar devolver el correo anterior.
        if (oldEmail.toLowerCase() !== email) {
          await admin.auth.admin.updateUserById(assistantId, {
            email: oldEmail,
            email_confirm: true,
          });
        }

        console.error("Error al actualizar perfil:", updateError);
        return response(
          { error: "No fue posible guardar los cambios de la asistente." },
          500,
        );
      }

      return response({ assistant: mapAssistant(updatedProfile) });
    }

    // ACTIVAR O DESACTIVAR
    if (action === "set-active") {
      if (typeof body.active !== "boolean") {
        return response({ error: "Estado de cuenta no válido." }, 400);
      }

      if (target.is_active === body.active) {
        return response({ assistant: mapAssistant(target) });
      }

      // El perfil inactivo bloquea el acceso mediante las políticas RLS.
      const { data: updatedProfile, error: statusError } = await admin
        .from("profiles")
        .update({ is_active: body.active })
        .eq("id", assistantId)
        .eq("business_id", ownerProfile.business_id)
        .select("id, full_name, email, role, is_active")
        .single();

      if (statusError || !updatedProfile) {
        console.error("Error al cambiar estado:", statusError);
        return response(
          { error: "No fue posible actualizar el estado de la asistente." },
          500,
        );
      }

      // Bloquear también el inicio de sesión de la cuenta desactivada.
      const { error: banError } = await admin.auth.admin.updateUserById(
        assistantId,
        {
          ban_duration: body.active ? "none" : "876000h",
        },
      );

      if (banError) {
        // Revertir el perfil si Auth no pudo aplicar el bloqueo.
        await admin
          .from("profiles")
          .update({ is_active: target.is_active })
          .eq("id", assistantId);

        console.error("Error al actualizar bloqueo Auth:", banError);
        return response(
          { error: "No fue posible actualizar el acceso de la asistente." },
          500,
        );
      }

      return response({ assistant: mapAssistant(updatedProfile) });
    }

    return response({ error: "Operación no implementada." }, 400);
  } catch (error) {
    console.error("Error inesperado en manage-assistants:", error);

    return response(
      { error: "Ocurrió un error inesperado al administrar asistentes." },
      500,
    );
  }
});
