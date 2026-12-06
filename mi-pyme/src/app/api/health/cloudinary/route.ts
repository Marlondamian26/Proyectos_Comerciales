import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");
  const shouldUpload = searchParams.get("upload") === "true";

  const requiredToken = process.env.HEALTH_CHECK_TOKEN;
  if (requiredToken && token !== requiredToken) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const env = {
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
    uploadPreset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET,
  };

  const envStatus = {
    cloudName: {
      set: !!env.cloudName,
      length: env.cloudName?.length ?? 0,
      preview: env.cloudName ? `${env.cloudName.slice(0, 3)}...${env.cloudName.slice(-2)}` : null,
    },
    apiKey: { set: !!env.apiKey, length: env.apiKey?.length ?? 0 },
    apiSecret: { set: !!env.apiSecret, length: env.apiSecret?.length ?? 0 },
    uploadPreset: { set: !!env.uploadPreset, value: env.uploadPreset ?? null },
  };

  if (!env.cloudName || !env.apiKey || !env.apiSecret) {
    return NextResponse.json(
      { status: "error", message: "Faltan variables de entorno de Cloudinary", env: envStatus, environment: process.env.VERCEL_ENV || "unknown" },
      { status: 503 },
    );
  }

  cloudinary.config({ cloud_name: env.cloudName, api_key: env.apiKey, api_secret: env.apiSecret, secure: true });

  try {
    const pingResult = await cloudinary.api.ping();
    const connectionOk = pingResult.status === "ok";

    let uploadResult: { success: boolean; publicId?: string; secureUrl?: string; format?: string; error?: string; cleaned?: boolean } | null = null;
    if (shouldUpload && connectionOk) {
      const testImage = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
      try {
        const upload = await cloudinary.uploader.upload(`data:image/png;base64,${testImage}`, {
          folder: "mi-pyme/_health-check",
          public_id: `test-${Date.now()}`,
          resource_type: "image",
        });
        uploadResult = { success: true, publicId: upload.public_id, secureUrl: upload.secure_url, format: upload.format };
        await cloudinary.uploader.destroy(upload.public_id);
        uploadResult.cleaned = true;
      } catch (uploadError: any) {
        uploadResult = { success: false, error: uploadError.message };
      }
    }

    return NextResponse.json({
      status: connectionOk && (!uploadResult || uploadResult.success) ? "ok" : "partial",
      connection: connectionOk,
      env: envStatus,
      upload: uploadResult,
      environment: process.env.VERCEL_ENV || "unknown",
      deploymentUrl: process.env.VERCEL_URL || "unknown",
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json({ status: "error", message: error.message, env: envStatus, environment: process.env.VERCEL_ENV || "unknown" }, { status: 500 });
  }
}
