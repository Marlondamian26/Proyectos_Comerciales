import { beforeAll, afterAll, describe, expect, it } from "vitest";
import { setupTestData, cleanupTestData, prisma } from "./setup";
import { NegocioService } from "@/services/NegocioService";
import { CatalogService } from "@/services/CatalogService";
import { Rol } from "@/generated/prisma/client";

describe("Negocio multi-area", () => {
  let testData: Awaited<ReturnType<typeof setupTestData>>;
  const service = new NegocioService();
  const catalogService = new CatalogService();

  beforeAll(async () => {
    testData = await setupTestData();
  });

  afterAll(async () => {
    await cleanupTestData();
  });

  it("reemplaza las áreas existentes y conserva la selección histórica", async () => {
    await prisma.user.update({
      where: { id: testData.usuario.id },
      data: { rol: Rol.NEGOCIO },
    });
    await prisma.negocio.update({
      where: { id: testData.negocio.id },
      data: { userId: testData.usuario.id },
    });

    const areaA = await prisma.area.create({
      data: { nombre: "Alimentos", slug: `alimentos-${Date.now()}`, activo: true },
    });
    const areaB = await prisma.area.create({
      data: { nombre: "Aseo", slug: `aseo-${Date.now()}`, activo: true },
    });

    await service.actualizarNegocio(
      testData.negocio.id,
      { areaIds: [areaA.id, areaB.id, areaA.id] },
      testData.usuario.id,
      Rol.NEGOCIO
    );

    const areas = await prisma.negocioArea.findMany({
      where: { negocioId: testData.negocio.id },
      select: { areaId: true },
      orderBy: { areaId: "asc" },
    });
    expect(areas).toHaveLength(2);
    expect(new Set(areas.map((item) => item.areaId))).toEqual(
      new Set([areaA.id, areaB.id])
    );
  });

  it("rechaza una actualización sin áreas", async () => {
    await expect(
      service.actualizarNegocio(
        testData.negocio.id,
        { areaIds: [] },
        testData.usuario.id,
        Rol.NEGOCIO
      )
    ).rejects.toMatchObject({ code: "VALIDACION" });
  });

  it("filtra negocios por cada área asignada", async () => {
    const areaA = await prisma.area.create({
      data: { nombre: "Perfumería", slug: `perfumeria-${Date.now()}`, activo: true },
    });
    await prisma.negocioArea.create({
      data: { negocioId: testData.negocio.id, areaId: areaA.id },
    });

    const negocios = await catalogService.listarNegocios({ areaId: areaA.id });

    expect(negocios.map((negocio) => negocio.id)).toContain(testData.negocio.id);
  });
});
