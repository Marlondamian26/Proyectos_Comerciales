"use client";

import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { Avatar } from "@/components/ui/Avatar";
import {
  actualizarFotoPerfilAction,
  eliminarFotoPerfilAction,
} from "@/lib/actions";

interface ProfileImageUploaderProps {
  nombre: string;
  fotoPerfilUrl?: string | null;
}

export function ProfileImageUploader({
  nombre,
  fotoPerfilUrl,
}: ProfileImageUploaderProps) {
  const router = useRouter();
  const { update } = useSession();
  const [updatedImageUrl, setUpdatedImageUrl] = useState<string | null | undefined>(
    undefined
  );
  const imageUrl = updatedImageUrl === undefined ? fotoPerfilUrl ?? null : updatedImageUrl;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = async (url: string, publicId?: string) => {
    setLoading(true);
    setError(null);
    try {
      if (!url) {
        const result = await eliminarFotoPerfilAction();
        if (!result.success) {
          setError(result.error || "No se pudo eliminar la foto de perfil.");
          return;
        }
        setUpdatedImageUrl(null);
        await update();
        router.refresh();
        return;
      }

      const result = await actualizarFotoPerfilAction(url, publicId ?? "");
      if (!result.success) {
        setError(result.error || "No se pudo actualizar la foto de perfil.");
        return;
      }
      setUpdatedImageUrl(result.fotoPerfilUrl);
      await update();
      router.refresh();
    } catch (uploadError: unknown) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "No se pudo actualizar la foto de perfil."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section aria-labelledby="profile-image-heading">
      <h2 id="profile-image-heading" className="sr-only">
        Foto de perfil
      </h2>
      <div className="flex flex-wrap items-center gap-5">
        <Avatar
          src={imageUrl}
          name={nombre}
          size="lg"
          className="h-20 w-20 text-2xl"
        />
        <div className="flex flex-wrap gap-3">
          <ImageUploader
            id="foto-perfil"
            label="Foto de perfil"
            value={imageUrl || undefined}
            onChange={handleImageChange}
            folder="mi-pyme/perfiles"
            aspectRatio="square"
            purpose="avatar"
            disabled={loading}
          />
        </div>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        PNG, JPEG o WebP. Máximo 2 MB; se recorta a formato cuadrado.
      </p>
      {error && (
        <p className="mt-2 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
