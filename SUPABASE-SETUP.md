# Infraestructura de Supabase – Mistage Beauty

## 1. Introducción

Mistage Beauty utiliza Supabase como plataforma de servicios para gestionar la autenticación de usuarios, el almacenamiento de información y las operaciones administrativas que requieren ejecución en el servidor.

La infraestructura está compuesta por Supabase Auth, PostgreSQL, Row Level Security (RLS) y Supabase Edge Functions.

La integración permite centralizar la administración de los datos de Mistage Beauty y aplicar controles de acceso según la identidad y el rol de cada usuario.

La aplicación utiliza una única estructura empresarial y no contempla múltiples negocios.

## 2. Componentes utilizados

| Componente               | Función dentro del sistema                                     |
| ------------------------ | -------------------------------------------------------------- |
| Supabase Auth            | Autenticación y administración de sesiones.                    |
| Supabase Database        | Almacenamiento de información mediante PostgreSQL.             |
| Row Level Security (RLS) | Control de acceso a los registros de la base de datos.         |
| Supabase Edge Functions  | Ejecución de operaciones administrativas en el servidor.       |
| Supabase Migrations      | Versionado de la estructura y los cambios de la base de datos. |

## 3. Autenticación de usuarios

La autenticación se gestiona mediante Supabase Auth.

El sistema utiliza autenticación por correo electrónico y contraseña. La sesión del usuario se mantiene mediante los mecanismos de persistencia y actualización de sesión proporcionados por Supabase.

Las operaciones de autenticación contempladas son:

- Inicio de sesión.
- Cierre de sesión.
- Recuperación de contraseña.
- Actualización de contraseña.
- Consulta de la sesión activa.
- Validación del estado del perfil asociado al usuario.

La aplicación también sincroniza el cierre de sesión entre pestañas del navegador para evitar que una sesión permanezca activa en una pestaña después de cerrarse en otra.

## 4. Estructura de la base de datos

La base de datos utiliza PostgreSQL y contiene las entidades principales del sistema.

### 4.1. Tabla `businesses`

Almacena la información de Mistage Beauty.

La aplicación utiliza esta entidad como único contexto empresarial y la relaciona con los perfiles, ingresos, métodos de pago y configuraciones.

### 4.2. Tabla `profiles`

Almacena los perfiles asociados a las cuentas de autenticación.

Contiene la información necesaria para identificar a la propietaria y a sus asistentes, así como sus roles y estados de acceso.

### 4.3. Tabla `payment_methods`

Almacena los métodos de pago disponibles para Mistage Beauty.

Permite administrar sus nombres, colores y estado de activación.

### 4.4. Tabla `incomes`

Almacena los ingresos registrados.

Cada registro contiene información como:

- Identificador del ingreso.
- Negocio al que pertenece.
- Método de pago asociado.
- Fecha del ingreso.
- Monto.
- Nota o descripción adicional.
- Información de creación y actualización.

### 4.5. Tabla `business_settings`

Almacena las configuraciones propias de Mistage Beauty, incluyendo la información utilizada para administrar las metas mensuales.

## 5. Relaciones entre las entidades

La estructura de la base de datos mantiene relaciones entre el negocio y sus registros asociados.

- Los perfiles se vinculan con Mistage Beauty.
- Los métodos de pago pertenecen al negocio.
- Los ingresos pertenecen al negocio.
- Los ingresos pueden relacionarse con un método de pago.
- Las configuraciones se asocian al negocio.

Estas relaciones permiten mantener organizada la información y establecer restricciones de integridad referencial.

## 6. Seguridad a nivel de fila (RLS)

Las políticas de Row Level Security constituyen uno de los principales mecanismos de protección de la información.

RLS está habilitado en las tablas públicas principales:

- `businesses`
- `profiles`
- `payment_methods`
- `incomes`
- `business_settings`

Las políticas controlan qué registros puede consultar o modificar cada usuario autenticado.

La autorización considera principalmente:

- La identidad del usuario autenticado.
- Su pertenencia al sistema.
- Su rol.
- El tipo de operación solicitada.

