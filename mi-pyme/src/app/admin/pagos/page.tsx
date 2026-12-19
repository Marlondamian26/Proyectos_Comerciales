"use client";

import { useState, useEffect } from "react";
import { PageBackButton } from "@/components/ui/PageBackButton";
import { EstadoPagoBadge } from "@/components/pagos/EstadoPagoBadge";
import { ResumenPagos } from "@/components/pagos/ResumenPagos";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LoadingTable } from "@/components/ui/Loading";
import { Table, type Column } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { CreditCard, RefreshCw, XCircle, Loader2 } from "lucide-react";
import type { PagoConRelacionesDTO, ResumenPagosDTO } from "@/shared/pagos.types";
import { DatosPagoManager } from "@/components/pagos/DatosPagoManager";
import { formatoMonto } from "@/shared/utils/formato-monto";

const METODO_LABELS: Record<string, string> = {
  EFECTIVO_CONTRA_ENTREGA: "Efectivo contra entrega",
  TRANSFERENCIA_BANCARIA: "Transferencia bancaria",
  PAGO_MOVIL: "Pago móvil",
};

const columns: Column<PagoConRelacionesDTO>[] = [
  {
    key: "pedido",
    header: "Pedido",
    accessor: (p) => (
      <span className="font-mono text-xs">
        #{p.pedido.id.slice(-8)} — {p.pedido.negocio.nombre}
      </span>
    ),
  },
  {
    key: "cliente",
    header: "Cliente",
    accessor: (p) => p.pedido.usuario.nombre ?? p.pedido.usuario.email,
  },
  {
    key: "metodo",
    header: "Método",
    accessor: (p) => METODO_LABELS[p.metodo] ?? p.metodo,
  },
  {
    key: "idTransferencia",
    header: "ID Transferencia",
    accessor: (p) => p.idTransferencia ?? "—",
  },
  {
    key: "entidadPago",
    header: "Entidad",
    accessor: (p) => p.entidadPago ?? "—",
  },
  {
    key: "monto",
    header: "Monto",
    accessor: (p) => `${formatoMonto(p.monto)} ${p.moneda}`,
  },
  {
    key: "estado",
    header: "Estado",
    accessor: (p) => <EstadoPagoBadge estado={p.estado} />,
  },
  {
    key: "fecha",
    header: "Fecha",
    accessor: (p) => new Date(p.createdAt).toLocaleDateString("es-ES"),
  },
  {
    key: "acciones",
    header: "",
    align: "right",
    accessor: (p) => (
      <AdminAccionesColumn pago={p} onAction={() => {}} />
    ),
  },
];

