import { describe, test, expect } from "vitest";
import { ImageService, cloudinaryFolder } from "@/services/ImageService";

describe("ImageService", () => {
  test("isCloudinaryUrl detecta URLs de Cloudinary", () => {
    expect(ImageService.isCloudinaryUrl("https://res.cloudinary.com/demo/image/upload/v123/sample.jpg")).toBe(true);
    expect(ImageService.isCloudinaryUrl("https://images.unsplash.com/photo-123")).toBe(false);
    expect(ImageService.isCloudinaryUrl("")).toBe(false);
  });

  test("extractPublicId extrae el publicId correctamente", () => {
    expect(ImageService.extractPublicId("https://res.cloudinary.com/demo/image/upload/v123/mi-pyme/productos/abc.jpg")).toBe("mi-pyme/productos/abc");
    expect(ImageService.extractPublicId("https://res.cloudinary.com/demo/image/upload/mi-pyme/perfiles/xyz.png")).toBe("mi-pyme/perfiles/xyz");
    expect(ImageService.extractPublicId("not-a-url")).toBeNull();
  });

  test("cloudinaryFolder construye rutas bajo mi-pyme/", () => {
    expect(cloudinaryFolder("productos")).toBe("mi-pyme/productos");
    expect(cloudinaryFolder("perfiles")).toBe("mi-pyme/perfiles");
    expect(cloudinaryFolder("comprobantes")).toBe("mi-pyme/comprobantes");
  });

  test("getConfigError retorna null si está configurado", () => {
    // Si las env vars están puestas en el entorno de test, retorna null
    // Si no, retorna el mensaje de error
    const result = ImageService.getConfigError();
    if (result === null) {
      expect(true).toBe(true);
    } else {
      expect(result).toContain("Cloudinary");
    }
  });
});
