# Guía de Usuario — Mi-Pyme

Documentación de uso de la plataforma Mi-Pyme organizada por tipo de usuario (rol). Esta guía explica qué puede hacer cada rol, qué rutas puede acceder y cómo realizar las acciones principales.

---

## Tabla de Contenidos

1. [Resumen de roles](#resumen-de-roles)
2. [Administrador (ADMIN)](#administrador-admin)
3. [Cliente (CLIENTE)](#cliente-cliente)
4. [Negocio (NEGOCIO)](#negocio-negocio)
5. [Logística (LOGISTICA)](#logistica-logistica)
6. [Autenticación y seguridad](#autenticacion-y-seguridad)
7. [Administrador genérico (fallback)](#administrador-generico-fallback)

---

## Resumen de roles

| Rol | ¿Registro público? | ¿Cómo se obtiene? | Panel principal |
|-----|--------------------|-------------------|-----------------|
| **ADMIN** | No | Asignación por un admin existente | `/admin` |
| **CLIENTE** | Sí | Registro directo en `/auth/registro` | `/cliente` |
| **NEGOCIO** | No | Solicitud de alta + aprobación del admin | `/negocio` |
| **LOGISTICA** | No | Solicitud de alta + aprobación del admin | `/logistica` |

Roles definidos en `prisma/schema.prisma` (`enum Rol`): `ADMIN`, `CLIENTE`, `NEGOCIO`, `LOGISTICA`.

---

## Administrador (ADMIN)

### Qué es

El Administrador tiene control total sobre la plataforma. Puede gestionar usuarios, negocios, solicitudes de rol, pagos, facturas, reportes fiscales y la configuración visual de la página de inicio. Es el único rol que puede crear otros usuarios y cambiar sus roles.

### Rutas de página accesibles

| Ruta | Descripción |
|------|-------------|
| `/admin` | Panel principal de administración |
| `/admin/usuarios` | Listado de usuarios con filtros por rol, estado y fechas |
| `/admin/usuarios/nuevo` | Crear un nuevo usuario (cualquier rol) |
| `/admin/usuarios/[id]` | Detalle de un usuario específico |
| `/admin/usuarios/[id]/rol` | Cambiar el rol de un usuario |
| `/admin/usuarios/[id]/estado` | Activar o desactivar un usuario |
| `/admin/usuarios/[id]/reset-password` | Resetear la contraseña de un usuario |
| `/admin/solicitudes-rol` | Listar solicitudes de alta de negocio/logística |
| `/admin/solicitudes-rol/[id]/aprobar` | Aprobar una solicitud de rol |
| `/admin/solicitudes-rol/[id]/rechazar` | Rechazar una solicitud con motivo |
| `/admin/pagos` | Gestión de todos los pagos del sistema |
| `/admin/facturas` | Listado de facturas |
| `/admin/reportes/fiscal` | Reporte fiscal (totales, IVA, base imponible) |
| `/admin/hero` | Gestión de imágenes hero del home |
| `/admin/home-backgrounds` | Fondos de secciones de la página de inicio |

### Acciones principales

- **Gestionar usuarios:** listar, crear, editar, activar/desactivar, cambiar rol, resetear contraseña y eliminar (soft-delete) usuarios.
- **Gestionar solicitudes de rol:** aprobar o rechazar solicitudes de usuarios que quieren convertirse en NEGOCIO o LOGISTICA.
- **Gestionar pagos:** listar todos los pagos del sistema, reembolsar pagos (solo ADMIN).
- **Reportes:** generar reporte fiscal agregado (facturas, IVA, base imponible por negocio).
- **Configuración visual:** gestionar imágenes hero y fondos de secciones del home.
- **Todas las acciones de CLIENTE y NEGOCIO:** el administrador también puede acceder a las rutas y acciones de los otros roles.

### Restricciones

- Solo ADMIN puede acceder a `/api/admin/*` y a las rutas `/admin/*`.
- No puede cambiar su propio rol a algo distinto de ADMIN.
- No puede eliminar el último administrador activo sin doble confirmación de contraseña.
- Si `isActive: false` no puede iniciar sesión. Si `mustChangePassword: true` solo puede navegar a `/perfil/cambiar-password`.

---

## Cliente (CLIENTE)

### Qué es

El Cliente es el rol predeterminado de todos los usuarios que se registran públicamente en la plataforma. Puede explorar el catálogo, realizar pedidos, hacer reservas, pagar, consultar sus facturas y solicitar un cambio de rol a NEGOCIO o LOGISTICA.

### Rutas de página accesibles

| Ruta | Descripción |
|------|-------------|
| `/cliente` | Dashboard del cliente |
| `/perfil` | Perfil de usuario (editar datos, foto) |
| `/perfil/cambiar-password` | Cambiar contraseña |
| `/perfil/notificaciones` | Preferencias de notificación |
| `/catalogo` | Catálogo de productos |
| `/catalogo/[id]` | Detalle de producto |
| `/servicios` | Listado de servicios |
| `/servicios/[id]` | Detalle de servicio |
| `/carrito` | Carrito de compras |
| `/checkout` | Preparar compra |
| `/checkout/confirmacion` | Confirmar compra |
| `/pedidos` | Mis pedidos |
| `/pedidos/[id]` | Detalle de pedido (solo propios) |
| `/pagos` | Mis pagos |
| `/pagos/[id]` | Detalle de pago (solo propios) |
| `/reservas` | Mis reservas |
| `/facturas` | Mis facturas |
| `/facturas/[id]` | Detalle de factura (solo propias) |
| `/notificaciones` | Mis notificaciones |
| `/negocios/[id]` | Detalle público de un negocio |
| `/solicitar-rol` | Solicitar cambio a NEGOCIO o LOGISTICA |
| `/solicitar-rol/estado` | Estado de mis solicitudes |
| `/mis-solicitudes` | Listar mis solicitudes de rol |
| `/auth/*` | Login, registro, recuperación de contraseña |

### Acciones principales

- **Registrarse:** el registro público siempre asigna rol `CLIENTE`. Requiere aceptar Términos y Condiciones y Política de Privacidad.
- **Explorar catálogo:** ver productos y servicios disponibles públicamente.
- **Comprar:** agregar productos al carrito, preparar checkout, validar cupones, pagar y recibir factura.
- **Reservar:** crear reservas de servicios en negocios.
- **Pagar:** crear pagos, subir comprobantes, cancelar pagos propios, obtener código de entrega.
- **Gestionar cuenta:** editar perfil, cambiar contraseña, configurar notificaciones, eliminar cuenta propia.
- **Solicitar cambio de rol:** crear solicitud para convertirse en NEGOCIO o LOGISTICA (requiere aprobación del admin).

### Restricciones

- Solo puede ver sus propios pedidos, facturas y pagos (no los de otros usuarios).
- No puede acceder a `/admin/*` ni a `/api/admin/*`.
- No puede acceder a `/logistica/*`.
- No puede acceder a `/negocio/*` a menos que sea dueño de algún negocio.
- No puede crear usuarios ni cambiar roles.

---

## Negocio (NEGOCIO)

### Qué es

El Negocio es un usuario dueño de uno o más establecimientos en la plataforma. Puede gestionar sus productos, servicios, inventario, horarios, opciones logísticas, pedidos recibidos, reservas, pagos, facturas, cupones, promociones y combos. Para obtener este rol se requiere una solicitud de alta aprobada por un administrador.

### Rutas de página accesibles

| Ruta | Descripción |
|------|-------------|
| `/negocio` | Panel principal del negocio |
| `/negocio/mi-negocio` | Datos del negocio propio |
| `/negocio/productos` | Gestión de productos |
| `/negocio/servicios` | Gestión de servicios |
| `/negocio/inventario` | Gestión de inventario |
| `/negocio/pedidos` | Pedidos del negocio |
| `/negocio/reservas` | Reservas del negocio |
| `/negocio/pagos` | Pagos recibidos del negocio |
| `/negocio/facturas` | Facturas del negocio |
| `/negocio/disponibilidad` | Disponibilidad de productos |
| `/negocio/horarios` | Horarios de atención |
| `/negocio/logistica` | Opciones logísticas del negocio |
| `/negocio/combos` | Gestión de combos |
| `/negocio/cupones` | Gestión de cupones |
| `/negocio/promociones` | Gestión de promociones |
| `/negocio/ventas` | Reporte de ventas |
| `/cliente` | También puede acceder al dashboard de cliente |

### Acciones principales

- **Gestionar el negocio:** editar datos del negocio, datos fiscales, subáreas, horarios de atención.
- **Productos y servicios:** crear, editar y eliminar productos y servicios de su propio negocio.
- **Inventario:** actualizar existencias y disponibilidad diaria de productos.
- **Pedidos:** ver pedidos del negocio, cambiar estado de pedidos propios.
- **Reservas:** ver y gestionar reservas de su negocio.
- **Pagos:** confirmar o rechazar pagos recibidos, vincular facturas a pagos, confirmar con código de entrega.
- **Facturas:** emitir facturas de pedidos.
- **Opciones logísticas:** crear, editar y eliminar opciones de envío/domicilio para su negocio.
- **Cupones, promociones y combos:** crear y gestionar descuentos y paquetes.
- **Reportes:** reporte de ventas, productos más vendidos, estado de inventario por negocio.
- **Solicitud de rol:** si aún es CLIENTE, puede solicitar alta como NEGOCIO.

### Restricciones

- Solo puede modificar productos, servicios, inventario y horarios de **su propio negocio** (validación `assertPertenencia`).
- No puede acceder a `/admin/*` ni a `/api/admin/*`.
- No puede acceder a `/logistica/*` (a menos que sea dueño de un negocio y tenga ese rol también).
- No puede crear usuarios ni cambiar roles de otros usuarios.

---

## Logística (LOGISTICA)

### Qué es

El usuario de Logística gestiona la asignación de opciones de envío y el seguimiento de pedidos que requieren transporte o domicilio. Para obtener este rol se requiere una solicitud de alta aprobada por un administrador.

### Rutas de página accesibles

| Ruta | Descripción |
|------|-------------|
| `/logistica` | Panel de logística (pedidos asignados) |
| `/pedidos` | Ver pedidos asignados a logística |
| `/pagos` | Ver pagos |
| `/facturas` | Ver facturas |
| `/reservas` | Ver reservas |
| `/notificaciones` | Notificaciones |
| `/perfil` | Perfil de usuario |
| `/catalogo`, `/servicios` | Catálogo público (solo lectura) |
| `/negocio/*` | Solo si es dueño de algún negocio |

### Acciones principales

- **Listar opciones logísticas:** ver opciones de envío disponibles.
- **Listar proveedores logísticos:** ver proveedores activos con sus opciones.
- **Listar pedidos asignados:** ver pedidos que requieren logística.
- **Asignar logística a pedidos:** asignar una opción logística a un pedido.
- **Actualizar estado de pedidos:** cambiar el estado de pedidos relacionados con su logística.
- **Gestionar solicitudes propias:** ver y cancelar sus propias solicitudes de rol.

### Restricciones

- Solo puede acceder a rutas `/logistica/*`. El middleware redirige `/cliente/*` y `/admin/*` a `/logistica`.
- Puede acceder a `/negocio/*` solo si es dueño de un negocio.
- No tiene endpoints propios para crear pagos, facturas, productos o servicios.
- Su función se centra en asignar logística y actualizar estados de pedido.

---

## Autenticación y seguridad

### Registro público

- El registro público siempre asigna rol `CLIENTE` (nunca `NEGOCIO`, `ADMIN` ni `LOGISTICA`).
- Requiere aceptar Términos y Condiciones y Política de Privacidad.
- URL: `/auth/registro`

### Inicio de sesión

- URL: `/auth/login`
- Se requiere email y contraseña.
- Usuarios con `isActive: false` no pueden iniciar sesión.
- Usuarios con `mustChangePassword: true` son redirigidos a `/perfil/cambiar-password`.
- Máximo 5 intentos fallidos → bloqueo por 15 minutos.
- Los mensajes de error son genéricos ("Credenciales inválidas") para evitar enumeración de usuarios.

### Cierre de sesión

- URL: `/api/auth/logout` (método POST)
- Limpia las cookies de sesión del servidor y del cliente.

### Recuperación de contraseña

- Solicitar recuperación: `/api/auth/recuperar` (envía token por email)
- Resetear contraseña: `/api/auth/resetear` o `/api/auth/validar` con el token recibido
- Los tokens van siempre en el cuerpo de la petición (nunca en query strings)

### Cambio de contraseña

- URL: `/perfil/cambiar-password`
- Requiere la contraseña actual y la nueva contraseña.
- Al cambiarla, se incrementa `sessionVersion` invalidando todas las sesiones activas.

---

## Administrador genérico (fallback)

Cuando no existe ningún administrador activo en la plataforma, el sistema activa automáticamente un **administrador genérico** para permitir el acceso por primera vez.

### Datos del administrador genérico

| Campo | Valor |
|-------|-------|
| Nombre | Administrador Genérico |
| Email | `admin@mi-pyme.local` |
| Usuario | `admin` |
| Rol | `ADMIN` |
| `isGenericAdmin` | `true` |
| `mustChangePassword` | `true` |
| `isActive` | `true` |

### Contraseña de primer acceso

`12345678`

Esta contraseña proviene de la variable de entorno `GENERIC_ADMIN_PASSWORD` en `.env` (valor por defecto `"12345678"`).

### Cómo acceder por primera vez como admin

1. Asegúrese de que no hay ningún usuario con rol `ADMIN` activo en la base de datos.
2. El sistema crea o reactiva automáticamente al usuario `admin@mi-pyme.local` como administrador genérico.
3. Inicie sesión en `/auth/login` con:
   - Email: `admin@mi-pyme.local`
   - Contraseña: `12345678`
4. Al ser `mustChangePassword: true`, será redirigido a `/perfil/cambiar-password` para establecer una nueva contraseña antes de poder navegar por el panel de administración.
5. Una vez cambiado el password, podrá acceder a `/admin` y gestionar la plataforma.

### Nota importante

El administrador genérico es un mecanismo de recuperación. Se recomienda crear al menos un administrador permanente con credenciales seguras y desactivar o eliminar el genérico una vez la plataforma esté operativa.

---

## Matriz resumen de permisos

| Funcionalidad | ADMIN | CLIENTE | NEGOCIO | LOGISTICA |
|--------------|-------|---------|---------|-----------|
| Registro público | No | **Sí** | No (solicitud+aprobación) | No (solicitud+aprobación) |
| Acceso `/admin/*` | Sí | No | No | No |
| Acceso `/negocio/*` | Sí | Solo si dueño | Sí (propio) | Solo si dueño |
| Acceso `/logistica/*` | Sí | No | No | Sí |
| Acceso `/cliente/*` | Sí | Sí | Sí | No |
| Crear usuario | Sí | No | No | No |
| Cambiar rol usuario | Sí | No | No | No |
| Crear negocio | Sí | No | No | No |
| Gestionar productos/servicios | Sí | No | Sí (propio) | No |
| Gestionar inventario | Sí | No | Sí (propio) | No |
| Crear pedidos | Sí | Sí (propios) | Sí (propios) | No |
| Cambiar estado pedido | Sí | No | Sí (del negocio) | Sí |
| Crear pagos | Sí | Sí (propios) | Sí | No |
| Confirmar/rechazar pagos | Sí | No | Sí (recibidos) | No |
| Código de entrega | Sí | Sí | No | No |
| Crear reservas | Sí | Sí (propios) | Sí | No |
| Emitir facturas | Sí | Ver propias | Sí (del negocio) | Ver |
| Reportes globales/fiscal | Sí | No | No | No |
| Reportes por negocio | Sí | No | Sí (propio) | No |
| Solicitud de alta negocio | No | Sí | No | Sí (tipo LOGISTICA) |
| Aprobar/rechazar solicitudes | Sí | No | No | No |
| Asignar logística a pedidos | Sí | No | No | Sí |
| Notificaciones propias | Sí | Sí | Sí | Sí |
| Emitir notificaciones sistema | Sí | No | No | No |
| Gestionar cupones/promociones/combos | Sí | No | Sí (propio) | No |

---

*Documentación generada para la plataforma Mi-Pyme. Consulte el código fuente en `src/lib/actions.ts`, `src/middleware.ts` y `prisma/schema.prisma` para detalles técnicos de implementación.*
