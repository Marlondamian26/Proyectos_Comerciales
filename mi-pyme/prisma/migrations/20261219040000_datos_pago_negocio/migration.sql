CREATE TYPE "TipoDatoPago" AS ENUM ('QR', 'CUENTA_BANCARIA', 'TARJETA');

CREATE TABLE "datos_pago_negocio" (
    "id" TEXT NOT NULL,
    "negocioId" TEXT,
    "proveedorLogisticoId" TEXT,
    "tipo" "TipoDatoPago" NOT NULL,
    "qrUrl" TEXT,
    "qrDescripcion" TEXT,
    "banco" TEXT,
    "numeroCuenta" TEXT,
    "titular" TEXT,
    "moneda" "Moneda" NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "datos_pago_negocio_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "datos_pago_negocio_negocioId_idx" ON "datos_pago_negocio"("negocioId");
CREATE INDEX "datos_pago_negocio_proveedorLogisticoId_idx" ON "datos_pago_negocio"("proveedorLogisticoId");

ALTER TABLE "datos_pago_negocio"
ADD CONSTRAINT "datos_pago_negocio_negocioId_fkey"
FOREIGN KEY ("negocioId") REFERENCES "Negocio"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "datos_pago_negocio"
ADD CONSTRAINT "datos_pago_negocio_proveedorLogisticoId_fkey"
FOREIGN KEY ("proveedorLogisticoId") REFERENCES "ProveedorLogistico"("id") ON DELETE CASCADE ON UPDATE CASCADE;
