# Mistage Beauty Income Tracker

Aplicación web para registrar y analizar los ingresos de un negocio de belleza. La primera versión está enfocada exclusivamente en ingresos e incluye panel de control, historial, estadísticas, informes y exportación de datos.

## Tecnologías

- React y TypeScript
- Vite
- Tailwind CSS
- pnpm workspaces
- Supabase y PostgreSQL

## Estructura

```text
frontend/                 Aplicación web
backend/                  Operaciones de servidor de confianza
supabase/migrations/      Esquema y políticas de base de datos
ARCHITECTURE.md           Decisiones de arquitectura
ACCOUNT-PROVISIONING.md   Alta y administración de cuentas
SUPABASE-SETUP.md         Configuración de la base de datos
```

## Requisitos

- Node.js compatible con la versión de Vite del proyecto
- pnpm 10.34.3

## Desarrollo

```bash
pnpm install
pnpm dev
```

Comandos adicionales:

```bash
pnpm typecheck
pnpm build
pnpm preview
```

## Reglas del negocio

- La versión inicial registra ingresos; no incluye control de gastos.
- La semana laboral comprende de martes a sábado. Domingo y lunes son días no laborables.
- Los informes semanales consideran la semana completa aunque atraviese dos meses.
- Los informes mensuales clasifican cada ingreso según su fecha de registro.
- Los roles disponibles son `owner` y `assistant`, presentados en la interfaz como Propietaria y Asistente.

## Estado de integración

El esquema inicial de Supabase se encuentra en `supabase/migrations/`. La conexión de autenticación y los repositorios de persistencia de la aplicación están pendientes de integración. Hasta completar esa integración y verificar las políticas de acceso, no debe utilizarse con información real del negocio.

El acceso público mediante registro está deshabilitado. La cuenta inicial de propietaria se provisionará durante la entrega y las cuentas de asistentes se crearán mediante una operación administrativa protegida.
