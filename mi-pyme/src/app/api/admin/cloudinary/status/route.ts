import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { auth } from "@/lib/auth";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  // Solo ADMIN
  const session = await auth();
  if (!session?.user || session.user.rol !== "ADMIN") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  // 1. Verificar variables de entorno (sin exponer valores reales)
  const env = {
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
    uploadPreset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET,
  };

  if (!env.cloudName || !env.apiKey || !env.apiSecret) {
    return NextResponse.json(
      {
        status: "error",
        message: "Cloudinary no configurado. Faltan variables de entorno.",
        env: {
          cloudName: !!env.cloudName,
          apiKey: !!env.apiKey,
          apiSecret: !!env.apiSecret,
          uploadPreset: !!env.uploadPreset,
        },
      },
      { status: 503 },
    );
  }

  try {
    // 2. Conexión
    const ping = await cloudinary.api.ping();

    // 3. Uso de la cuenta
    const usage = await cloudinary.api.usage();

    // 4. Upload Preset
    let preset: {
      name: string;
      unsigned: boolean;
      folder: string | null;
      allowedFormats: string[] | null;
      maxFileSize: number | null;
    } | null = null;
    if (env.uploadPreset) {
      try {
        const presets = await cloudinary.api.upload_presets({ max_results: 100 });
        const found = presets.presets?.find((p: Record<string, unknown>) => p.name === env.uploadPreset);
        if (found) {
          preset = {
            name: (found.name as string) ?? "",
            unsigned: Boolean((found as Record<string, unknown>).unsigned),
            folder: ((found as Record<string, unknown>).folder as string) || null,
            allowedFormats: ((found as Record<string, unknown>).allowed_formats as string[]) || null,
            maxFileSize: ((found as Record<string, unknown>).max_file_size as number) || null,
          };
        }
      } catch {
        preset = null;
      }
    }

    // 5. Subcarpetas de mi-pyme/
    let subfolders: string[] = [];
    try {
      const folders = await cloudinary.api.sub_folders("mi-pyme");
      subfolders = (folders.folders || []).map((f: Record<string, unknown>) => (f.name as string));
    } catch {
      subfolders = [];
    }

    // 6. Últimas imágenes subidas
    let recentImages: Array<{
      publicId: string;
      url: string;
      format: string;
      bytes: number;
      createdAt: string;
      width: number;
      height: number;
    }> = [];
    try {
      const resources = await cloudinary.api.resources({
        type: "upload",
        prefix: "mi-pyme/",
        max_results: 12,
        direction: "desc",
      });
      recentImages = (resources.resources || []).map((r: Record<string, unknown>) => ({
        publicId: (r.public_id as string),
        url: (r.secure_url as string),
        format: (r.format as string),
        bytes: (r.bytes as number),
        createdAt: (r.created_at as string),
        width: (r.width as number),
        height: (r.height as number),
      }));
    } catch {
      recentImages = [];
    }

    // 7. Contadores por subcarpeta
    const folderCounts: Record<string, number> = {};
    for (const folder of subfolders) {
      try {
        const res = await cloudinary.api.resources({
          type: "upload",
          prefix: `mi-pyme/${folder}/`,
          max_results: 1,
        });
        folderCounts[folder] = res.total_count ?? 0;
      } catch {
        folderCounts[folder] = 0;
      }
    }

    return NextResponse.json({
      status: "ok",
      connection: ping.status === "ok",
      env: {
        cloudName: env.cloudName ? `${env.cloudName.slice(0, 3)}...${env.cloudName.slice(-2)}` : null,
        apiKeySet: !!env.apiKey,
        apiSecretSet: !!env.apiSecret,
        uploadPreset: env.uploadPreset,
      },
      preset: preset
        ? {
            name: preset.name,
            unsigned: preset.unsigned,
            folder: preset.folder,
            allowedFormats: preset.allowedFormats,
            maxFileSize: preset.maxFileSize,
          }
        : null,
      usage: {
        storage: {
          used: usage.storage?.usage ?? 0,
          limit: usage.storage?.limit ?? 0,
          percent: usage.storage?.limit
            ? Math.round((usage.storage.usage / usage.storage.limit) * 100)
            : 0,
        },
        bandwidth: {
          used: usage.bandwidth?.usage ?? 0,
          limit: usage.bandwidth?.limit ?? 0,
          percent: usage.bandwidth?.limit
            ? Math.round((usage.bandwidth.usage / usage.bandwidth.limit) * 100)
            : 0,
        },
        credits: {
          used: usage.credits?.usage ?? 0,
          limit: usage.credits?.limit ?? 0,
          percent: usage.credits?.limit
            ? Math.round((usage.credits.usage / usage.credits.limit) * 100)
            : 0,
          nextReset: usage.credits?.next_reset_at ?? null,
        },
        resources: usage.resources ?? 0,
        transformations: usage.transformations?.usage ?? 0,
      },
      subfolders,
      folderCounts,
      recentImages,
      environment: process.env.VERCEL_ENV || "development",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      {
        status: "error",
        message,
        env: {
          cloudNameSet: !!env.cloudName,
          apiKeySet: !!env.apiKey,
          apiSecretSet: !!env.apiSecret,
        },
      },
      { status: 500 },
    );
  }
}
