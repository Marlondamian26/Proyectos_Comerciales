import prisma from "@/lib/db/prisma";
import { logAudit } from "./utils/audit";
import { BusinessError } from "@/shared/types";
import { Rol } from "@/generated/prisma/client";

export type DatoPagoInput = {
  tipo: "QR" | "CUENTA_BANCARIA" | "TARJETA";
  qrUrl?: string | null;
  qrDescripcion?: string | null;
  banco?: string | null;
  numeroCuenta?: string | null;
  titular?: string | null;
  moneda: "CUP" | "USD" | "EUR" | "MLC" | "USD_TRANSFER" | "EUR_TRANSFER";
  activo?: boolean;
};

export class DatosPagoService {
  private async assertNegocio(userId: string, rol: string, negocioId: string) {
    if (rol === Rol.ADMIN) return;
    if (rol !== Rol.NEGOCIO) {
      throw new BusinessError("No tienes permiso para gestionar datos de pago", "NO_AUTORIZADO", 403);
    }
    const negocio = await prisma.negocio.findFirst({
      where: {
        id: negocioId,
        OR: [
          { userId },
          { negocioUsuarios: { some: { userId, rol: { in: ["GESTOR", "ADMIN"] } } } },
        ],
      },
      select: { id: true },
    });
    if (!negocio) throw new BusinessError("No tienes permiso sobre este negocio", "NO_AUTORIZADO", 403);
  }

  private async assertProveedor(userId: string, rol: string, proveedorId: string) {
    if (rol === Rol.ADMIN) return;
    if (rol !== Rol.LOGISTICA) {
      throw new BusinessError("No tienes permiso para gestionar datos de pago", "NO_AUTORIZADO", 403);
    }
    const proveedor = await prisma.proveedorLogistico.findFirst({
      where: { id: proveedorId, usuarioId: userId },
      select: { id: true },
    });
    if (!proveedor) throw new BusinessError("No tienes permiso sobre este proveedor", "NO_AUTORIZADO", 403);
  }

  private validar(data: DatoPagoInput) {
    if (data.tipo === "QR") {
      if (!data.qrUrl || !/^https?:\/\//.test(data.qrUrl)) {
        throw new BusinessError("El QR requiere una URL valida", "VALIDACION", 400);
      }
      return;
    }
    if (!data.numeroCuenta?.trim()) {
      throw new BusinessError("El numero de cuenta o tarjeta es obligatorio", "VALIDACION", 400);
    }
  }

  async listarNegocio(negocioId: string, activosSolo = false, userId?: string, rol?: string) {
    if (userId && rol) await this.assertNegocio(userId, rol, negocioId);
    return prisma.datosPagoNegocio.findMany({
      where: { negocioId, ...(activosSolo ? { activo: true } : {}) },
      orderBy: { createdAt: "desc" },
    });
  }

  async listarProveedor(proveedorId: string, activosSolo = false, userId?: string, rol?: string) {
    if (userId && rol) await this.assertProveedor(userId, rol, proveedorId);
    return prisma.datosPagoNegocio.findMany({
      where: { proveedorLogisticoId: proveedorId, ...(activosSolo ? { activo: true } : {}) },
      orderBy: { createdAt: "desc" },
    });
  }

  async crearNegocio(negocioId: string, userId: string, rol: string, data: DatoPagoInput) {
    await this.assertNegocio(userId, rol, negocioId);
    this.validar(data);
    const created = await prisma.datosPagoNegocio.create({
      data: { ...data, negocioId, proveedorLogisticoId: null },
    });
    await logAudit("DATOS_PAGO_CREADOS", userId, created.id, { negocioId, tipo: data.tipo });
    return created;
  }

  async crearProveedor(proveedorId: string, userId: string, rol: string, data: DatoPagoInput) {
    await this.assertProveedor(userId, rol, proveedorId);
    this.validar(data);
    const created = await prisma.datosPagoNegocio.create({
      data: { ...data, proveedorLogisticoId: proveedorId, negocioId: null },
    });
    await logAudit("DATOS_PAGO_CREADOS", userId, created.id, { proveedorLogisticoId: proveedorId, tipo: data.tipo });
    return created;
  }

  async actualizar(id: string, userId: string, rol: string, data: DatoPagoInput) {
    const actual = await prisma.datosPagoNegocio.findUnique({ where: { id } });
    if (!actual) throw new BusinessError("Dato de pago no encontrado", "NO_ENCONTRADO", 404);
    if (actual.negocioId) await this.assertNegocio(userId, rol, actual.negocioId);
    if (actual.proveedorLogisticoId) await this.assertProveedor(userId, rol, actual.proveedorLogisticoId);
    this.validar(data);
    const before = { tipo: actual.tipo, activo: actual.activo };
    const updated = await prisma.datosPagoNegocio.update({
      where: { id },
      data,
    });
    await logAudit("DATOS_PAGO_ACTUALIZADOS", userId, id, { before, after: { tipo: data.tipo, activo: data.activo } });
    return updated;
  }

  async eliminarLogico(id: string, userId: string, rol: string) {
    const actual = await prisma.datosPagoNegocio.findUnique({ where: { id } });
    if (!actual) throw new BusinessError("Dato de pago no encontrado", "NO_ENCONTRADO", 404);
    if (actual.negocioId) await this.assertNegocio(userId, rol, actual.negocioId);
    if (actual.proveedorLogisticoId) await this.assertProveedor(userId, rol, actual.proveedorLogisticoId);
    const updated = await prisma.datosPagoNegocio.update({ where: { id }, data: { activo: false } });
    await logAudit("DATOS_PAGO_ELIMINADOS", userId, id, { activoAnterior: actual.activo, activoNuevo: false });
    return updated;
  }
}
