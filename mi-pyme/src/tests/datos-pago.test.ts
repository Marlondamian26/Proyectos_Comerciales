import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma, setupTestData, cleanupTestData } from "./setup";
import { DatosPagoService } from "@/services/DatosPagoService";
import { Rol } from "@/generated/prisma/client";
import { BusinessError } from "@/shared/types";

describe("DatosPagoService aislamiento", () => {
  let ownerId: string;
  let otroOwnerId: string;
  let negocioId: string;
  let otroNegocioId: string;
  const service = new DatosPagoService();

  beforeAll(async () => {
    const data = await setupTestData();
    negocioId = data.negocio.id;
    ownerId = data.usuario.id;
    await prisma.negocio.update({
      where: { id: negocioId },
      data: { userId: ownerId },
    });

    otroOwnerId = (
      await prisma.user.create({
        data: {
          email: "otro-owner-datos-pago@test.com",
          password: "password123",
          nombre: "Otro dueño",
          rol: Rol.NEGOCIO,
        },
      })
    ).id;
    otroNegocioId = (
      await prisma.negocio.create({
        data: {
          nombre: "Otro negocio",
          slug: "otro-negocio-datos-pago",
          userId: otroOwnerId,
          activo: true,
          estado: "ACTIVO",
        },
      })
    ).id;
  });

  afterAll(async () => {
    await cleanupTestData();
  });

  it("permite al dueño crear y listar datos solo de su negocio", async () => {
    const creado = await service.crearNegocio(negocioId, ownerId, Rol.NEGOCIO, {
      tipo: "CUENTA_BANCARIA",
      banco: "Banco Test",
      numeroCuenta: "123456",
      titular: "Mi Negocio",
      moneda: "CUP",
      activo: true,
    });

    expect(creado.negocioId).toBe(negocioId);
    const datos = await service.listarNegocio(negocioId, false, ownerId, Rol.NEGOCIO);
    expect(datos.some((dato) => dato.id === creado.id)).toBe(true);
  });

  it("rechaza que un negocio edite datos de otro negocio", async () => {
    const datoAjeno = await service.crearNegocio(otroNegocioId, otroOwnerId, Rol.NEGOCIO, {
      tipo: "CUENTA_BANCARIA",
      banco: "Banco Ajeno",
      numeroCuenta: "654321",
      titular: "Otro Negocio",
      moneda: "CUP",
      activo: true,
    });

    await expect(
      service.actualizar(datoAjeno.id, ownerId, Rol.NEGOCIO, {
        tipo: "TARJETA",
        numeroCuenta: "999",
        titular: "Intento ajeno",
        moneda: "USD",
        activo: true,
      })
    ).rejects.toBeInstanceOf(BusinessError);
  });
});
