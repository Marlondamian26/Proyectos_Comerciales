# Pagos multi-rol

## Modelo

`DatosPagoNegocio` representa métodos de pago independientes para un `Negocio` o un
`ProveedorLogistico`. Los registros pueden desactivarse sin eliminarse.

## Permisos

- `NEGOCIO`: solo crea, modifica y desactiva datos de sus negocios.
- `LOGISTICA`: solo gestiona datos de su proveedor logístico.
- `ADMIN`: puede seleccionar y gestionar cada negocio o proveedor por separado.
- `CLIENTE`: solo puede consultar métodos activos asociados al negocio de su propio pago.

## Autorización de pagos

Los métodos de `PagoService` y las rutas de `/api/pagos` verifican el usuario propietario,
el negocio del pedido o el proveedor de la opción logística. El cliente no puede modificar
estados; el negocio y la logística solo actúan sobre pagos de su propia entidad.
