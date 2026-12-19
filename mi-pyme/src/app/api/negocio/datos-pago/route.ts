import { NextResponse } from "next/server";
import { Rol } from "@/lib/auth/roles";
import { requireRole } from "@/lib/auth/requireRole";
import prisma from "@/lib/db/prisma";
import { DatosPagoService } from "@/services/DatosPagoService";

const service = new DatosPagoService();

async function obtenerNegocio(userId: string) {
  return prisma.negocio.findFirst({
    where: {
      activo: true,
      OR: [
        { userId },
        { negocioUsuarios: { some: { userId } } },
      ],
    },
    select: { id: true, nombre: true },
  });
}

export async function GET() {
  const session = await requireRole([Rol.NEGOCIO, Rol.ADMIN]);
  const negocio = await obtenerNegocio(session.id);
  if (!negocio) return NextResponse.json({ error: "Negocio no encontrado" }, { status: 404 });
  return NextResponse.json({
    negocio,
    datos: await service.listarNegocio(negocio.id),
  });
}

export async function POST(request: Request) {
  const session = await requireRole([Rol.NEGOCIO, Rol.ADMIN]);
  const negocio = await obtenerNegocio(session.id);
  if (!negocio) return NextResponse.json({ error: "Negocio no encontrado" }, { status: 404 });
  const body = await request.json();
  return NextResponse.json(await service.crearNegocio(negocio.id, session.id, session.rol ?? "", body), { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await requireRole([Rol.NEGOCIO, Rol.ADMIN]);
  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: "id requerido" }, { status: 400 });
  return NextResponse.json(await service.actualizar(body.id, session.id, session.rol ?? "", body));
}

export async function DELETE(request: Request) {
  const session = await requireRole([Rol.NEGOCIO, Rol.ADMIN]);
  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: "id requerido" }, { status: 400 });
  return NextResponse.json(await service.eliminarLogico(body.id, session.id, session.rol ?? ""));
}
