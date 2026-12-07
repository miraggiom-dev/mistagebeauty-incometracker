# Mistage Beauty – Income Tracker

## 1. Descripción del proyecto

**Mistage Beauty – Income Tracker** es una aplicación web diseñada para la gestión y el seguimiento de los ingresos de Mistage Beauty.

El sistema permite registrar, consultar y analizar los ingresos del negocio, administrar los métodos de pago, establecer metas mensuales y generar reportes que facilitan el seguimiento de su actividad financiera.

La aplicación cuenta con autenticación y control de acceso basado en roles, diferenciando las operaciones disponibles para la propietaria y sus asistentes.

Mistage Beauty está diseñado exclusivamente para un único negocio. No contempla la administración de múltiples negocios ni una estructura multiempresa.

## 2. Objetivos del sistema

- Centralizar el registro de los ingresos.
- Mantener un historial organizado de las transacciones.
- Facilitar el seguimiento del rendimiento financiero.
- Proporcionar estadísticas y comparaciones entre períodos.
- Permitir el establecimiento y seguimiento de metas mensuales.
- Generar reportes en formatos PDF y Excel.
- Mantener un control de acceso según las responsabilidades de cada usuario.

## 3. Tecnologías utilizadas

| Tecnología      | Aplicación dentro del sistema                                       |
| --------------- | ------------------------------------------------------------------- |
| React           | Construcción de la interfaz web.                                    |
| TypeScript      | Tipado estático y mantenimiento del código.                         |
| Vite            | Herramienta de construcción del frontend.                           |
| Tailwind CSS    | Diseño y estilos de la interfaz.                                    |
| Supabase        | Servicios de autenticación, base de datos y funciones del servidor. |
| PostgreSQL      | Sistema de gestión de la base de datos.                             |
| jsPDF           | Generación de reportes PDF.                                         |
| SheetJS (xlsx)  | Exportación de información a Excel.                                 |
| pnpm Workspaces | Organización del monorepo.                                          |
| Vercel          | Alojamiento y publicación de la aplicación web.                     |

## 4. Arquitectura general

El sistema utiliza una arquitectura basada en un frontend web y servicios administrados por Supabase.

Sus principales componentes son:

- **Frontend:** aplicación desarrollada con React y TypeScript, responsable de la interfaz y de la interacción con los usuarios.
- **Capa de aplicación:** contiene la lógica que coordina los casos de uso y las operaciones del sistema.
- **Capa de dominio:** concentra las reglas y los conceptos propios de la gestión de ingresos.
- **Capa de infraestructura:** implementa la comunicación con Supabase y los servicios externos.
- **Base de datos:** almacena la información de Mistage Beauty, los usuarios, los métodos de pago, los ingresos y la configuración.
- **Funciones del servidor:** ejecutan operaciones administrativas que requieren privilegios controlados.

## 5. Funcionalidades principales

### 5.1. Autenticación y gestión de usuarios

- Inicio y cierre de sesión.
- Recuperación y actualización de contraseña.
- Identificación de usuarios según su rol.
- Control de acceso a las funcionalidades.

### 5.2. Panel principal

- Visualización del resumen de ingresos.
- Indicadores del rendimiento del negocio.
- Seguimiento de las metas mensuales.
- Información estadística para apoyar la toma de decisiones.

### 5.3. Gestión de ingresos

- Registro de nuevos ingresos.
- Consulta del historial.
- Edición y eliminación de registros según los permisos del usuario.
- Asociación de cada ingreso con su fecha, monto, método de pago y nota.

### 5.4. Métodos de pago

- Registro de métodos de pago.
- Modificación de sus datos.
- Activación y desactivación.
- Eliminación de métodos de pago.

### 5.5. Estadísticas y reportes

- Comparación de ingresos entre períodos.
- Consulta del historial anual.
- Identificación de los días con mayor ingreso.
- Cálculo de promedios diarios.
- Exportación de reportes en PDF y Excel.

### 5.6. Metas mensuales

- Establecimiento de objetivos de ingresos.
- Visualización del progreso mensual.
- Seguimiento del cumplimiento de las metas.

### 5.7. Gestión de asistentes

- Invitación de asistentes.
- Consulta de los usuarios asociados al negocio.
- Actualización de información.
- Activación y desactivación de cuentas.

### 5.8. Copias de seguridad

- Gestión de respaldos de la información.
- Validación de los archivos de respaldo antes de su procesamiento.

## 6. Roles y permisos

**Propietaria (Owner)**

Tiene acceso a las funcionalidades administrativas y operativas del negocio, incluyendo la gestión de ingresos, métodos de pago, configuración y asistentes.

**Asistente (Assistant)**

Puede consultar el panel principal y los ingresos, además de registrar nuevos ingresos. No puede editar ni eliminar ingresos, administrar métodos de pago, modificar la configuración del negocio ni gestionar asistentes.

## 7. Reglas de negocio

- La aplicación administra exclusivamente la información de Mistage Beauty.
- Los ingresos pertenecen al negocio y se registran de forma individual.
- Cada registro conserva su fecha, monto, método de pago y nota.
- Las operaciones disponibles dependen del rol y los permisos del usuario.
- Los asistentes pueden registrar ingresos, pero no modificar ni eliminar registros existentes.
- La administración de métodos de pago y asistentes corresponde a la propietaria.
- Las metas se gestionan por período mensual.
- Los reportes consideran las fechas de los ingresos para agrupar y presentar la información.

## 8. Seguridad

La aplicación incorpora mecanismos de seguridad para proteger la información:

- Autenticación mediante Supabase Auth.
- Políticas de seguridad a nivel de fila (Row Level Security o RLS).
- Restricción del acceso según la identidad y el rol del usuario.
- Validación de permisos para operaciones administrativas.
- Uso de funciones del servidor para operaciones que requieren privilegios elevados.
- Protección de credenciales privilegiadas, evitando su exposición en el frontend.
- Políticas de seguridad HTTP configuradas para la aplicación publicada.

## 9. Infraestructura y servicios externos

- **Vercel:** publicación y alojamiento de la aplicación web.
- **Supabase Auth:** autenticación y administración de sesiones.
- **Supabase Database:** almacenamiento y consulta de los datos.
- **Supabase Edge Functions:** ejecución de operaciones administrativas controladas.

## 10. Documentación relacionada

- `ARCHITECTURE.md`: descripción de la arquitectura y organización interna.
- `SUPABASE-SETUP.md`: documentación de la infraestructura y los componentes de Supabase.
- `ACCOUNT-PROVISIONING.md`: documentación del proceso de administración de cuentas y permisos.
