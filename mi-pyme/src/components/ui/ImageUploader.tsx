"use client";

import Image from "next/image";
import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CldUploadWidget } from "next-cloudinary";

interface ImageUploaderProps {
  id?: string;
  label?: string;
  value?: string | null;
  onChange: (url: string, publicId?: string) => void;
  folder?: string;
  accept?: string;
  allowedFormats?: string[];
  maxSizeMB?: number;
  disabled?: boolean;
  aspectRatio?: "square" | "video" | "wide";
  purpose?: "avatar" | "product" | "service" | "combo" | "comprobante" | "hero" | "background";
}

export function ImageUploader({
  value,
  onChange,
  label,
  folder = "mi-pyme",
  accept = "image/*",
  allowedFormats = ["png", "jpeg", "jpg", "webp"],
  maxSizeMB = 5,
  disabled = false,
  aspectRatio = "square",
  purpose,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileInputRef, setFileInputRef] = useState<HTMLInputElement | null>(null);

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  const isConfigured = !!(cloudName && uploadPreset);

  if (!isConfigured) {
    return (
      <div className="rounded-lg border-2 border-dashed border-destructive/50 bg-destructive/5 p-6 text-center space-y-3">
        <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
          <AlertCircle className="h-6 w-6 text-destructive" />
        </div>
        <div>
          <p className="font-medium text-destructive">Cloudinary no está configurado</p>
          <p className="text-sm text-muted-foreground mt-1">
            La subida de imágenes no está disponible temporalmente.
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            El administrador debe configurar las variables de entorno:
          </p>
          <div className="mt-1 text-left bg-surface-sunken p-2 rounded text-xs">
            <code className="block">NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME</code>
            <br />
            <code className="block">CLOUDINARY_API_KEY</code>
            <br />
            <code className="block">CLOUDINARY_API_SECRET</code>
            <br />
            <code className="block">NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET</code>
          </div>
        </div>
      </div>
    );
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo
    const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp", "application/pdf"];
    if (!validTypes.includes(file.type)) {
      setError("Formato de archivo no permitido. Usa PNG, JPG, WEBP o PDF.");
      return;
    }

    // Validar tamaño
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`La imagen excede ${maxSizeMB} MB.`);
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (purpose) {
        formData.append("purpose", purpose);
      }

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error ?? "No se pudo subir la imagen");
      }

      const url = payload.result?.url ?? payload.url ?? "";
      const publicId = payload.result?.publicId ?? payload.public_id ?? undefined;

      if (!url) {
        throw new Error("Cloudinary no devolvió una URL válida");
      }

      setError(null);
      onChange(url, publicId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al subir la imagen");
    } finally {
      setUploading(false);
      if (fileInputRef) {
        fileInputRef.value = "";
      }
    }
  };

  const handleRemove = () => {
    onChange("", undefined);
  };

  const aspectClass = {
    square: "aspect-square",
    video: "aspect-video",
    wide: "aspect-[3/1]",
  }[aspectRatio];

  const buttonClass = `flex flex-col items-center justify-center w-full ${aspectClass} rounded-lg border-2 border-dashed border-border hover:border-primary/50 hover:bg-surface-raised transition-colors gap-2 p-4`;

  return (
    <div className="space-y-4">
      {label && (
        <p className="text-xs text-muted-foreground text-center">
          {label}
        </p>
      )}
      {value ? (
        <div className={`relative group ${aspectClass} rounded-lg overflow-hidden border border-border`}>
          <Image src={value} alt="Foto de perfil" fill className="object-cover" />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Eliminar foto"
          >
            ✕
          </button>
        </div>
      ) : (
        <CldUploadWidget
          uploadPreset={uploadPreset}
          signatureEndpoint="/api/upload/sign"
          options={{
            folder,
            sources: ["local", "camera", "url"],
            multiple: false,
            maxFileSize: maxSizeMB * 1024 * 1024,
            clientAllowedFormats: allowedFormats,
          }}
          onOpen={() => setError(null)}
          onError={(uploadError) => {
            const message =
              typeof uploadError === "object" &&
              uploadError !== null &&
              "statusText" in uploadError
                ? String(uploadError.statusText)
                : "No se pudo subir la imagen";
            setError(message);
          }}
          onSuccess={(result) => {
            const info =
              typeof result.info === "object" && result.info
                ? result.info
                : null;
            const url =
              info && "secure_url" in info
                ? String(info.secure_url)
                : "";
            const publicId =
              info && "public_id" in info
                ? String(info.public_id)
                : undefined;
            if (!url) {
              setError("Cloudinary no devolvió una URL válida");
              return;
            }
            onChange(url, publicId);
          }}
        >
          {({ open }) => (
            <div>
              <input
                type="file"
                ref={setFileInputRef}
                accept={accept}
                onChange={handleFileSelect}
                disabled={uploading || disabled}
                className="sr-only"
                aria-label="Seleccionar archivo"
              />
              <Button
                type="button"
                onClick={() => open()}
                disabled={uploading || disabled}
                loading={uploading}
                className={buttonClass}
              >
                {uploading ? "Subiendo..." : "Subir imagen"}
              </Button>
            </div>
          )}
        </CldUploadWidget>
      )}

      {error && (
        <div className="text-sm text-destructive" role="alert">
          {error}
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Soporta: {accept}. Tamaño máximo: {maxSizeMB}MB. Carpeta: {folder}.
      </p>
    </div>
  );
}
