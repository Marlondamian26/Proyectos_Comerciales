import { NextResponse } from "next/server";
import { Rol } from "@/lib/auth/roles";
import { requireRole } from "@/lib/auth/requireRole";
import { DatosPagoService } from "@/services/DatosPagoService";
import prisma from "@/lib/db/prisma";
import { BusinessError } from "@/shared/types";

const service = new DatosPagoService();

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRole([Rol.CLIENTE, Rol.NEGOCIO, Rol.ADMIN]);
    const { id } = await params;
    if (session.rol === Rol.CLIENTE) {
      const pagoRelacionado = await prisma.pago.findFirst({
        where: { pedido: { usuarioId: session.id, negocioId: id } },
        select: { id: true },
      });
      if (!pagoRelacionado) {
        throw new BusinessError("No tienes un pago asociado a este negocio", "NO_AUTORIZADO", 403);
      }
    }
    const activosSolo = session.rol !== Rol.ADMIN;
    const puedeGestionar = session.rol === Rol.ADMIN || session.rol === Rol.NEGOCIO;
    return NextResponse.json(
      await service.listarNegocio(
        id,
        activosSolo,
        puedeGestionar ? session.id : undefined,
        puedeGestionar ? session.rol ?? "" : undefined
      )
    );
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Error" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRole([Rol.NEGOCIO, Rol.ADMIN]);
    const { id } = await params;
    const body = await request.json();
    const created = await service.crearNegocio(id, session.id, session.rol ?? "", body);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Error" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request
) {
  try {
    const session = await requireRole([Rol.NEGOCIO, Rol.ADMIN]);
    const body = await request.json();
    if (!body.id) return NextResponse.json({ error: "id requerido" }, { status: 400 });
    const updated = await service.actualizar(body.id, session.id, session.rol ?? "", body);
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request
) {
  try {
    const session = await requireRole([Rol.NEGOCIO, Rol.ADMIN]);
    const body = await request.json();
    if (!body.id) return NextResponse.json({ error: "id requerido" }, { status: 400 });
    const updated = await service.eliminarLogico(body.id, session.id, session.rol ?? "");
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Error" }, { status: 500 });
  }
}