Los usuarios no autenticados no tienen acceso a los registros protegidos de estas tablas.

## 7. Control de permisos en la base de datos

Además de las políticas RLS, el sistema utiliza permisos de PostgreSQL para limitar las operaciones disponibles sobre determinadas columnas.

En la tabla `incomes`, las columnas que pueden modificarse mediante las operaciones ordinarias de actualización están restringidas a:

- `payment_method_id`
- `income_date`
- `amount`
- `note`

En la tabla `payment_methods`, las columnas modificables están restringidas a:

- `name`
- `color`
- `is_active`

Las restricciones complementan las políticas RLS y reducen la posibilidad de modificar información que no corresponde a la operación solicitada.

## 8. Funciones auxiliares de seguridad

La base de datos utiliza funciones auxiliares para centralizar comprobaciones relacionadas con la identidad y los permisos.

Entre ellas se encuentran:

| Función                     | Responsabilidad                                                       |
| --------------------------- | --------------------------------------------------------------------- |
| `current_business_id`       | Obtiene el identificador del negocio asociado al usuario actual.      |
| `current_business_role`     | Obtiene el rol del usuario.                                           |
| `is_active_business_member` | Comprueba que el usuario tenga una vinculación activa con el negocio. |
| `is_business_owner`         | Comprueba si el usuario tiene el rol de propietaria.                  |

Estas funciones apoyan las políticas de seguridad y permiten reutilizar las comprobaciones de autorización.

## 9. Supabase Edge Functions

El sistema utiliza la función `manage-assistants` para centralizar las operaciones administrativas relacionadas con los asistentes.

La función contempla las siguientes acciones:

- `invite`: invitación de un asistente.
- `update`: actualización de información de un asistente.
- `set-active`: activación o desactivación de un asistente.

Antes de procesar una operación, la función:

1. Valida el token de autenticación del solicitante.
2. Comprueba que el usuario esté activo.
3. Verifica que tenga el rol de propietaria.
4. Comprueba que el perfil objetivo corresponda a un asistente de Mistage Beauty.
5. Ejecuta la operación autorizada.

La función utiliza la clave de servicio de Supabase exclusivamente en el entorno del servidor. Esta credencial no se expone al frontend.

La verificación de JWT está habilitada para la función.

## 10. Gestión de migraciones

La estructura de la base de datos se encuentra versionada mediante migraciones SQL.

La migración inicial define las entidades principales, sus relaciones, restricciones, funciones auxiliares y políticas de seguridad.

Las migraciones permiten mantener un registro de la evolución estructural de la base de datos y documentar los cambios realizados durante el desarrollo del sistema.

## 11. Configuración de seguridad de autenticación

La configuración de autenticación contempla medidas para proteger las cuentas de usuario, entre ellas:

- Confirmación de correo electrónico.
- Protección de los cambios de correo electrónico.
- Requisitos de complejidad para las contraseñas.
- Restricciones de longitud mínima de contraseña.
- Validación de sesiones autenticadas.
- Recuperación y actualización de contraseñas.

La protección contra contraseñas filtradas depende de la disponibilidad de esta funcionalidad en el plan contratado de Supabase.

## 12. Consideraciones de seguridad

La integración con Supabase sigue el principio de limitar los privilegios y proteger la información del negocio.

Se aplican las siguientes consideraciones:

- Las credenciales privilegiadas no se incluyen en el código del frontend.
- Las operaciones administrativas se ejecutan en el servidor.
- Las políticas RLS controlan el acceso a los registros.
- Los permisos de base de datos limitan las operaciones sobre columnas sensibles.
- Las funciones auxiliares centralizan comprobaciones de autorización.
- Las funciones del servidor validan la identidad y los permisos antes de ejecutar operaciones.

## 13. Alcance de la infraestructura

La infraestructura actual proporciona los servicios necesarios para la gestión de ingresos de Mistage Beauty.

Incluye autenticación, persistencia de datos, control de acceso, administración de asistentes y almacenamiento de configuraciones del negocio.

La infraestructura está destinada a un único negocio y no contempla funcionalidades multiempresa. La gestión de gastos tampoco forma parte del alcance actual.
