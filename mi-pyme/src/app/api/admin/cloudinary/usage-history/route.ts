import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.rol !== "ADMIN") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const days = parseInt(searchParams.get("days") || "30", 10);

  const desde = new Date();
  desde.setDate(desde.getDate() - days);
  desde.setUTCHours(0, 0, 0, 0);

  const snapshots = await prisma.cloudinaryUsageSnapshot.findMany({
    where: { fecha: { gte: desde } },
    orderBy: { fecha: "asc" },
  });

  return NextResponse.json({
    snapshots: snapshots.map((s: { fecha: Date; storageBytes: bigint; bandwidthBytes: bigint; creditsUsed: number; resourcesCount: number; transformations: number }) => ({
      fecha: s.fecha.toISOString().split("T")[0],
      storageMB: Number(s.storageBytes) / 1024 / 1024,
      bandwidthMB: Number(s.bandwidthBytes) / 1024 / 1024,
      creditsUsed: s.creditsUsed,
      resourcesCount: s.resourcesCount,
      transformations: s.transformations,
    })),
  });
}
