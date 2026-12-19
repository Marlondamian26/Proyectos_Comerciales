"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SectionActionsMenu } from "@/components/ui/SectionActionsMenu";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

interface Area {
  id: string;
  nombre: string;
  slug: string;
  activo: boolean;
}

type Mode = "add" | "edit" | "delete" | null;

export function AreaActionsMenu({ areas }: { areas: Area[] }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(null);
  const [selected, setSelected] = useState<Area | null>(null);
  const [nombre, setNombre] = useState("");
  const [slug, setSlug] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const close = () => {
    setMode(null);
    setSelected(null);
    setNombre("");
    setSlug("");
    setError("");
  };

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        mode === "edit" && selected ? `/api/areas/${selected.id}` : "/api/areas",
        {
          method: mode === "edit" ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nombre, slug }),
        }
      );
      if (!response.ok) throw new Error(await response.text());
      close();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el área");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (area: Area) => {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/areas/${area.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error(await response.text());
      close();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo eliminar el área");
    } finally {
      setBusy(false);
    }
  };

  const openEdit = (area: Area) => {
    setSelected(area);
    setNombre(area.nombre);
    setSlug(area.slug);
  };

  return (
    <>
      <SectionActionsMenu
        label="Áreas"
        items={[
          { label: "Añadir área", onClick: () => setMode("add") },
          { label: "Editar área", onClick: () => setMode("edit") },
          { label: "Eliminar área", onClick: () => setMode("delete"), danger: true },
        ]}
      />
      <Modal
        isOpen={mode !== null}
        onClose={close}
        title={
          mode === "add" ? "Añadir área" :
          mode === "edit" ? "Editar área" : "Eliminar área"
        }
      >
        {mode === "add" || (mode === "edit" && selected) ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void save();
            }}
            className="space-y-4"
          >
            <label className="block text-sm font-medium">
              Nombre
              <input
                value={nombre}
                onChange={(event) => setNombre(event.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
                required
              />
            </label>
            <label className="block text-sm font-medium">
              Slug
              <input
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
                required
              />
            </label>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={close}>Cancelar</Button>
              <Button type="submit" disabled={busy || !nombre.trim() || !slug.trim()}>
                Guardar
              </Button>
            </div>
          </form>
        ) : mode === "edit" ? (
          <div className="space-y-2">
            {areas.map((area) => (
              <button
                key={area.id}
                type="button"
                onClick={() => openEdit(area)}
                className="w-full rounded-md border border-border px-3 py-2 text-left hover:bg-muted"
              >
                {area.nombre}
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {areas.map((area) => (
              <button
                key={area.id}
                type="button"
                disabled={busy}
                onClick={() => void remove(area)}
                className="w-full rounded-md border border-border px-3 py-2 text-left text-destructive hover:bg-destructive/10"
              >
                {area.nombre}
              </button>
            ))}
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
        )}
      </Modal>
    </>
  );
}
