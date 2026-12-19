import { NextResponse } from "next/server";
import { Rol } from "@/lib/auth/roles";
import { requireRole } from "@/lib/auth/requireRole";
import {
  listPagosDeUsuarioAction,
  crearPagoAction,
} from "@/lib/actions";
import { BusinessError } from "@/shared/types";
import prisma from "@/lib/db/prisma";

function handleError(err: unknown) {
  if (err instanceof BusinessError) {
    return NextResponse.json(
      { error: err.message, code: err.code },
      { status: err.status }
    );
  }
  const message = err instanceof Error ? err.message : String(err);
  console.error("Error in pagos API:", err);
  return NextResponse.json({ error: message }, { status: 500 });
}

export async function GET(request: Request) {
  try {
    const session = await requireRole([Rol.CLIENTE, Rol.ADMIN]);
    const url = new URL(request.url);
    const pedidoId = url.searchParams.get("pedidoId");

    if (pedidoId) {
      const { getPagoDePedidoAction } = await import("@/lib/actions");
      const result = await getPagoDePedidoAction(pedidoId);

      if (result && typeof result === "object" && "error" in result) {
        return NextResponse.json(
          { error: result.error, code: result.codigo },
          { status: result.statusCode }
        );
      }

      return NextResponse.json(result);
    }

    const estado = url.searchParams.get("estado")?.split(",") ?? undefined;
    const metodo = url.searchParams.get("metodo")?.split(",") ?? undefined;
    const entidadPago = url.searchParams.get("entidadPago")?.split(",") ?? undefined;
    const idTransferencia = url.searchParams.get("idTransferencia") ?? undefined;
    const page = url.searchParams.get("page") ? Number(url.searchParams.get("page")) : undefined;
    const limit = url.searchParams.get("limit") ? Number(url.searchParams.get("limit")) : undefined;

    if (session.rol === Rol.ADMIN) {
      const pageNumber = page ?? 1;
      const limitNumber = limit ?? 50;
      const skip = (pageNumber - 1) * limitNumber;
      const [pagos, total] = await Promise.all([
        prisma.pago.findMany({
          include: {
            pedido: {
              include: {
                negocio: { select: { id: true, nombre: true, direccion: true } },
                usuario: { select: { id: true, email: true, nombre: true } },
              },
            },
            factura: { select: { id: true, numero: true } },
          },
          orderBy: { createdAt: "desc" },
          skip,
          take: limitNumber,
        }),
        prisma.pago.count(),
      ]);
      return NextResponse.json({
        data: pagos,
        pagination: { page: pageNumber, limit: limitNumber, total, totalPages: Math.ceil(total / limitNumber) },
      });
    }

    const result = await listPagosDeUsuarioAction({ estado, metodo, entidadPago, idTransferencia, page, limit });

    if (result && typeof result === "object" && "error" in result) {
      return NextResponse.json(
        { error: result.error, code: result.codigo },
        { status: result.statusCode }
      );
    }

    return NextResponse.json(result);
  } catch (err: unknown) {
    return handleError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireRole([Rol.CLIENTE, Rol.ADMIN]);
    const body = await request.json();

    const result = await crearPagoAction(
      body.pedidoId,
      body.metodoPago ?? body.metodo,
      body.datosPago ?? body
    );

    if (result && typeof result === "object" && "error" in result) {
      return NextResponse.json(
        { error: result.error, code: result.codigo },
        { status: result.statusCode }
      );
    }

    return NextResponse.json(result);
  } catch (err: unknown) {
    return handleError(err);
  }
}
