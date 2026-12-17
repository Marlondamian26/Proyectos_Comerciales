"use client";

import { useEffect, useState } from "react";
import { Input, Textarea, Select } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import MultiSelect from "@/components/ui/MultiSelect";
import { actualizarNegocioAction, actualizarSubareasNegocioAction, listarSubareasAction } from "@/lib/actions";
import type { NegocioConHorarios } from "@/shared/negocio.types";
import { MUNICIPIOS_LA_HABANA, MUNICIPIOS_PINAR_DEL_RIO, PROVINCIAS_CUBA } from "@/core/ubicaciones";

interface Props {
  negocio: NegocioConHorarios;
  areas: Array<{ id: string; nombre: string; slug: string }>;
}

interface SubareaOption {
  value: string;
  label: string;
}

export default function MiNegocioForm({ negocio, areas }: Props) {
  const [nombre, setNombre] = useState(negocio.nombre);
  const [descripcion, setDescripcion] = useState(negocio.descripcion ?? "");
  const [telefono, setTelefono] = useState(negocio.telefono ?? "");
  const [emailContacto, setEmailContacto] = useState(negocio.emailContacto ?? "");
  const [direccion, setDireccion] = useState(negocio.direccion ?? "");
  const [provincia, setProvincia] = useState(negocio.provincia ?? "");
  const [municipio, setMunicipio] = useState(negocio.municipio ?? "");
  const initialAreaIds = (negocio as NegocioConHorarios & {
    areas?: Array<{ areaId: string }>;
  }).areas?.map((item) => item.areaId) ?? (negocio.areaId ? [negocio.areaId] : []);
  const [areaIds, setAreaIds] = useState<string[]>(initialAreaIds);
  const [permiteReservas, setPermiteReservas] = useState(negocio.permiteReservas);
  const [permiteEnvio, setPermiteEnvio] = useState(negocio.permiteEnvio);
  const [subareas, setSubareas] = useState<SubareaOption[]>([]);
  const [selectedSubareas, setSelectedSubareas] = useState<string[]>(
    ((negocio as NegocioConHorarios & {
      subareas?: Array<{ subareaId: string }>;
    }).subareas ?? []).map((item) => item.subareaId)
  );
  const [loading, setLoading] = useState(false);
  const { success, error: errorToast } = useToast();

  useEffect(() => {
    if (areaIds.length === 0) {
      return;
    }
    void Promise.all(areaIds.map((areaId) => listarSubareasAction(areaId))).then((groups) => {
      const unique = new Map(
        groups.flat().map((subarea) => [subarea.id, { value: subarea.id, label: subarea.nombre }])
      );
      setSubareas(Array.from(unique.values()));
    });
  }, [areaIds]);

  const handleAreaChange = async (newAreaIds: string[]) => {
    setAreaIds(newAreaIds);
    const groups = await Promise.all(
      newAreaIds.map((areaId) => listarSubareasAction(areaId))
    );
    const options = Array.from(
      new Map(
        groups.flat().map((subarea) => [
          subarea.id,
          { value: subarea.id, label: subarea.nombre },
        ])
      ).values()
    );
    const validSubareaIds = new Set(options.map((option) => option.value));
    setSubareas(options);
    setSelectedSubareas((current) =>
      current.filter((subareaId) => validSubareaIds.has(subareaId))
    );
  };

  const toggleSubarea = (subareaId: string) => {
    setSelectedSubareas((prev) =>
      prev.includes(subareaId)
        ? prev.filter((s) => s !== subareaId)
        : [...prev, subareaId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await actualizarNegocioAction(negocio.id, {
        nombre,
        descripcion: descripcion || null,
        areaIds,
        areaId: areaIds[0] ?? null,
        provincia: provincia || null,
        municipio: municipio || null,
        telefono: telefono || null,
        emailContacto: emailContacto || null,
        direccion: direccion || null,
        permiteReservas,
        permiteEnvio,
      });
      await actualizarSubareasNegocioAction(negocio.id, selectedSubareas);
      success("Negocio actualizado correctamente");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al actualizar";
      errorToast(msg);
    } finally {
      setLoading(false);
    }
  };

  const areaOptions = areas.map((a) => ({ value: a.id, label: a.nombre }));

  return (
    <main className="min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Datos del negocio
        </h1>
        <p className="text-muted-foreground mt-1">
          Gestiona la información general de tu negocio
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <Input
              label="Nombre del negocio"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              placeholder="Ej: Café del Barrio"
            />
            <Textarea
              label="Descripción"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Breve descripción de tu negocio"
              rows={4}
            />
            <MultiSelect
              label="Áreas"
              value={areaIds}
              onChange={handleAreaChange}
              options={areaOptions}
              placeholder="Selecciona al menos un área"
              required
            />
          </div>

          <div className="space-y-4">
            <Input
              label="Teléfono"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="Ej: +53 5 123-4567"
            />
            <Input
              label="Email de contacto"
              type="email"
              value={emailContacto}
              onChange={(e) => setEmailContacto(e.target.value)}
              placeholder="Ej: contacto@negocio.com"
            />
            <Select
              label="Provincia"
              value={provincia}
              onChange={(e) => { setProvincia(e.target.value); setMunicipio(""); }}
              placeholder="Selecciona una provincia"
              options={PROVINCIAS_CUBA.map((nombre) => ({ value: nombre, label: nombre }))}
            />
            {provincia === "Pinar del Río" ? (
              <Select
                label="Municipio"
                value={municipio}
                onChange={(e) => setMunicipio(e.target.value)}
                placeholder="Selecciona un municipio"
                options={MUNICIPIOS_PINAR_DEL_RIO.map((nombre) => ({ value: nombre, label: nombre }))}
              />
            ) : provincia === "La Habana" ? (
              <Select
                label="Municipio"
                value={municipio}
                onChange={(e) => setMunicipio(e.target.value)}
                placeholder="Selecciona un municipio"
                options={MUNICIPIOS_LA_HABANA.map((nombre) => ({ value: nombre, label: nombre }))}
              />
            ) : (
              <Input
                label="Municipio"
                value={municipio}
                onChange={(e) => setMunicipio(e.target.value)}
                placeholder="Ej: Municipio"
              />
            )}
            <Input
              label="Dirección"
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
              placeholder="Ej: Calle 123, 456"
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Checkbox
                id="permiteReservas"
                checked={permiteReservas}
                onChange={(e) => setPermiteReservas(e.target.checked)}
              />
              <label htmlFor="permiteReservas" className="text-sm font-medium">
                Permite reservas de servicios
              </label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="permiteEnvio"
                checked={permiteEnvio}
                onChange={(e) => setPermiteEnvio(e.target.checked)}
              />
              <label htmlFor="permiteEnvio" className="text-sm font-medium">
                Permite envíos a domicilio
              </label>
            </div>
          </div>

          {subareas.length > 0 && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Subáreas del negocio</label>
              <div className="flex flex-wrap gap-2">
                {subareas.map((sub) => (
                  <label
                    key={sub.value}
                    className="flex items-center gap-2 text-sm"
                  >
                    <Checkbox
                      checked={selectedSubareas.includes(sub.value)}
                      onChange={() => toggleSubarea(sub.value)}
                    />
                    {sub.label}
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <Button type="submit" loading={loading} disabled={loading}>
            Guardar cambios
          </Button>
        </div>
      </form>
    </main>
  );
}
