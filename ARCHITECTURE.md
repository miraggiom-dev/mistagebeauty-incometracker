# Arquitectura del sistema – Mistage Beauty

## 1. Introducción

Mistage Beauty – Income Tracker es una aplicación web desarrollada para gestionar los ingresos de un único negocio: Mistage Beauty.

Su arquitectura está organizada en capas para separar la interfaz de usuario, la lógica de aplicación, las reglas del dominio y el acceso a los servicios externos.

La solución utiliza un monorepo administrado mediante pnpm Workspaces y una arquitectura de frontend integrada con los servicios de Supabase.

## 2. Visión general de la arquitectura

La aplicación se compone de los siguientes elementos:

1. **Frontend:** presenta la interfaz web y permite la interacción con los usuarios.
2. **Capa de aplicación:** coordina los casos de uso y las operaciones disponibles.
3. **Capa de dominio:** contiene los conceptos y las reglas propias de la gestión de ingresos.
4. **Capa de infraestructura:** implementa la comunicación con la base de datos y los servicios externos.
5. **Supabase Auth:** gestiona la autenticación y las sesiones.
6. **Supabase Database:** almacena la información del negocio.
7. **Supabase Edge Functions:** ejecuta operaciones administrativas que requieren privilegios controlados.
8. **Vercel:** aloja y publica la aplicación web.

## 3. Organización por capas

### 3.1. Capa de presentación

Es responsable de mostrar la información y recibir las acciones de los usuarios.

Está desarrollada con React, TypeScript y Tailwind CSS. Incluye las vistas, componentes visuales, formularios, paneles y elementos de navegación.

Entre sus responsabilidades se encuentran:

- Presentar el panel principal y los indicadores.
- Mostrar el historial de ingresos.
- Proporcionar formularios para registrar y administrar información.
- Mostrar las opciones disponibles según el rol del usuario.
- Presentar mensajes de validación y resultados de las operaciones.

### 3.2. Capa de aplicación

Coordina las operaciones que puede realizar el sistema.

Esta capa organiza los casos de uso y conecta las acciones de la interfaz con las reglas del dominio y los servicios de infraestructura.

Sus responsabilidades incluyen:

- Coordinar el registro, consulta, edición y eliminación de ingresos.
- Gestionar las operaciones relacionadas con los métodos de pago.
- Coordinar la consulta de estadísticas y reportes.
- Gestionar la información de configuración del negocio.
- Coordinar las operaciones relacionadas con los asistentes.
- Validar las operaciones antes de ejecutarlas cuando corresponde.

### 3.3. Capa de dominio

Representa los conceptos principales del negocio y sus reglas.

Entre sus elementos se encuentran:

- Ingresos.
- Métodos de pago.
- Perfil del negocio.
- Usuarios y roles.
- Metas mensuales.
- Estadísticas y períodos de consulta.

Esta capa permite mantener las reglas del negocio separadas de los detalles visuales y de la comunicación con servicios externos.

### 3.4. Capa de infraestructura

Contiene las implementaciones que permiten conectar la aplicación con servicios externos.

Entre sus responsabilidades se encuentran:

- Crear y administrar la conexión con Supabase.
- Implementar el acceso a los datos.
- Gestionar las operaciones de autenticación.
- Consultar y administrar los perfiles.
- Ejecutar las operaciones administrativas mediante funciones del servidor.
- Facilitar la comunicación entre la aplicación y los servicios de almacenamiento y autenticación.

## 4. Arquitectura de servicios externos

### 4.1. Supabase Auth

Se utiliza para gestionar la identidad de los usuarios y sus sesiones.

El servicio permite:

- Autenticar usuarios.
- Mantener las sesiones.
- Cerrar sesiones.
- Solicitar la recuperación de contraseñas.
- Actualizar contraseñas.

La información del perfil y el rol del usuario se relaciona con los registros almacenados en la base de datos.

### 4.2. Supabase Database

La persistencia de la información se realiza mediante PostgreSQL administrado por Supabase.

Las principales entidades de información son:

| Entidad             | Responsabilidad                                                           |
| ------------------- | ------------------------------------------------------------------------- |
| `businesses`        | Almacena la información del único negocio administrado por la aplicación. |
| `profiles`          | Mantiene los perfiles y roles de los usuarios.                            |
| `payment_methods`   | Almacena los métodos de pago disponibles.                                 |
| `incomes`           | Registra los ingresos del negocio.                                        |
| `business_settings` | Almacena las configuraciones y metas del negocio.                         |

