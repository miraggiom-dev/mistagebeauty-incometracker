# Administración y aprovisionamiento de cuentas – Mistage Beauty

## 1. Introducción

Mistage Beauty cuenta con un sistema de administración de usuarios que permite controlar quién puede acceder a la información del negocio y qué operaciones puede realizar dentro de la aplicación.

El sistema utiliza Supabase Auth para la autenticación y una tabla de perfiles para relacionar las cuentas con el negocio y sus respectivos roles.

La aplicación está diseñada exclusivamente para un único negocio: Mistage Beauty. La gestión de usuarios contempla dos tipos de cuenta: propietaria (Owner) y asistente (Assistant).

## 2. Tipos de usuario

### 2.1. Propietaria (Owner)

La propietaria es la usuaria principal del sistema y dispone de los permisos administrativos.

Sus responsabilidades incluyen:

- Consultar el panel principal.
- Registrar, consultar, editar y eliminar ingresos.
- Administrar métodos de pago.
- Modificar la información y configuración del negocio.
- Establecer metas mensuales.
- Consultar estadísticas y generar reportes.
- Invitar asistentes.
- Actualizar la información de los asistentes.
- Activar y desactivar cuentas de asistentes.

### 2.2. Asistente (Assistant)

El asistente dispone de permisos operativos limitados.

Puede:

- Iniciar y cerrar sesión.
- Consultar el panel principal.
- Consultar los ingresos registrados.
- Registrar nuevos ingresos.

No puede:

- Editar ingresos existentes.
- Eliminar ingresos.
- Administrar métodos de pago.
- Modificar la configuración del negocio.
- Administrar otros asistentes.

## 3. Relación entre autenticación y perfiles

El sistema separa la autenticación de la información funcional del usuario.

**Supabase Auth** administra las credenciales, la identidad y la sesión.

La tabla `profiles` almacena la información del perfil asociada a la cuenta, incluyendo:

- Identificador del usuario.
- Nombre del perfil.
- Negocio al que pertenece.
- Rol asignado.
- Estado de acceso.

Esta separación permite utilizar el servicio de autenticación para verificar la identidad y la información del perfil para determinar los permisos dentro de Mistage Beauty.

## 4. Invitación de asistentes

La propietaria puede invitar asistentes desde la sección de gestión de usuarios de la aplicación.

El proceso contempla:

1. La propietaria proporciona la información necesaria para invitar al asistente.
2. La aplicación solicita la operación a la función del servidor `manage-assistants`.
3. La función valida la identidad y los permisos de la propietaria.
4. Se procesa la invitación mediante los servicios de autenticación.
5. Se relaciona la cuenta con el perfil correspondiente dentro de Mistage Beauty.
6. El asistente puede acceder a la aplicación de acuerdo con su rol y estado.

Las operaciones administrativas se ejecutan en el servidor para evitar exponer credenciales privilegiadas en el frontend.

## 5. Actualización de asistentes

La propietaria puede actualizar la información permitida de los asistentes registrados en Mistage Beauty.

La operación se procesa mediante la función `manage-assistants`, que comprueba que el usuario solicitante tenga autorización y que el perfil objetivo corresponda a un asistente del sistema.

## 6. Activación y desactivación de cuentas

El sistema contempla el control del estado de las cuentas de asistentes.

La propietaria puede activar o desactivar un asistente.

La desactivación restringe el acceso del usuario a las funcionalidades protegidas de la aplicación. La activación permite recuperar el acceso de acuerdo con los permisos de su rol.

El estado de la cuenta se verifica como parte de los controles de autorización.

## 7. Control de acceso

Los permisos se aplican en diferentes niveles:

- **Interfaz:** muestra únicamente las opciones disponibles para el rol correspondiente.
- **Capa de aplicación:** coordina las operaciones permitidas.
- **Base de datos:** utiliza políticas RLS y restricciones de permisos.
- **Funciones del servidor:** validan la identidad y los privilegios antes de ejecutar operaciones administrativas.

La ocultación de opciones en la interfaz no constituye por sí sola un mecanismo de seguridad. Las restricciones también se aplican en los servicios que procesan las operaciones.

## 8. Organización de usuarios

Mistage Beauty mantiene un único negocio como contexto de operación.

Los perfiles registrados corresponden a la propietaria y a los asistentes autorizados para utilizar la aplicación.

Las operaciones administrativas se limitan a las cuentas de asistentes pertenecientes a este sistema. No existe una funcionalidad para registrar, administrar o separar múltiples negocios dentro de la aplicación.

## 9. Recuperación y actualización de contraseñas

La gestión de contraseñas se realiza mediante Supabase Auth.

La aplicación contempla:

- Solicitud de recuperación de contraseña.
- Actualización de contraseña.
- Validación de la sesión correspondiente al proceso de recuperación.

Estas operaciones permiten que los usuarios administren el acceso a sus cuentas sin que la aplicación tenga que almacenar directamente sus contraseñas.

## 10. Restricciones administrativas

Las operaciones administrativas disponibles actualmente mediante la función `manage-assistants` son:

| Operación                               | Disponibilidad  |
| --------------------------------------- | --------------- |
| Invitar asistentes                      | Implementada    |
| Actualizar asistentes                   | Implementada    |
| Activar asistentes                      | Implementada    |
| Desactivar asistentes                   | Implementada    |
| Eliminar asistentes desde la aplicación | No implementada |

La eliminación de cuentas no forma parte de las operaciones administrativas disponibles en la interfaz actual.

## 11. Consideraciones de seguridad

La administración de cuentas incorpora las siguientes medidas:

- Validación de la identidad del usuario solicitante.
- Comprobación del rol de propietaria.
- Verificación del estado activo de la cuenta.
- Restricción de las operaciones a los perfiles registrados en Mistage Beauty.
- Uso de funciones del servidor para operaciones privilegiadas.
- Protección de las credenciales administrativas.
- Aplicación de políticas RLS en la base de datos.

## 12. Alcance actual

El sistema permite administrar las cuentas de la propietaria y sus asistentes mediante roles y permisos diferenciados.

La propietaria mantiene el control administrativo del negocio, mientras que los asistentes disponen de acceso limitado a las operaciones necesarias para registrar y consultar ingresos.

La aplicación está concebida para un único negocio y no contempla funcionalidades multiempresa ni administración de negocios independientes.
