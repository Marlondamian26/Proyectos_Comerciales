import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/Button";
import prisma from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export default async function NegocioDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const negocio = await prisma.negocio.findUnique({
    where: { id },
    include: {
      areas: { include: { area: true } },
      area: true,
      subareas: { include: { subarea: true } },
    },
  });

  if (!negocio || !negocio.activo) notFound();

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <article className="overflow-hidden rounded-2xl border bg-card">
        {negocio.imagenUrl && (
          <div className="relative h-72">
            <Image
              src={negocio.imagenUrl}
              alt={negocio.nombre}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 1024px"
            />
          </div>
        )}
        <div className="p-6 sm:p-8">
          <h1 className="text-3xl font-bold">{negocio.nombre}</h1>
          {negocio.descripcion && (
            <p className="mt-3 text-muted-foreground">{negocio.descripcion}</p>
          )}
          <div className="mt-5 flex flex-wrap gap-4 text-sm text-muted-foreground">
            {negocio.areas.length > 0 ? (
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {negocio.areas.map((item) => item.area.nombre).join(", ")}
              </span>
            ) : negocio.area ? (
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {negocio.area.nombre}
              </span>
            ) : null}
          </div>
          <div className="mt-8">
            <Button asChild size="lg">
              <Link href={`/catalogo?negocioId=${negocio.id}`}>
                Ver productos y servicios
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </article>
    </main>
  );
}
