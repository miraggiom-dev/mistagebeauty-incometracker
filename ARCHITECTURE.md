# Arquitectura

## Organización del repositorio

El proyecto utiliza pnpm workspaces y separa la interfaz web de las operaciones que requieren confianza del servidor. Supabase proporciona PostgreSQL y autenticación; las funciones administrativas se ejecutarán fuera del navegador.

## Aplicación web

La interfaz sigue una arquitectura modular por funcionalidades con límites inspirados en Clean Architecture:

- `frontend/src/app`: composición y coordinación de la aplicación.
- `frontend/src/components`: componentes visuales, controles y navegación compartidos.
- `frontend/src/features`: autenticación, panel, ingresos, estadísticas, informes y configuración.
- `frontend/src/domain`: entidades, contratos y reglas del negocio.
- `frontend/src/application`: cálculos y validaciones independientes de la interfaz.
- `frontend/src/infrastructure`: adaptadores externos y exportación de informes.

Las reglas del dominio no deben depender de React, almacenamiento del navegador ni del SDK de Supabase.

## Datos y autorización

Los registros del negocio se almacenan en PostgreSQL. Cada registro pertenece a un negocio y el acceso se controla mediante Row Level Security. Las comprobaciones de rol en React sirven para adaptar la interfaz, pero no sustituyen la autorización en la base de datos.

La clave administrativa de Supabase solo puede utilizarse en operaciones de servidor. Nunca debe incluirse en el código del frontend ni en variables `VITE_*`.

## Roles

- `owner`: administra el negocio, los métodos de pago, la configuración y el equipo; puede crear, consultar, modificar y eliminar ingresos.
- `assistant`: consulta la información del negocio y registra ingresos; no puede modificar ni eliminar ingresos ni administrar la configuración.

La asignación de roles y la activación de cuentas son operaciones administrativas. Los usuarios no pueden seleccionar ni modificar su propio rol.

## Semana laboral

La semana laboral va de martes a sábado. Domingo y lunes no son laborables. Los informes semanales consideran el periodo completo y no lo dividen al cambiar de mes. Los informes mensuales clasifican los ingresos por la fecha individual de la transacción.

## Alcance

La versión inicial está dedicada al registro y análisis de ingresos. El control de gastos queda fuera de alcance.
