import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/requireRole";
import { Rol } from "@/lib/auth/roles";
import { actualizarArea } from "@/lib/actions";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole([Rol.ADMIN]);
    const { id } = await params;
    const body = await request.json();
    const datos: { nombre?: string; slug?: string; activo?: boolean } = {};
    if (typeof body.nombre === "string") datos.nombre = body.nombre.trim();
    if (typeof body.slug === "string") datos.slug = body.slug.trim();
    if (typeof body.activo === "boolean") datos.activo = body.activo;
    const area = await actualizarArea(id, datos);
    return NextResponse.json(area);
  } catch (error) {
    console.error("Error updating area:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update area" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole([Rol.ADMIN]);
    const { id } = await params;
    const area = await actualizarArea(id, { activo: false });
    return NextResponse.json(area);
  } catch (error) {
    console.error("Error deleting area:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete area" },
      { status: 500 }
    );
  }
}
