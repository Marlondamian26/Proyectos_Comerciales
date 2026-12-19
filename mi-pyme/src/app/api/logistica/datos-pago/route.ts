import { NextResponse } from "next/server";
import { Rol } from "@/lib/auth/roles";
import { requireRole } from "@/lib/auth/requireRole";
import prisma from "@/lib/db/prisma";
import { DatosPagoService } from "@/services/DatosPagoService";

const service = new DatosPagoService();

export async function GET() {
  const session = await requireRole([Rol.LOGISTICA, Rol.ADMIN]);
  const proveedor = await prisma.proveedorLogistico.findFirst({
    where: { usuarioId: session.id },
    select: { id: true, nombre: true },
  });
  if (!proveedor) return NextResponse.json({ error: "Proveedor no encontrado" }, { status: 404 });
  return NextResponse.json({
    proveedor,
    datos: await service.listarProveedor(proveedor.id),
  });
}

export async function POST(request: Request) {
  const session = await requireRole([Rol.LOGISTICA, Rol.ADMIN]);
  const proveedor = await prisma.proveedorLogistico.findFirst({
    where: { usuarioId: session.id },
    select: { id: true },
  });
  if (!proveedor) return NextResponse.json({ error: "Proveedor no encontrado" }, { status: 404 });
  const body = await request.json();
  return NextResponse.json(await service.crearProveedor(proveedor.id, session.id, session.rol ?? "", body), { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await requireRole([Rol.LOGISTICA, Rol.ADMIN]);
  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: "id requerido" }, { status: 400 });
  return NextResponse.json(await service.actualizar(body.id, session.id, session.rol ?? "", body));
}

export async function DELETE(request: Request) {
  const session = await requireRole([Rol.LOGISTICA, Rol.ADMIN]);
  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: "id requerido" }, { status: 400 });
  return NextResponse.json(await service.eliminarLogico(body.id, session.id, session.rol ?? ""));
}
