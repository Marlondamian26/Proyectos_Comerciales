"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";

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

export function DatosPagoManager({ endpoint, titulo }: { endpoint: string; titulo: string }) {
  const [datos, setDatos] = useState<DatoPago[]>([]);
  const [tipo, setTipo] = useState<DatoPago["tipo"]>("CUENTA_BANCARIA");
  const [qrUrl, setQrUrl] = useState("");
  const [qrDescripcion, setQrDescripcion] = useState("");
  const [banco, setBanco] = useState("");
  const [numeroCuenta, setNumeroCuenta] = useState("");
  const [titular, setTitular] = useState("");
  const [moneda, setMoneda] = useState("CUP");
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  async function cargar() {
    const res = await fetch(endpoint);
    if (res.ok) {
      const result = await res.json();
      setDatos(result.datos ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      const res = await fetch(endpoint, { signal: controller.signal });
      if (res.ok) {
        const result = await res.json();
        setDatos(result.datos ?? []);
      }
      setLoading(false);
    })();
    return () => controller.abort();
  }, [endpoint]);

  async function crear() {
    const body = {
      tipo,
      moneda,
      activo: true,
      ...(tipo === "QR"
        ? { qrUrl, qrDescripcion }
        : { banco, numeroCuenta, titular }),
    };
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const result = await res.json();
      addToast({ message: result.error ?? "No se pudo crear", variant: "error", title: "Error" });
      return;
    }
    setQrUrl("");
    setQrDescripcion("");
    setBanco("");
    setNumeroCuenta("");
    setTitular("");
    await cargar();
    addToast({ message: "Metodo de pago creado", variant: "success", title: "Exito" });
  }

  async function eliminar(id: string) {
    const res = await fetch(endpoint, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      await cargar();
      addToast({ message: "Metodo eliminado", variant: "success", title: "Exito" });
    }
  }

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold mb-4">{titulo}</h2>
      <div className="grid gap-3 md:grid-cols-2 mb-4">
        <label className="text-sm">
          Tipo
          <select className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2" value={tipo} onChange={(e) => setTipo(e.target.value as DatoPago["tipo"])}>
            <option value="QR">QR</option>
            <option value="CUENTA_BANCARIA">Cuenta bancaria</option>
            <option value="TARJETA">Tarjeta</option>
          </select>
        </label>
        <label className="text-sm">
          Moneda
          <select className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2" value={moneda} onChange={(e) => setMoneda(e.target.value)}>
            <option>CUP</option><option>USD</option><option>EUR</option><option>MLC</option><option>USD_TRANSFER</option><option>EUR_TRANSFER</option>
          </select>
        </label>
        {tipo === "QR" ? (
          <>
            <Input label="URL del QR" value={qrUrl} onChange={(e) => setQrUrl(e.target.value)} />
            <Input label="Descripcion" value={qrDescripcion} onChange={(e) => setQrDescripcion(e.target.value)} />
          </>
        ) : (
          <>
            <Input label="Banco" value={banco} onChange={(e) => setBanco(e.target.value)} />
            <Input label="Numero" value={numeroCuenta} onChange={(e) => setNumeroCuenta(e.target.value)} />
            <Input label="Titular" value={titular} onChange={(e) => setTitular(e.target.value)} />
          </>
        )}
      </div>
      <Button size="sm" onClick={() => void crear()}>Anadir metodo</Button>

      <div className="mt-6 space-y-2">
        {loading ? <p className="text-sm text-muted-foreground">Cargando...</p> : datos.filter((dato) => dato.activo).map((dato) => (
          <div key={dato.id} className="flex items-center justify-between rounded-lg border border-border p-3">
            <div>
              <p className="font-medium">{dato.tipo} · {dato.moneda}</p>
              <p className="text-sm text-muted-foreground">
                {dato.tipo === "QR" ? dato.qrDescripcion || dato.qrUrl : `${dato.banco ?? ""} ${dato.numeroCuenta ?? ""}`}
              </p>
            </div>
            <Button size="sm" variant="destructive" onClick={() => void eliminar(dato.id)}>Eliminar</Button>
          </div>
        ))}
      </div>
    </Card>
  );
}