La estructura de datos responde a un único contexto empresarial: Mistage Beauty.

### 4.3. Supabase Edge Functions

Las funciones del servidor permiten ejecutar operaciones que requieren privilegios adicionales sin exponer credenciales administrativas en el navegador.

La función `manage-assistants` centraliza las operaciones administrativas relacionadas con los asistentes.

Entre las operaciones contempladas se encuentran:

- Invitar asistentes.
- Actualizar información de asistentes.
- Activar o desactivar asistentes.

La función valida la identidad del usuario que realiza la solicitud, comprueba que tenga el rol de propietaria y limita las operaciones a los perfiles de asistentes de Mistage Beauty.

## 5. Modelo de acceso y permisos

El sistema utiliza dos roles:

**Owner**

Representa a la propietaria del negocio. Tiene acceso a las operaciones administrativas y a la gestión general de la información.

**Assistant**

Representa a un usuario con permisos limitados. Puede consultar el panel y los ingresos, además de registrar nuevos ingresos. No tiene autorización para editar o eliminar ingresos ni para administrar métodos de pago, configuración o asistentes.

La autorización se aplica tanto desde la interfaz como en los mecanismos de seguridad de la base de datos y las funciones del servidor.

## 6. Modelo de datos

La estructura de datos se organiza alrededor de un único negocio y sus integrantes.

Las principales relaciones conceptuales son:

- El negocio mantiene los perfiles de la propietaria y sus asistentes.
- El negocio tiene distintos métodos de pago.
- El negocio puede registrar múltiples ingresos.
- Cada ingreso pertenece al negocio y puede estar asociado a un método de pago.
- Las configuraciones se almacenan de forma independiente de los registros de ingresos.

Los identificadores UUID permiten identificar los registros y establecer relaciones entre las entidades.

La definición estructural de la base de datos se encuentra versionada mediante migraciones de Supabase.

## 7. Flujo general de una operación

El funcionamiento general de una operación sigue este proceso:

1. El usuario inicia una acción desde la interfaz.
2. La capa de presentación recoge la información correspondiente.
3. La capa de aplicación coordina el caso de uso.
4. Se aplican las validaciones y restricciones correspondientes.
5. La capa de infraestructura se comunica con Supabase o con la función del servidor que corresponda.
6. La base de datos verifica las políticas de acceso aplicables y procesa la operación.
7. El resultado regresa a la aplicación.
8. La interfaz actualiza la información y comunica el resultado al usuario.

Las operaciones administrativas que requieren privilegios elevados se ejecutan mediante la función del servidor correspondiente.

## 8. Seguridad de la arquitectura

La arquitectura incorpora diferentes mecanismos de protección:

- Autenticación mediante Supabase Auth.
- Row Level Security (RLS) para restringir el acceso a los registros.
- Restricción de operaciones según el rol del usuario.
- Validación de identidad y permisos en las funciones del servidor.
- Protección de credenciales administrativas.
- Restricciones de acceso a columnas sensibles mediante permisos de base de datos.
- Políticas de seguridad HTTP configuradas en la aplicación publicada.

Estos mecanismos trabajan conjuntamente para evitar que un usuario acceda a información u operaciones que no le corresponden.

## 9. Infraestructura de publicación

La aplicación web se encuentra alojada en Vercel, mientras que Supabase proporciona los servicios de autenticación, base de datos y ejecución de funciones del servidor.

Esta distribución separa la publicación de la interfaz de la administración de los datos y las operaciones privilegiadas.

## 10. Consideraciones arquitectónicas

La solución está diseñada para mantener separadas las responsabilidades de presentación, aplicación, dominio e infraestructura.

La arquitectura permite:

- Mantener organizada la lógica del negocio.
- Reducir el acoplamiento entre los componentes.
- Centralizar el acceso a los servicios externos.
- Aplicar controles de seguridad en diferentes niveles.
- Facilitar el mantenimiento y la evolución del sistema.

El alcance funcional actual está centrado exclusivamente en la gestión de ingresos de Mistage Beauty. La aplicación no contempla la administración de múltiples negocios ni la gestión de gastos.
