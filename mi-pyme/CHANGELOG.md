# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- Menús de acciones: apertura controlada, cierre con Escape/click exterior, navegación por teclado
  y atributos ARIA completos en las tarjetas administrativas.
- Áreas: añadir, editar y desactivar áreas ahora ejecutan operaciones reales protegidas por rol
  de administrador mediante `/api/areas`.
- Notificaciones: “Ver detalle” marca primero la notificación como leída y elimina el elemento
  local antes de navegar; la API devuelve un error visible si el cambio no puede completarse.

- **Favicon y logo móvil**: el activo tipado como logotipo interior fue normalizado a
  `Logotipo-pin-interior.png`; se configuró como favicon mediante `metadata.icons` y se
  eliminó el `favicon.ico` heredado de `src/app/`.
- **ReservaService.ts**: `const fechaIni = new Date` (sin paréntesis) → `new Date(datos.fechaHoraInicio)`.
  El typo asignaba la función constructora `Date` en lugar de una instancia, causando
  `TypeError: fechaIni.getTime is not a function` en runtime.
- **ReservaService.ts**: Interfaz `CrearReservaParams` — campo `fechaHoraFincio` corregido a `fechaHoraInicio`.
  El typo se propagaba a todos los consumidores (actions.ts, API routes, tests).
- **ReservaService.ts**: En `prisma.reserva.create()` se usaba `fechaHoraFin: fechaIni` en lugar de
  `fechaHoraInicio: fechaIni, fechaHoraFin: fechaFin`. Corregido mapeo de campos.
- **PedidosService.ts**: Sangría extra en `actualizarEstado` (línea 234) — corregida a 2 espacios.

### Added

- **Pagos multi-rol independientes**: se agregó `DatosPagoNegocio` para QR, cuentas bancarias y tarjetas
  asociadas de forma separada a cada negocio o proveedor logístico. Negocios y logística pueden
  administrar únicamente sus propios datos; el administrador puede gestionarlos por entidad.
  El detalle de pago del cliente consulta los datos activos del negocio del pedido.

- **Negocio multi-área**: `Negocio` y `SolicitudAltaNegocio` admiten múltiples áreas mediante
  `NegocioArea` y `SolicitudAltaNegocioArea`, con migración automática de los datos históricos.
- Formularios de registro y perfil con selección múltiple de áreas y filtrado compatible de subáreas.
- Panel administrativo y catálogo preparados para mostrar y filtrar todas las áreas de un negocio.
- **src/tests/regresion-typos.test.ts**: Tests de regresión para los typos corregidos.
  Incluye tests de tipo (`@ts-expect-error` para `fechaHoraFincio`) y tests de runtime
  (`toBeInstanceOf(Date)` / `typeof getTime === "function"`).
- Tests de integración para `ReservaService` (crearReserva → listarReservas) y
  `PedidosService` (getPedido → listPedidosDeUsuario → actualizarEstado).
- Documentación en `SERVICE_ARCHITECTURE.md` con detalle de typos, impacto y decisión
  de migración directa.
- Normas de calidad tipos en `AGENTS.md` y `CLAUDE.md` para prevenir reintroducción de typos.

### Security

- No security changes in this release.
