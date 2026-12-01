"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface ImageUploaderProps {
  onChange: (url: string, publicId?: string) => void;
  folder?: string;
  accept?: string;
  maxSizeMB?: number;
}

export function ImageUploader({
  onChange,
  folder = "mi-pyme/hero",
  accept = "image/*",
  maxSizeMB = 5,
}: ImageUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setUploading(true);

    try {
      if (!file) throw new Error("Selecciona una imagen");
      const formData = new FormData();
      formData.set("file", file);
      formData.set("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Error al subir la imagen");
      }

      const data = await res.json();
      onChange(data.result?.url ?? data.url, data.result?.publicId ?? data.publicId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <Input
          type="file"
          accept={accept}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          className="flex-1"
          disabled={uploading}
        />
        <Button type="submit" disabled={uploading || !file} loading={uploading}>
          {uploading ? "Subiendo..." : "Agregar"}
        </Button>
      </form>

      {error && (
        <div className="text-sm text-destructive">{error}</div>
      )}

      <p className="text-xs text-muted-foreground">
        Soporta: {accept}. Tamaño máximo: {maxSizeMB}MB. Carpeta: {folder}.
      </p>
    </div>
  );
}
