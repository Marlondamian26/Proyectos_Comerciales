CREATE TABLE "negocio_area" (
    "negocioId" TEXT NOT NULL,
    "areaId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "negocio_area_pkey" PRIMARY KEY ("negocioId", "areaId")
);

CREATE TABLE "solicitud_alta_negocio_area" (
    "solicitudId" TEXT NOT NOT NULL,
    "areaId" TEXT NOT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "solicitud_alta_negocio_area_pkey" PRIMARY KEY ("solicitudId", "areaId")
);

CREATE INDEX "negocio_area_areaId_idx" ON "negocio_area"("areaId");
CREATE INDEX "solicitud_alta_negocio_area_areaId_idx" ON "solicitud_alta_negocio_area"("areaId");

ALTER TABLE "negocio_area"
ADD CONSTRAINT "negocio_area_negocioId_fkey"
FOREIGN KEY ("negocioId") REFERENCES "Negocio"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "negocio_area"
ADD CONSTRAINT "negocio_area_areaId_fkey"
FOREIGN KEY ("areaId") REFERENCES "Area"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "solicitud_alta_negocio_area"
ADD CONSTRAINT "solicitud_alta_negocio_area_solicitudId_fkey"
FOREIGN KEY ("solicitudId") REFERENCES "SolicitudAltaNegocio"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "solicitud_alta_negocio_area"
ADD CONSTRAINT "solicitud_alta_negocio_area_areaId_fkey"
FOREIGN KEY ("areaId") REFERENCES "Area"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "negocio_area" ("negocioId", "areaId")
SELECT "id", "areaId"
FROM "Negocio"
WHERE "areaId" IS NOT NULL
ON CONFLICT ("negocioId", "areaId") DO NOTHING;

INSERT INTO "solicitud_alta_negocio_area" ("solicitudId", "areaId")
SELECT "id", "areaId"
FROM "SolicitudAltaNegocio"
WHERE "areaId" IS NOT NULL
ON CONFLICT ("solicitudId", "areaId") DO NOTHING;
