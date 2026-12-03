# Supabase

## Esquema

La migración `supabase/migrations/202612030001_initial_schema.sql` crea las siguientes tablas:

- `businesses`: negocios registrados en la aplicación.
- `profiles`: perfiles asociados a usuarios de Supabase Auth y sus roles.
- `payment_methods`: métodos de pago disponibles para cada negocio.
- `incomes`: ingresos, fecha, importe, método, nota y usuario que registró el movimiento.
- `business_settings`: datos del negocio y objetivo mensual.

Los identificadores son UUID, los importes utilizan `numeric(12,2)` y la fecha del ingreso se almacena como `date`. La migración habilita RLS y define políticas de acceso para los roles `owner` y `assistant`.

## Aplicar migraciones

1. Abrir el proyecto en Supabase.
2. Ir a **SQL Editor** y crear una consulta nueva.
3. Copiar el contenido de la migración y ejecutarlo.
4. Verificar las cinco tablas en **Table Editor**.

Las migraciones posteriores deben agregarse como archivos nuevos dentro de `supabase/migrations/`. No se deben modificar migraciones que ya hayan sido aplicadas en un entorno compartido; los cambios se incorporan mediante una nueva migración.

## Seguridad

RLS debe permanecer habilitado en todas las tablas expuestas por la API. Las políticas restringen el acceso al negocio asociado al perfil autenticado. Las operaciones de alta de usuarios, asignación de roles, invitaciones y desactivación requieren una función o servicio de confianza.

La clave publicable puede utilizarse desde el navegador con las políticas RLS correctamente configuradas. La clave secreta o `service_role` nunca debe exponerse en el frontend.

## Estado

El esquema inicial está creado. La autenticación del frontend, los repositorios de persistencia y las pruebas de autorización desde la aplicación aún deben integrarse antes de utilizar datos reales.
