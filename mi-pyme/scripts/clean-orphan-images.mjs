#!/usr/bin/env node
/**
 * Script para detectar y limpiar imágenes huérfanas en Cloudinary.
 *
 * Uso:
 *   node scripts/clean-orphan-images.mjs              # Solo reporta (dry-run)
 *   node scripts/clean-orphan-images.mjs --delete     # Borra las huérfanas
 *   node scripts/clean-orphan-images.mjs --verbose    # Más detalle
 *   node scripts/clean-orphan-images.mjs --older-than=30  # Solo >30 días
 *   node scripts/clean-orphan-images.mjs --folder=productos  # Solo esa carpeta
 *
 * Requiere en .env.local:
 *   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
 *   CLOUDINARY_API_KEY
 *   CLOUDINARY_API_SECRET
 *   DATABASE_URL
 */

import { v2 as cloudinary } from "cloudinary";
import { PrismaClient } from "@prisma/client";
import { config } from "dotenv";
import { resolve } from "path";

config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });

const prisma = new PrismaClient();

const args = process.argv.slice(2);
const DELETE = args.includes("--delete");
const VERBOSE = args.includes("--verbose");
const OLDER_THAN = (() => {
  const arg = args.find((a) => a.startsWith("--older-than="));
  return arg ? parseInt(arg.split("=")[1], 10) : null;
})();
const ONLY_FOLDER = (() => {
  const arg = args.find((a) => a.startsWith("--folder="));
  return arg ? arg.split("=")[1] : null;
})();

const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
  gray: "\x1b[90m",
  bold: "\x1b[1m",
};

const log = {
  success: (m) => console.log(`${colors.green}✅${colors.reset} ${m}`),
  error: (m) => console.log(`${colors.red}❌${colors.reset} ${m}`),
  warn: (m) => console.log(`${colors.yellow}⚠️${colors.reset} ${m}`),
  info: (m) => console.log(`${colors.blue}ℹ️${colors.reset} ${m}`),
  debug: (m) => VERBOSE && console.log(`${colors.gray}   ${m}${colors.reset}`),
  section: (m) => console.log(`\n${colors.bold}${colors.cyan}━━━ ${m} ━━━${colors.reset}`),
};

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

function extractPublicId(url) {
  if (!url || !url.includes("res.cloudinary.com")) return null;
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-z]+)?$/i);
  return match ? match[1] : null;
}

async function listAllCloudinaryImages(prefix = "mi-pyme/") {
  const all = [];
  let nextCursor = null;

  do {
    const result = await cloudinary.api.resources({
      type: "upload",
      prefix,
      max_results: 500,
      next_cursor: nextCursor,
    });

    all.push(...(result.resources || []));
    nextCursor = result.next_cursor;

    if (VERBOSE && result.resources?.length > 0) {
      log.debug(`Leídos ${all.length} recursos...`);
    }
  } while (nextCursor);

  return all;
}

async function getAllReferencedPublicIds() {
  const referenced = new Set();

  const users = await prisma.user.findMany({
    where: { fotoPerfilUrl: { not: null } },
    select: { fotoPerfilUrl: true },
  });
  users.forEach((u) => {
    const pid = extractPublicId(u.fotoPerfilUrl);
    if (pid) referenced.add(pid);
  });

  const negocios = await prisma.negocio.findMany({
    where: { imagenUrl: { not: null } },
    select: { imagenUrl: true },
  });
  negocios.forEach((n) => {
    const pid = extractPublicId(n.imagenUrl);
    if (pid) referenced.add(pid);
  });

  const productos = await prisma.producto.findMany({
    where: { imagenUrl: { not: null } },
    select: { imagenUrl: true },
  });
  productos.forEach((p) => {
    const pid = extractPublicId(p.imagenUrl);
    if (pid) referenced.add(pid);
  });

  const servicios = await prisma.servicio.findMany({
    where: { imagenUrl: { not: null } },
    select: { imagenUrl: true },
  });
  servicios.forEach((s) => {
    const pid = extractPublicId(s.imagenUrl);
    if (pid) referenced.add(pid);
  });

  const combos = await prisma.combo.findMany({
    where: { imagen: { not: null } },
    select: { imagen: true },
  });
  combos.forEach((c) => {
    const pid = extractPublicId(c.imagen);
    if (pid) referenced.add(pid);
  });

  const pagos = await prisma.pago.findMany({
    where: { comprobanteUrl: { not: null } },
    select: { comprobanteUrl: true },
  });
  pagos.forEach((p) => {
    const pid = extractPublicId(p.comprobanteUrl);
    if (pid) referenced.add(pid);
  });

  const heroImages = await prisma.heroImage.findMany({
    select: { url: true },
  });
  heroImages.forEach((h) => {
    const pid = extractPublicId(h.url);
    if (pid) referenced.add(pid);
  });

  const backgrounds = await prisma.homeSectionBackground.findMany();
  backgrounds.forEach((bg) => {
    const imgs = Array.isArray(bg.imagenes) ? bg.imagenes : [];
    imgs.forEach((img) => {
      if (img?.url) {
        const pid = extractPublicId(img.url);
        if (pid) referenced.add(pid);
      }
    });
  });

  return referenced;
}

