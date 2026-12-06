"use client";
import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import {
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertTriangle,
  HardDrive,
  Wifi,
  Zap,
  Folder,
  ExternalLink,
} from "lucide-react";

interface CloudinaryStatus {
  status: "ok" | "error";
  connection: boolean;
  env: {
    cloudName: string | null;
    apiKeySet: boolean;
    apiSecretSet: boolean;
    uploadPreset: string | null;
  };
  preset: {
    name: string;
    unsigned: boolean;
    folder: string | null;
    allowedFormats: string[] | null;
    maxFileSize: number | null;
  } | null;
  usage: {
    storage: { used: number; limit: number; percent: number };
    bandwidth: { used: number; limit: number; percent: number };
    credits: { used: number; limit: number; percent: number; nextReset: string | null };
    resources: number;
    transformations: number;
  };
  subfolders: string[];
  folderCounts: Record<string, number>;
  recentImages: Array<{
    publicId: string;
    url: string;
    format: string;
    bytes: number;
    createdAt: string;
    width: number;
    height: number;
  }>;
  environment: string;
  timestamp: string;
  message?: string;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}

export function CloudinaryDashboard() {
  const [data, setData] = useState<CloudinaryStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/cloudinary/status", {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.message || "Error al obtener el estado");
        setData(null);
        return;
      }
      setData(json);
      setLastRefresh(new Date());
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await fetchStatus();
    };
    load();

    const interval = setInterval(fetchStatus, 60000);
    return () => clearInterval(interval);
  }, [fetchStatus]);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-sm text-muted-foreground">Cargando estado...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/50 bg-destructive/5 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <XCircle className="h-6 w-6 text-destructive" />
          <div>
            <p className="font-semibold text-destructive">Error al verificar Cloudinary</p>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
        </div>
        <Button onClick={fetchStatus} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Reintentar
        </Button>
      </div>
    );
  }

  if (!data) return null;

  const allEnvSet = data.env.apiKeySet && data.env.apiSecretSet && !!data.env.cloudName;
  const usageCritical = data.usage.credits.percent > 80 || data.usage.storage.percent > 80;

  return (
    <div className="space-y-6">
      {/* Estado global */}
      <div
        className={`rounded-xl border p-6 ${
          data.status === "ok"
            ? "border-green-500/30 bg-green-500/5 dark:bg-green-500/10"
            : "border-destructive/30 bg-destructive/5 dark:bg-destructive/10"
        }`}
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            {data.status === "ok" ? (
              <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
            ) : (
              <XCircle className="h-8 w-8 text-destructive" />
            )}
            <div>
              <p className="font-semibold text-lg text-foreground">
                {data.status === "ok" ? "Cloudinary operativo" : "Cloudinary con problemas"}
              </p>
              <p className="text-sm text-muted-foreground">
                Entorno: {data.environment} ·{" "}
                {new Date(data.timestamp).toLocaleString("es-CU")}
              </p>
            </div>
          </div>
          <Button onClick={fetchStatus} disabled={loading} variant="outline" size="sm">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Actualizar
          </Button>
        </div>
        {lastRefresh && (
          <p className="text-xs text-muted-foreground mt-3">
            Última actualización: {lastRefresh.toLocaleTimeString("es-CU")}
          </p>
        )}
      </div>

      {/* Configuración */}
      <section>
        <h2 className="text-lg font-semibold mb-4 text-foreground">Configuración</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatusCard
            icon={<Wifi className="h-5 w-5" />}
            label="Cloud Name"
            value={data.env.cloudName || "No configurado"}
            ok={!!data.env.cloudName}
          />
          <StatusCard
            icon={<Zap className="h-5 w-5" />}
            label="API Key"
            value={data.env.apiKeySet ? "Configurada" : "No configurada"}
            ok={data.env.apiKeySet}
          />
          <StatusCard
            icon={<Zap className="h-5 w-5" />}
            label="API Secret"
            value={data.env.apiSecretSet ? "Configurado" : "No configurado"}
            ok={data.env.apiSecretSet}
          />
          <StatusCard
            icon={<Folder className="h-5 w-5" />}
            label="Upload Preset"
            value={data.env.uploadPreset || "No configurado"}
            ok={!!data.env.uploadPreset}
          />
        </div>
        {!allEnvSet && (
          <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 dark:bg-destructive/10 p-4 text-sm">
            <p className="font-medium text-destructive flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Faltan variables de entorno
            </p>
            <p className="text-muted-foreground mt-1">
              Configura las 4 variables de Cloudinary en Vercel → Settings → Environment
              Variables y haz redeploy sin caché.
            </p>
          </div>
        )}
      </section>

      {/* Preset */}
      {data.preset && (
        <section>
          <h2 className="text-lg font-semibold mb-4 text-foreground">Upload Preset</h2>
          <div className="rounded-xl border border-border bg-surface-base p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Nombre
              </p>
              <p className="font-medium text-foreground">{data.preset.name}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Modo
              </p>
              <p className="font-medium text-foreground">
                {data.preset.unsigned ? "Unsigned" : "Signed"}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Carpeta
              </p>
              <p className="font-medium text-foreground">
                {data.preset.folder || "—"}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Formatos
              </p>
              <p className="font-medium text-foreground">
                {data.preset.allowedFormats?.join(", ") || "Todos"}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Uso */}
      <section>
        <h2 className="text-lg font-semibold mb-4 text-foreground">
          Uso de la cuenta (plan Free)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <UsageCard
            icon={<HardDrive className="h-5 w-5" />}
            label="Almacenamiento"
            used={formatBytes(data.usage.storage.used)}
            limit={formatBytes(data.usage.storage.limit)}
            percent={data.usage.storage.percent}
          />
          <UsageCard
            icon={<Wifi className="h-5 w-5" />}
            label="Ancho de banda"
            used={formatBytes(data.usage.bandwidth.used)}
            limit={formatBytes(data.usage.bandwidth.limit)}
            percent={data.usage.bandwidth.percent}
          />
          <UsageCard
            icon={<Zap className="h-5 w-5" />}
            label="Créditos"
            used={data.usage.credits.used.toFixed(2)}
            limit={String(data.usage.credits.limit)}
            percent={data.usage.credits.percent}
          />
        </div>
        {usageCritical && (
          <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/5 dark:bg-amber-500/10 p-4 text-sm">
            <p className="font-medium text-amber-700 dark:text-amber-400 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Uso cercano al límite del plan Free
            </p>
            <p className="text-muted-foreground mt-1">
              Considera limpiar imágenes antiguas o migrar a un plan pago para evitar
              interrupciones en las subidas.
            </p>
          </div>
        )}
      </section>

      {/* Subcarpetas */}
      <section>
        <h2 className="text-lg font-semibold mb-4 text-foreground">
          Carpetas en <code className="text-sm bg-surface-raised px-1.5 py-0.5 rounded dark:bg-surface-sunken">mi-pyme/</code>
        </h2>
        {data.subfolders.length === 0 ? (
          <p className="text-sm text-muted-foreground rounded-xl border border-border bg-surface-base p-4">
            Aún no hay subcarpetas. Se crearán automáticamente al subir la primera imagen de cada tipo.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {data.subfolders.map((folder) => (
              <div
                key={folder}
                className="rounded-lg border border-border bg-surface-base p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Folder className="h-4 w-4 text-primary flex-shrink-0" />
                  <span className="text-sm font-medium text-foreground truncate">{folder}</span>
                </div>
                <span className="text-xs text-muted-foreground bg-surface-sunken px-2 py-1 rounded-full flex-shrink-0">
                  {data.folderCounts[folder] ?? 0}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Últimas imágenes */}
      <section>
        <h2 className="text-lg font-semibold mb-4 text-foreground">Últimas imágenes subidas</h2>
        {data.recentImages.length === 0 ? (
          <p className="text-sm text-muted-foreground rounded-xl border border-border bg-surface-base p-4">
            No hay imágenes aún en <code className="bg-surface-raised px-1.5 py-0.5 rounded dark:bg-surface-sunken">mi-pyme/</code>.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {data.recentImages.map((img) => (
              <a
                key={img.publicId}
                href={img.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-lg border border-border bg-surface-base overflow-hidden hover:shadow-md transition-shadow"
                title={img.publicId}
              >
                <div className="relative aspect-square">
                  <Image
                    src={img.url}
                    alt={img.publicId}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                    <ExternalLink className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
                <div className="p-2">
                  <p className="text-xs font-medium text-foreground truncate" title={img.publicId}>
                    {img.publicId.split("/").pop()}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {img.format.toUpperCase()} · {formatBytes(img.bytes)}
                  </p>
                </div>
              </a>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatusCard({
  icon,
  label,
  value,
  ok,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  ok: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface-base p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className={ok ? "text-green-600 dark:text-green-400" : "text-destructive"}>{icon}</span>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          {label}
        </p>
      </div>
      <p className={`text-sm font-medium truncate ${ok ? "text-foreground" : "text-destructive"}`}>
        {value}
      </p>
    </div>
  );
}

function UsageCard({
  icon,
  label,
  used,
  limit,
  percent,
}: {
  icon: React.ReactNode;
  label: string;
  used: string;
  limit: string;
  percent: number;
}) {
  const getColor = () => {
    if (percent >= 80) return "bg-destructive";
    if (percent >= 60) return "bg-amber-500";
    return "bg-green-600";
  };

  return (
    <div className="rounded-xl border border-border bg-surface-base p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-primary">{icon}</span>
        <p className="text-sm font-medium text-foreground">{label}</p>
      </div>
      <p className="text-2xl font-bold text-foreground">{used}</p>
      <p className="text-xs text-muted-foreground mb-2">de {limit}</p>
      <div className="w-full h-2 bg-surface-sunken rounded-full overflow-hidden">
        <div
          className={`h-full ${getColor()} transition-all duration-300`}
          style={{ width: `${Math.min(percent, 100)}%` }}
          role="progressbar"
          aria-valuenow={Math.round(percent)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${label}: ${percent.toFixed(1)}% usado`}
        />
      </div>
      <p className="text-xs text-muted-foreground mt-1 text-right">
        {percent.toFixed(1)}%
      </p>
    </div>
  );
}