function AdminAccionesColumn({
  pago,
  onAction,
}: {
  pago: PagoConRelacionesDTO;
  onAction: (id: string) => void;
}) {
  const [accionLoading, setAccionLoading] = useState<string | null>(null);
  const { addToast } = useToast();

  const handleAccion = async (accion: string, payload?: Record<string, unknown>) => {
    setAccionLoading(pago.id);
    try {
      const res = await fetch(`/api/pagos/${pago.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accion, ...payload }),
      });
      if (!res.ok) {
        const err = await res.json();
        addToast({ message: err.error ?? "Error", variant: "error", title: "Error" });
      } else {
        addToast({ message: "Pago actualizado", variant: "success", title: "Éxito" });
        onAction(pago.id);
      }
    } catch (err: unknown) {
      addToast({ message: err instanceof Error ? err.message : "Error", variant: "error", title: "Error" });
    } finally {
      setAccionLoading(null);
    }
  };

  const acciones = [];
  if (pago.estado === "PENDIENTE" || pago.estado === "EN_PROCESO") {
    acciones.push(
      <Button
        key="confirmar"
        size="sm"
        onClick={() => handleAccion("confirmar")}
        loading={accionLoading === pago.id}
      >
        <Loader2 className="h-3 w-3 mr-1" /> Confirmar
      </Button>
    );
    acciones.push(
      <Button
        key="rechazar"
        size="sm"
        variant="destructive"
        onClick={() => {
          const motivo = prompt("Motivo del rechazo:");
          if (motivo && motivo.trim().length >= 3) handleAccion("rechazar", { motivo });
        }}
        loading={accionLoading === pago.id}
      >
        <XCircle className="h-3 w-3 mr-1" /> Rechazar
      </Button>
    );
  }
  if (pago.estado === "COMPLETADO") {
    acciones.push(
       <Button
         key="reembolsar"
         size="sm"
         variant="destructive"
         onClick={() => {
           const motivo = prompt("Motivo del reembolso:");
           if (motivo && motivo.trim().length >= 3) {
             const idReembolso = prompt("ID de transferencia de reembolso (opcional):");
             handleAccion("reembolsar", {
               motivo,
               datosReembolso: idReembolso
                 ? { idTransferenciaReembolso: idReembolso.trim(), fechaReembolso: new Date() }
                 : undefined,
             });
           }
         }}
         loading={accionLoading === pago.id}
       >
        <RefreshCw className="h-3 w-3 mr-1" /> Reembolsar
      </Button>
    );
  }
  return <div className="flex gap-1 justify-end">{acciones}</div>;
}

export default function AdminPagosPage() {
  const [pagos, setPagos] = useState<PagoConRelacionesDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [accionLoading, setAccionLoading] = useState<string | null>(null);
  const [resumen, setResumen] = useState<ResumenPagosDTO | null>(null);
  const { addToast } = useToast();
  const [negocios, setNegocios] = useState<Array<{ id: string; nombre: string }>>([]);
  const [proveedores, setProveedores] = useState<Array<{ id: string; nombre: string }>>([]);
  const [negocioId, setNegocioId] = useState("");
  const [proveedorId, setProveedorId] = useState("");

  async function loadPagos() {
    try {
      const res = await fetch("/api/admin/pagos");
      if (!res.ok) throw new Error("No se pudieron cargar los pagos");
      const result = await res.json();
      setPagos(result.data ?? []);
      setResumen(result.resumen ?? null);
    } catch {
      setError("No se pudieron cargar los pagos");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      try {
        const res = await fetch("/api/admin/pagos", { signal: controller.signal });
        if (!res.ok) throw new Error("No se pudieron cargar los pagos");
        const result = await res.json();
        setPagos(result.data ?? []);
        setResumen(result.resumen ?? null);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "No se pudieron cargar los pagos");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    void fetch("/api/negocios", { signal: controller.signal })
      .then(async (res) => (res.ok ? res.json() : []))
      .then((result) => {
        const items = Array.isArray(result) ? result : result.data ?? [];
        setNegocios(items);
        if (items[0]?.id) setNegocioId(items[0].id);
      });
    void fetch("/api/logistica/proveedores", { signal: controller.signal })
      .then(async (res) => (res.ok ? res.json() : []))
      .then((result) => {
        const items = Array.isArray(result) ? result : result.data ?? [];
        setProveedores(items);
        if (items[0]?.id) setProveedorId(items[0].id);
      });
    return () => controller.abort();
  }, []);

  const handleAccion = async (pagoId: string, accion: string, payload?: Record<string, unknown>) => {
    setAccionLoading(pagoId);
    try {
      const res = await fetch(`/api/pagos/${pagoId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accion, ...payload }),
      });
      if (!res.ok) {
        const err = await res.json();
        addToast({ message: err.error ?? "Error", variant: "error", title: "Error" });
      } else {
        addToast({ message: "Pago actualizado", variant: "success", title: "Éxito" });
        loadPagos();
      }
    } catch (err: unknown) {
      addToast({ message: err instanceof Error ? err.message : "Error", variant: "error", title: "Error" });
    } finally {
      setAccionLoading(null);
    }
  };

  if (loading) {
    return (
      <main className="max-w-6xl mx-auto py-12 px-6">
        <PageBackButton />
        <h1 className="text-3xl font-bold mb-6">Pagos (Admin)</h1>

        <div className="mb-6 grid gap-4 lg:grid-cols-2">
          <Card className="p-4">
            <label className="text-sm font-medium" htmlFor="negocio-pago-admin">Negocio</label>
            <select
              id="negocio-pago-admin"
              className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2"
              value={negocioId}
              onChange={(event) => setNegocioId(event.target.value)}
            >
              {negocios.map((negocio) => (
                <option key={negocio.id} value={negocio.id}>{negocio.nombre}</option>
              ))}
            </select>
          </Card>
          <Card className="p-4">
            <label className="text-sm font-medium" htmlFor="proveedor-pago-admin">Proveedor logistico</label>
            <select
              id="proveedor-pago-admin"
              className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2"
              value={proveedorId}
              onChange={(event) => setProveedorId(event.target.value)}
            >
              {proveedores.map((proveedor) => (
                <option key={proveedor.id} value={proveedor.id}>{proveedor.nombre}</option>
              ))}
            </select>
          </Card>
        </div>
        {negocioId && (
          <div className="mb-6">
            <DatosPagoManager endpoint={`/api/negocios/${negocioId}/datos-pago`} titulo="Datos de pago del negocio seleccionado" />
          </div>
        )}
        {proveedorId && (
          <div className="mb-6">
            <DatosPagoManager endpoint={`/api/proveedores-logisticos/${proveedorId}/datos-pago`} titulo="Datos de pago del proveedor seleccionado" />
          </div>
        )}
        <LoadingTable />
      </main>
    );
  }

  if (error) {
    return (
      <main className="max-w-6xl mx-auto py-12 px-6">
        <PageBackButton />
        <h1 className="text-3xl font-bold mb-6">Pagos (Admin)</h1>
        <p className="text-destructive">{error}</p>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto py-12 px-6">
      <PageBackButton />
      <h1 className="text-3xl font-bold mb-6">Pagos (Admin)</h1>

      {resumen && <ResumenPagos resumen={resumen} />}

      {pagos.length === 0 ? (
        <EmptyState
          title="No hay pagos registrados"
          message="Los pagos aparecerán aquí cuando los clientes realicen pedidos."
          icon={<CreditCard className="h-12 w-12" />}
        />
      ) : (
        <Card className="overflow-x-auto">
          <Table columns={columns} data={pagos} />
        </Card>
      )}
    </main>
  );
}
