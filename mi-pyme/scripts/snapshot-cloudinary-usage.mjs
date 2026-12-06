#!/usr/bin/env node
/**
 * Guarda un snapshot del uso de Cloudinary en la BD.
 * Ejecutar diariamente (cron, GitHub Action, etc.).
 *
 * Uso:
 *   node scripts/snapshot-cloudinary-usage.mjs
 */

import { v2 as cloudinary } from "cloudinary";
import { PrismaClient } from "@prisma/client";
import { config } from "dotenv";
import { resolve } from "path";

config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });

const prisma = new PrismaClient();

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

async function main() {
  console.log("📊 Guardando snapshot de uso de Cloudinary...");

  const usage = await cloudinary.api.usage();

  const fecha = new Date();
  fecha.setUTCHours(0, 0, 0, 0);

  const snapshot = await prisma.cloudinaryUsageSnapshot.upsert({
    where: { fecha },
    update: {
      storageBytes: BigInt(usage.storage?.usage ?? 0),
      bandwidthBytes: BigInt(usage.bandwidth?.usage ?? 0),
      creditsUsed: usage.credits?.usage ?? 0,
      resourcesCount: usage.resources ?? 0,
      transformations: usage.transformations?.usage ?? 0,
    },
    create: {
      fecha,
      storageBytes: BigInt(usage.storage?.usage ?? 0),
      bandwidthBytes: BigInt(usage.bandwidth?.usage ?? 0),
      creditsUsed: usage.credits?.usage ?? 0,
      resourcesCount: usage.resources ?? 0,
      transformations: usage.transformations?.usage ?? 0,
    },
  });

  console.log(`✅ Snapshot guardado: ${snapshot.fecha.toISOString().split("T")[0]}`);
  console.log(`   Almacenamiento: ${(Number(snapshot.storageBytes) / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   Créditos: ${snapshot.creditsUsed.toFixed(2)}`);
  console.log(`   Recursos: ${snapshot.resourcesCount}`);

  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
