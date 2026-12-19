"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { CreditCard, QrCode } from "lucide-react";
import { formatoMonto } from "@/shared/utils/formato-monto";

type DatoPago = {
  id: string;
  tipo: "QR" | "CUENTA_BANCARIA" | "TARJETA";
  qrUrl: string | null;
  qrDescripcion: string | null;
  banco: string | null;
  numeroCuenta: string | null;
  titular: string | null;
  moneda: string;
  activo: boolean;
};

export function DatosPagoCliente({
  negocioId,
  negocioNombre,
  monto,
  moneda,
}: {
  negocioId: string;
  negocioNombre: string;
  monto: number | string;
  moneda: string;
}) {
  const [datos, setDatos] = useState<DatoPago[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    void fetch(`/api/negocios/${negocioId}/datos-pago`, { signal: controller.signal })
      .then(async (res) => (res.ok ? res.json() : []))
      .then((result) => setDatos(Array.isArray(result) ? result : []))
      .finally(() => setCargando(false));
    return () => controller.abort();
  }, [negocioId]);

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold mb-1">Datos de pago de {negocioNombre}</h2>
      <p className="text-sm text-muted-foreground mb-4">
        Transfiere {formatoMonto(monto)} {moneda} a uno de estos metodos.
      </p>
      {cargando ? (
        <p className="text-sm text-muted-foreground">Cargando metodos de pago...</p>
      ) : datos.length === 0 ? (
        <p className="text-sm text-warning">
          Este negocio aun no ha configurado metodos de pago activos.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {datos.filter((dato) => dato.activo).map((dato) => (
            <div key={dato.id} className="rounded-lg border border-border p-4">
              {dato.tipo === "QR" ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 font-medium">
                    <QrCode className="h-4 w-4" /> QR
                  </div>
                  {dato.qrUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={dato.qrUrl} alt={dato.qrDescripcion ?? "Codigo QR"} className="max-h-48 rounded-md" />
                  )}
                  {dato.qrDescripcion && <p className="text-sm text-muted-foreground">{dato.qrDescripcion}</p>}
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-medium">
                    <CreditCard className="h-4 w-4" /> {dato.tipo === "TARJETA" ? "Tarjeta" : "Cuenta bancaria"}
                  </div>
                  {dato.banco && <p className="text-sm"><span className="text-muted-foreground">Banco:</span> {dato.banco}</p>}
                  {dato.numeroCuenta && <p className="text-sm"><span className="text-muted-foreground">Numero:</span> {dato.numeroCuenta}</p>}
                  {dato.titular && <p className="text-sm"><span className="text-muted-foreground">Titular:</span> {dato.titular}</p>}
                  <p className="text-sm"><span className="text-muted-foreground">Moneda:</span> {dato.moneda}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
