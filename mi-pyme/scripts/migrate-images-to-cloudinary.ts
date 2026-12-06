import { PrismaClient } from "@prisma/client";
import { v2 as cloudinary } from "cloudinary";

const prisma = new PrismaClient();

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function migrateImage(
  url: string,
  folder: string
): Promise<{ secure_url: string; public_id: string } | null> {
  if (!url) return null;
  if (url.includes("res.cloudinary.com")) return null; // Ya está en Cloudinary

  try {
    const result = await cloudinary.uploader.upload(url, {
      folder: `mi-pyme/${folder}`,
      resource_type: "image",
    });
    return { secure_url: result.secure_url, public_id: result.public_id };
  } catch (error) {
    console.error(`[Migrate] Error con ${url}:`, error);
    return null;
  }
}

async function main() {
  console.log("🔄 Migrando imágenes a Cloudinary (carpeta mi-pyme/)...\n");

  // Users — fotoPerfilUrl
  const users = await prisma.user.findMany({
    where: { fotoPerfilUrl: { not: null } },
    select: { id: true, email: true, fotoPerfilUrl: true },
  });
  for (const user of users) {
    if (!user.fotoPerfilUrl || user.fotoPerfilUrl.includes("res.cloudinary.com")) continue;
    const result = await migrateImage(user.fotoPerfilUrl, "perfiles");
    if (result) {
      await prisma.user.update({
        where: { id: user.id },
        data: { fotoPerfilUrl: result.secure_url },
      });
      console.log(`✅ User ${user.email}`);
    }
  }

  // Negocios — imagenUrl
  const negocios = await prisma.negocio.findMany({
    where: { imagenUrl: { not: null } },
    select: { id: true, nombre: true, imagenUrl: true },
  });
  for (const negocio of negocios) {
    if (!negocio.imagenUrl || negocio.imagenUrl.includes("res.cloudinary.com")) continue;
    const result = await migrateImage(negocio.imagenUrl, "negocios");
    if (result) {
      await prisma.negocio.update({
        where: { id: negocio.id },
        data: { imagenUrl: result.secure_url },
      });
      console.log(`✅ Negocio ${negocio.nombre}`);
    }
  }

  // Productos — imagenUrl
  const productos = await prisma.producto.findMany({
    where: { imagenUrl: { not: null } },
    select: { id: true, nombre: true, imagenUrl: true },
  });
  for (const producto of productos) {
    if (!producto.imagenUrl || producto.imagenUrl.includes("res.cloudinary.com")) continue;
    const result = await migrateImage(producto.imagenUrl, "productos");
    if (result) {
      await prisma.producto.update({
        where: { id: producto.id },
        data: { imagenUrl: result.secure_url },
      });
      console.log(`✅ Producto ${producto.nombre}`);
    }
  }

  // Servicios — imagenUrl
  const servicios = await prisma.servicio.findMany({
    where: { imagenUrl: { not: null } },
    select: { id: true, nombre: true, imagenUrl: true },
  });
  for (const servicio of servicios) {
    if (!servicio.imagenUrl || servicio.imagenUrl.includes("res.cloudinary.com")) continue;
    const result = await migrateImage(servicio.imagenUrl, "servicios");
    if (result) {
      await prisma.servicio.update({
        where: { id: servicio.id },
        data: { imagenUrl: result.secure_url },
      });
      console.log(`✅ Servicio ${servicio.nombre}`);
    }
  }

  // Combos — imagen
  const combos = await prisma.combo.findMany({
    where: { imagen: { not: null } },
    select: { id: true, nombre: true, imagen: true },
  });
  for (const combo of combos) {
    if (!combo.imagen || combo.imagen.includes("res.cloudinary.com")) continue;
    const result = await migrateImage(combo.imagen, "combos");
    if (result) {
      await prisma.combo.update({
        where: { id: combo.id },
        data: { imagen: result.secure_url },
      });
      console.log(`✅ Combo ${combo.nombre}`);
    }
  }

  // Pagos — comprobanteUrl
  const pagos = await prisma.pago.findMany({
    where: { comprobanteUrl: { not: null } },
    select: { id: true, comprobanteUrl: true },
  });
  for (const pago of pagos) {
    if (!pago.comprobanteUrl || pago.comprobanteUrl.includes("res.cloudinary.com")) continue;
    const result = await migrateImage(pago.comprobanteUrl, "comprobantes");
    if (result) {
      await prisma.pago.update({
        where: { id: pago.id },
        data: { comprobanteUrl: result.secure_url },
      });
      console.log(`✅ Pago ${pago.id}`);
    }
  }

  console.log("\n✅ Migración completada");
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
