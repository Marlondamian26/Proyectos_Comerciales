"use client";
import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Loading } from "@/components/ui/Loading";
import { EmptyState } from "@/components/ui/EmptyState";

interface Snapshot {
  fecha: string;
  storageMB: number;
  bandwidthMB: number;
  creditsUsed: number;
  resourcesCount: number;
  transformations: number;
}

type Metric = "storageMB" | "bandwidthMB" | "creditsUsed" | "resourcesCount";

const METRICS: Record<Metric, { label: string; unit: string; color: string }> = {
  storageMB: { label: "Almacenamiento", unit: "MB", color: "#0B6E4F" },
  bandwidthMB: { label: "Ancho de banda", unit: "MB", color: "#0B5FA3" },
  creditsUsed: { label: "Créditos usados", unit: "", color: "#F59E0B" },
  resourcesCount: { label: "Recursos", unit: "", color: "#8B5CF6" },
};

export function CloudinaryUsageChart() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [metric, setMetric] = useState<Metric>("storageMB");
  const [days, setDays] = useState(30);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/cloudinary/usage-history?days=${days}`, {
          cache: "no-store",
        });
        const data = await res.json();
        setSnapshots(data.snapshots || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [days]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loading />
      </div>
    );
  }

  if (snapshots.length === 0) {
    return (
      <EmptyState
        title="Sin datos históricos"
        message="Los snapshots se guardan diariamente. Vuelve en unos días para ver la evolución."
      />
    );
  }

  const config = METRICS[metric];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1 bg-surface-raised rounded-lg p-1">
          {(Object.keys(METRICS) as Metric[]).map((m) => (
            <button
              key={m}
              onClick={() => setMetric(m)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                metric === m
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {METRICS[m].label}
            </button>
          ))}
        </div>

        <select
          value={days}
          onChange={(e) => setDays(parseInt(e.target.value, 10))}
          className="h-9 px-3 rounded-lg border border-border bg-background text-sm"
          aria-label="Rango de días"
        >
          <option value={7}>Últimos 7 días</option>
          <option value={30}>Últimos 30 días</option>
          <option value={90}>Últimos 90 días</option>
        </select>
      </div>

      <div className="rounded-xl border border-border bg-surface-base p-4">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={snapshots} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis
              dataKey="fecha"
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              tickFormatter={(v) => v.slice(5)}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              label={{
                value: config.unit,
                angle: -90,
                position: "insideLeft",
                style: { fontSize: 11, fill: "hsl(var(--muted-foreground))" },
              }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--background))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
                fontSize: "12px",
              }}
              formatter={(value) => [
                `${Number(value ?? 0).toFixed(2)} ${config.unit}`,
                config.label,
              ]}
            />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Line
              type="monotone"
              dataKey={metric}
              stroke={config.color}
              strokeWidth={2}
              dot={{ r: 2 }}
              activeDot={{ r: 4 }}
              name={config.label}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
