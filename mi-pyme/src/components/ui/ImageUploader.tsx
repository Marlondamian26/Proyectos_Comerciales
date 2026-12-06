"use client";

import { CldUploadWidget, type CloudinaryUploadWidgetResults } from "next-cloudinary";
import Image from "next/image";
import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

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
}

export function ImageUploader({
  value,
  onChange,
  folder = "mi-pyme",
  accept = "image/*",
  allowedFormats = ["png", "jpeg", "jpg", "webp"],
  maxSizeMB = 5,
  disabled = false,
  aspectRatio = "square",
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const handleSuccess = (result: CloudinaryUploadWidgetResults) => {
    const info = result.info;
    if (typeof info === "string" || !info?.secure_url) {
      setError("Cloudinary no devolvió una URL válida");
      return;
    }
    setError(null);
    onChange(info.secure_url, info.public_id);
  };

  const aspectClass = {
    square: "aspect-square",
    video: "aspect-video",
    wide: "aspect-[3/1]",
  }[aspectRatio];

  return (
    <div className="space-y-4">
      {value ? (
        <div className={`relative group ${aspectClass} rounded-lg overflow-hidden border border-border`}>
          <Image src={value} alt="Foto de perfil" fill className="object-cover" />
          <button
            type="button"
            onClick={() => onChange("", "")}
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
            maxFiles: 1,
            sources: ["local", "camera"],
            resourceType: "image",
            clientAllowedFormats: allowedFormats,
            maxFileSize: maxSizeMB * 1024 * 1024,
          }}
          onUploadAdded={() => setUploading(true)}
          onSuccess={(result) => {
            setUploading(false);
            setError(null);
            handleSuccess(result);
          }}
          onError={() => {
            setUploading(false);
            setError("No se pudo subir la imagen a Cloudinary");
          }}
        >
          {({ open }) => (
            <Button
              type="button"
              onClick={() => open()}
              disabled={uploading || disabled}
              loading={uploading}
              className={`flex flex-col items-center justify-center w-full ${aspectClass} rounded-lg border-2 border-dashed border-border hover:border-primary/50 hover:bg-surface-raised transition-colors gap-2 p-4`}
            >
              {uploading ? "Subiendo..." : "Subir imagen"}
            </Button>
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