async function main() {
  console.log(`\n${colors.bold}${colors.cyan}╔════════════════════════════════════════════════════╗${colors.reset}`);
  console.log(`${colors.bold}${colors.cyan}║   LIMPIEZA DE IMÁGENES HUÉRFANAS — MI-PYME         ║${colors.reset}`);
  console.log(`${colors.bold}${colors.cyan}╚════════════════════════════════════════════════════╝${colors.reset}`);

  log.info(`Modo: ${DELETE ? "DELETE (borrará imágenes)" : "DRY-RUN (solo reporta)"}`);
  if (OLDER_THAN) log.info(`Solo imágenes con >${OLDER_THAN} días`);
  if (ONLY_FOLDER) log.info(`Solo carpeta: ${ONLY_FOLDER}`);
  console.log("");

  if (
    !process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    log.error("Faltan variables de entorno de Cloudinary");
    process.exit(1);
  }

  log.section("1. Listando imágenes de Cloudinary");
  const prefix = ONLY_FOLDER ? `mi-pyme/${ONLY_FOLDER}/` : "mi-pyme/";
  const cloudinaryImages = await listAllCloudinaryImages(prefix);
  log.success(`Encontradas ${cloudinaryImages.length} imágenes en "${prefix}"`);

  log.section("2. Recolectando referencias en BD");
  const referencedIds = await getAllReferencedPublicIds();
  log.success(`Encontradas ${referencedIds.size} imágenes referenciadas en BD`);

  log.section("3. Detectando huérfanas");
  const now = Date.now();
  const orphans = cloudinaryImages.filter((img) => {
    if (referencedIds.has(img.public_id)) return false;

    if (OLDER_THAN) {
      const createdAt = new Date(img.created_at).getTime();
      const ageDays = (now - createdAt) / (1000 * 60 * 60 * 24);
      if (ageDays < OLDER_THAN) return false;
    }

    return true;
  });

  if (orphans.length === 0) {
    log.success("No hay imágenes huérfanas 🎉");
    await prisma.$disconnect();
    process.exit(0);
  }

  log.warn(`Encontradas ${orphans.length} imágenes huérfanas`);

  const totalBytes = orphans.reduce((sum, img) => sum + (img.bytes || 0), 0);
  const mb = (totalBytes / 1024 / 1024).toFixed(2);
  log.info(`Espacio recuperable: ${mb} MB`);

  log.section("4. Listado de huérfanas");

  const byFolder = {};
  orphans.forEach((img) => {
    const parts = img.public_id.split("/");
    const folder = parts.slice(0, 2).join("/");
    if (!byFolder[folder]) byFolder[folder] = [];
    byFolder[folder].push(img);
  });

  for (const [folder, images] of Object.entries(byFolder)) {
    console.log(`\n${colors.bold}📁 ${folder} (${images.length} imágenes)${colors.reset}`);
    images.forEach((img) => {
      const size = ((img.bytes || 0) / 1024).toFixed(1);
      const date = new Date(img.created_at).toLocaleDateString("es-CU");
      console.log(`   ${colors.gray}${img.public_id}${colors.reset} · ${size} KB · ${date}`);
    });
  }

  if (!DELETE) {
    log.section("Resumen (DRY-RUN)");
    log.info("Para borrar las imágenes, ejecuta con --delete");
    log.info(`Comando: node scripts/clean-orphan-images.mjs --delete${OLDER_THAN ? ` --older-than=${OLDER_THAN}` : ""}${ONLY_FOLDER ? ` --folder=${ONLY_FOLDER}` : ""}`);
    await prisma.$disconnect();
    process.exit(0);
  }

  log.section("5. Borrando imágenes");

  let deleted = 0;
  let failed = 0;

  for (const img of orphans) {
    try {
      await cloudinary.uploader.destroy(img.public_id);
      deleted++;
      if (VERBOSE) log.success(`Borrada: ${img.public_id}`);
      if (deleted % 50 === 0) {
        log.info(`Progreso: ${deleted}/${orphans.length}`);
      }
    } catch (error) {
      failed++;
      log.error(`Error al borrar ${img.public_id}: ${error.message}`);
    }
  }

  log.section("Resumen final");
  log.success(`Borradas: ${deleted}`);
  if (failed > 0) log.error(`Fallidas: ${failed}`);
  log.info(`Espacio recuperado: ${mb} MB`);

  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
