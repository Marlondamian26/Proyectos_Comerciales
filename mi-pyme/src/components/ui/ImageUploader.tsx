"use client";

import { useState } from "react";
import {
  CldUploadWidget,
  type CloudinaryUploadWidgetResults,
} from "next-cloudinary";
import { Button } from "@/components/ui/Button";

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
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSuccess = (result: CloudinaryUploadWidgetResults) => {
    const info = result.info;
    if (typeof info === "string" || !info?.secure_url) {
      setError("Cloudinary no devolvió una URL válida");
      return;
    }
    onChange(info.secure_url, info.public_id);
  };

  return (
    <div className="space-y-4">
      <CldUploadWidget
        uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET}
        signatureEndpoint="/api/upload/sign"
        options={{
          folder,
          maxFiles: 1,
          sources: ["local", "camera"],
          resourceType: "image",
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
            disabled={uploading}
            loading={uploading}
          >
            {uploading ? "Subiendo..." : "Subir imagen"}
          </Button>
        )}
      </CldUploadWidget>

      {error && (
        <div className="text-sm text-destructive">{error}</div>
      )}

      <p className="text-xs text-muted-foreground">
        Soporta: {accept}. Tamaño máximo: {maxSizeMB}MB. Carpeta: {folder}.
      </p>
    </div>
  );
}
