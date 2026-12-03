# Administración de cuentas

## Acceso privado

Mistage Beauty no ofrece registro público. El inicio de sesión es la única pantalla de autenticación disponible para usuarios finales y no permite seleccionar un rol.

## Cuenta inicial de propietaria

Durante la entrega del sistema, una persona administradora crea la cuenta de la propietaria en Supabase Auth y vincula su UUID con un perfil `owner` y el negocio correspondiente. La propietaria establece su contraseña mediante el flujo seguro de invitación o recuperación de Supabase Auth.

No se incluyen credenciales iniciales ni cuentas de ejemplo en el repositorio.

## Cuentas de asistentes

La propietaria podrá invitar asistentes desde la aplicación. La invitación y la creación del perfil `assistant` se ejecutarán mediante una Edge Function o un servicio de servidor que utilice la API administrativa de Supabase. El navegador nunca recibirá la clave administrativa.

La desactivación de una asistente debe bloquear su acceso sin eliminar el historial de ingresos que haya registrado.

## Roles y permisos

- `owner`: administración del negocio, métodos de pago, configuración, equipo y operaciones sobre ingresos.
- `assistant`: consulta de información y registro de ingresos; sin permisos para editar o eliminar ingresos ni administrar el negocio.

Los roles se asignan en una operación de confianza y se aplican mediante políticas RLS. La interfaz puede ocultar acciones no permitidas, pero la autorización efectiva corresponde a la base de datos y al servidor.
