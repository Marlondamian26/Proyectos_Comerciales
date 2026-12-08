import { Readable } from "node:stream";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import cloudinary, {
  getCloudinaryAvatarFolder,
  getCloudinaryConfigError,
  getCloudinaryUserFolder,
} from "@/lib/cloudinary";

const allowedTypes = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "application/pdf",
];
const allowedAvatarTypes = ["image/png", "image/jpeg", "image/webp"];

export async function POST(req: NextRequest) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const configError = getCloudinaryConfigError();
  if (configError) {
    return NextResponse.json({ error: configError }, { status: 503 });
  }

  let formData: FormData;
  let file: File;
  let isAvatar: boolean;

  try {
    formData = await req.formData();
    file = formData.get("file") as File;
    isAvatar = formData.get("purpose") === "avatar";
  } catch {
    return NextResponse.json(
      { error: "Error al leer el archivo enviado" },
      { status: 400 },
    );
  }

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Archivo requerido" }, { status: 400 });
  }

  if (
    isAvatar
      ? !allowedAvatarTypes.includes(file.type)
      : !allowedTypes.includes(file.type)
  ) {
    return NextResponse.json({ error: "Tipo de archivo no permitido" }, { status: 400 });
  }

  const maxSize = isAvatar ? 2 * 1024 * 1024 : 5 * 1024 * 1024;
  if (file.size > maxSize) {
    return NextResponse.json(
      { error: `El archivo excede ${isAvatar ? "2" : "5"} MB` },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    const result = await new Promise<{
      secure_url: string;
      public_id: string;
      resource_type: string;
    }>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: isAvatar
            ? getCloudinaryAvatarFolder(session.user.id)
            : getCloudinaryUserFolder(session.user.id),
          resource_type: isAvatar
            ? "image"
            : file.type === "application/pdf"
              ? "raw"
              : "auto",
          transformation: file.type.startsWith("image/")
            ? isAvatar
              ? [
                  { width: 512, height: 512, crop: "fill", gravity: "auto" },
                  { quality: "auto:good", fetch_format: "auto" },
                ]
              : [
                  { width: 1200, height: 1200, crop: "limit" },
                  { quality: "auto:good", fetch_format: "auto" },
                ]
            : undefined,
        },
        (error, uploadResult) => {
          if (error || !uploadResult) {
            reject(error ?? new Error("Upload failed"));
            return;
          }

          resolve({
            secure_url: uploadResult.secure_url,
            public_id: uploadResult.public_id,
            resource_type: uploadResult.resource_type,
          });
        },
      );

      Readable.from([buffer]).pipe(uploadStream);
    });

    return NextResponse.json({
      success: true,
      result: {
        url: result.secure_url,
        publicId: result.public_id,
        resourceType: result.resource_type,
      },
    });
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    console.error("[Cloudinary Upload] Error:", errMsg);
    console.error("[Cloudinary Upload] Error details:", {
      fileType: file?.type,
      fileSize: file?.size,
      isAvatar,
      folder: isAvatar
        ? getCloudinaryAvatarFolder(session.user.id)
        : getCloudinaryUserFolder(session.user.id),
    });
    return NextResponse.json(
      {
        error: errMsg,
        details: {
          fileType: file?.type,
          fileSize: file?.size,
        },
      },
      { status: 500 },
    );
  }
}
