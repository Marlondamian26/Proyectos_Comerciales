import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const CLOUDINARY_BASE_FOLDER = "mi-pyme";

export function cloudinaryFolder(subfolder: string): string {
  return `${CLOUDINARY_BASE_FOLDER}/${subfolder}`;
}

export class ImageService {
  /**
   * Borra una imagen de Cloudinary por su publicId.
   */
  static async delete(publicId: string): Promise<void> {
    if (!publicId) return;
    try {
      await cloudinary.uploader.destroy(publicId, {
        resource_type: "image",
        invalidate: true,
      });
    } catch (error) {
      console.error("[ImageService] Error deleting:", error);
    }
  }

  /**
   * Genera URL optimizada de Cloudinary.
   */
  static getOptimizedUrl(
    publicId: string,
    options?: { width?: number; height?: number; quality?: string }
  ): string {
    return cloudinary.url(publicId, {
      fetch_format: "auto",
      quality: options?.quality ?? "auto:good",
      width: options?.width,
      height: options?.height,
      crop: "fill",
      gravity: "auto",
    });
  }

  /**
   * Verifica si una URL es de Cloudinary.
   */
  static isCloudinaryUrl(url: string): boolean {
    return url.includes("res.cloudinary.com");
  }

  /**
   * Extrae el publicId de una URL de Cloudinary.
   */
  static extractPublicId(url: string): string | null {
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-z]+)?$/i);
    return match ? match[1] : null;
  }

  /**
   * Verifica si la configuración de Cloudinary está completa.
   */
  static isConfigured(): boolean {
    return Boolean(
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    );
  }

  /**
   * Devuelve el mensaje de error si falta configuración, o null si está OK.
   */
  static getConfigError(): string | null {
    if (ImageService.isConfigured()) {
      return null;
    }
    return "Cloudinary no está configurado. Define NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET y NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET.";
  }
}
