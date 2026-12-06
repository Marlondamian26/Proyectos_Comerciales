#!/usr/bin/env node
/**
 * Script de verificación completa de Cloudinary.
 * Uso:
 *   node scripts/verify-cloudinary.mjs
 *   node scripts/verify-cloudinary.mjs --verbose
 *   node scripts/verify-cloudinary.mjs --skip-upload
 *
 * Requiere en .env.local:
 *   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
 *   CLOUDINARY_API_KEY
 *   CLOUDINARY_API_SECRET
 *   NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
 */

import { v2 as cloudinary } from "cloudinary";
import { config } from "dotenv";
import { resolve } from "path";
import fs from "fs";

// Cargar .env.local
config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });

const VERBOSE = process.argv.includes("--verbose");
const SKIP_UPLOAD = process.argv.includes("--skip-upload");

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
  success: (msg) => console.log(`${colors.green}✅${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}❌${colors.reset} ${msg}`),
  warn: (msg) => console.log(`${colors.yellow}⚠️${colors.reset} ${msg}`),
  info: (msg) => console.log(`${colors.blue}ℹ️${colors.reset} ${msg}`),
  debug: (msg) => VERBOSE && console.log(`${colors.gray}   ${msg}${colors.reset}`),
  section: (msg) => {
    console.log(`\n${colors.bold}${colors.cyan}━━━ ${msg} ━━━${colors.reset}`);
  },
  title: (msg) => console.log(`\n${colors.bold}${colors.blue}${msg}${colors.reset}`),
};

let hasErrors = false;
let hasWarnings = false;

function fail(msg) {
  hasErrors = true;
  log.error(msg);
}

function warn(msg) {
  hasWarnings = true;
  log.warn(msg);
}

// SECCIÓN 1 — Variables de entorno
function checkEnvVars() {
  log.section("1. Variables de entorno");

  const required = [
    "NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
    "NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET",
  ];

  for (const key of required) {
    const value = process.env[key];
    if (!value) {
      fail(`${key} → FALTA`);
      continue;
    }
    if (value.trim() !== value) {
      fail(`${key} → tiene espacios al inicio/final`);
      continue;
    }
    if (value.startsWith('"') || value.endsWith('"')) {
      fail(`${key} → tiene comillas (deben quitarse)`);
      continue;
    }
    const preview = value.length > 8 ? `${value.slice(0, 4)}...${value.slice(-4)}` : "***";
    log.success(`${key} → ${preview} (${value.length} chars)`);
  }

  if (process.env.NEXT_PUBLIC_CLOUDINARY_API_SECRET) {
    fail("NEXT_PUBLIC_CLOUDINARY_API_SECRET existe → ¡PELIGRO! El secret se expone al cliente. Elimínalo.");
  }

  if (process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY) {
    warn("NEXT_PUBLIC_CLOUDINARY_API_KEY existe → no es necesario exponer el API key al cliente");
  }

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (cloudName && (cloudName.length < 5 || cloudName.length > 30)) {
    warn(`NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME tiene longitud inusual (${cloudName.length})`);
  }

  const apiKey = process.env.CLOUDINARY_API_KEY;
  if (apiKey && !/^\d+$/.test(apiKey)) {
    warn("CLOUDINARY_API_KEY no es puramente numérico (¿es correcto?)");
  }

  return !hasErrors;
}

// SECCIÓN 2 — Conexión con Cloudinary
async function checkConnection() {
  log.section("2. Conexión con Cloudinary");

  if (!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    fail("No se puede verificar conexión sin credenciales");
    return false;
  }

  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  try {
    const result = await cloudinary.api.ping();
    log.success(`Conexión OK (status: ${result.status})`);
    log.debug(`Respuesta completa: ${JSON.stringify(result)}`);
    return true;
  } catch (error) {
    fail(`Error de conexión: ${error.message}`);
    if (error.message?.includes("401")) {
      log.info("→ Verificar CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET");
    }
    if (error.message?.includes("ENOTFOUND")) {
      log.info("→ Verificar NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME (el cloud name no existe)");
    }
    return false;
  }
}

// SECCIÓN 3 — Verificar Upload Preset
async function checkUploadPreset() {
  log.section("3. Upload Preset");

  const presetName = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  if (!presetName) {
    fail("NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET no configurado");
    return false;
  }

  try {
    const result = await cloudinary.api.upload_presets({ max_results: 100 });
    const presets = result.presets || [];
    const preset = presets.find((p) => p.name === presetName);

    if (!preset) {
      fail(`Preset "${presetName}" NO existe en Cloudinary`);
      log.info(`Presets disponibles: ${presets.map((p) => p.name).join(", ") || "ninguno"}`);
      return false;
    }

    log.success(`Preset "${presetName}" encontrado`);
    log.debug(`Signing mode: ${preset.unsigned ? "Unsigned" : "Signed"}`);
    log.debug(`Folder: ${preset.folder || "(no definida)"}`);
    log.debug(`Formats: ${preset.allowed_formats?.join(", ") || "todos"}`);
    log.debug(`Max file size: ${preset.max_file_size || "sin límite"}`);

    if (preset.folder && preset.folder !== "mi-pyme" && !preset.folder.startsWith("mi-pyme/")) {
      warn(`Preset folder es "${preset.folder}", no empieza con "mi-pyme" → podría mezclarse con otro proyecto`);
    }

    if (!preset.unsigned) {
      log.info("Preset es Signed → requiere endpoint /api/upload/sign (ya existe)");
    }

    return true;
  } catch (error) {
    fail(`Error al verificar preset: ${error.message}`);
    return false;
  }
}

// SECCIÓN 4 — Verificar carpeta mi-pyme/
async function checkFolder() {
  log.section("4. Carpeta mi-pyme/");

  try {
    const result = await cloudinary.api.sub_folders("mi-pyme");
    const folders = result.folders || [];
    log.success(`Carpeta "mi-pyme/" existe con ${folders.length} subcarpetas`);
    if (folders.length > 0) {
      log.debug(`Subcarpetas: ${folders.map((f) => f.name).join(", ")}`);
    }

    const expected = ["perfiles", "negocios", "productos", "servicios", "combos", "comprobantes", "hero", "home-backgrounds"];
    const existing = folders.map((f) => f.name);
    const missing = expected.filter((e) => !existing.includes(e));

    if (missing.length > 0) {
      log.info(`Subcarpetas que se crearán automáticamente al subir: ${missing.join(", ")}`);
    }

    return true;
  } catch (error) {
    if (error.message?.includes("not found") || error.http_code === 404) {
      warn("Carpeta 'mi-pyme/' no existe aún → se creará con la primera subida");
      return true;
    }
    fail(`Error al verificar carpeta: ${error.message}`);
    return false;
  }
}

// SECCIÓN 5 — Subida de prueba
async function checkUpload() {
  log.section("5. Subida de prueba");

  if (SKIP_UPLOAD) {
    log.warn("Saltando subida de prueba (--skip-upload)");
    return true;
  }

  const testImageBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

  try {
    const result = await cloudinary.uploader.upload(`data:image/png;base64,${testImageBase64}`, {
      public_id: `mi-pyme/_health-check/test-${Date.now()}`,
      folder: "mi-pyme/_health-check",
      overwrite: true,
      resource_type: "image",
    });

    log.success(`Subida OK → ${result.public_id}`);
    log.debug(`Secure URL: ${result.secure_url}`);

    try {
      const response = await fetch(result.secure_url, { method: "HEAD" });
      if (response.ok) {
        log.success(`URL accesible (status ${response.status})`);
      } else {
        fail(`URL no accesible (status ${response.status})`);
      }
    } catch (fetchError) {
      fail(`Error al acceder URL: ${fetchError.message}`);
    }

    try {
      await cloudinary.uploader.destroy(result.public_id);
      log.success("Imagen de prueba borrada (limpieza)");
    } catch (delError) {
      warn(`No se pudo borrar la imagen de prueba: ${delError.message}`);
    }

    return true;
  } catch (error) {
    fail(`Error al subir imagen de prueba: ${error.message}`);
    if (error.message?.includes("Upload preset")) {
      log.info("→ El preset no existe o no es válido");
    }
    if (error.message?.includes("Unknown API key")) {
      log.info("→ El API key es incorrecto");
    }
    if (error.message?.includes("Invalid Signature")) {
      log.info("→ El API secret es incorrecto");
    }
    return false;
  }
}

// SECCIÓN 6 — Verificar URL de transformación
async function checkTransformations() {
  log.section("6. Transformaciones de imagen");

  try {
    const url = cloudinary.url("mi-pyme/sample", {
      width: 300,
      height: 300,
      crop: "fill",
      quality: "auto:good",
      fetch_format: "auto",
    });

    log.success(`URL de transformación generada`);
    log.debug(url);

    if (url.includes("res.cloudinary.com") && url.includes("w_300") && url.includes("h_300")) {
      log.success("Estructura de URL correcta");
    } else {
      warn("La URL no tiene la estructura esperada");
    }

    return true;
  } catch (error) {
    fail(`Error generando URL: ${error.message}`);
    return false;
  }
}

// SECCIÓN 7 — Verificar cuota de uso
async function checkUsage() {
  log.section("7. Uso de la cuenta (plan Free)");

  try {
    const usage = await cloudinary.api.usage();

    const storage = usage.storage?.usage || 0;
    const storageLimit = usage.storage?.limit || 0;
    const bandwidth = usage.bandwidth?.usage || 0;
    const bandwidthLimit = usage.bandwidth?.limit || 0;
    const credits = usage.credits?.usage || 0;
    const creditsLimit = usage.credits?.limit || 0;

    const storagePercent = storageLimit > 0 ? (storage / storageLimit) * 100 : 0;
    const bandwidthPercent = bandwidthLimit > 0 ? (bandwidth / bandwidthLimit) * 100 : 0;
    const creditsPercent = creditsLimit > 0 ? (credits / creditsLimit) * 100 : 0;

    log.info(`Almacenamiento: ${(storage / 1024 / 1024).toFixed(2)} MB / ${(storageLimit / 1024 / 1024).toFixed(2)} MB (${storagePercent.toFixed(1)}%)`);
    log.info(`Ancho de banda: ${(bandwidth / 1024 / 1024).toFixed(2)} MB / ${(bandwidthLimit / 1024 / 1024).toFixed(2)} MB (${bandwidthPercent.toFixed(1)}%)`);
    log.info(`Créditos: ${credits.toFixed(2)} / ${creditsLimit} (${creditsPercent.toFixed(1)}%)`);

    if (creditsPercent > 80) {
      warn(`Créditos al ${creditsPercent.toFixed(1)}% → considerar limpiar imágenes o plan pago`);
    }
    if (storagePercent > 80) {
      warn(`Almacenamiento al ${storagePercent.toFixed(1)}% → considerar limpiar`);
    }

    if (usage.credits?.next_reset_at !== undefined) {
      log.debug(`Reset de créditos: ${usage.credits.next_reset_at || "N/A"}`);
    }

    return true;
  } catch (error) {
    warn(`No se pudo verificar uso: ${error.message}`);
    return true;
  }
}

// SECCIÓN 8 — Verificar next.config.ts
function checkNextConfig() {
  log.section("8. next.config.ts");

  try {
    const path = require("path");
    const configPath = path.join(process.cwd(), "next.config.ts");

    if (!fs.existsSync(configPath)) {
      warn("next.config.ts no encontrado");
      return true;
    }

    const content = fs.readFileSync(configPath, "utf-8");

    if (content.includes("res.cloudinary.com")) {
      log.success("res.cloudinary.com está en remotePatterns");
    } else {
      fail("res.cloudinary.com NO está en remotePatterns → next/image no podrá cargar imágenes de Cloudinary");
    }

    return true;
  } catch (error) {
    warn(`No se pudo verificar next.config.ts: ${error.message}`);
    return true;
  }
}

// MAIN
async function main() {
  console.log(`\n${colors.bold}${colors.cyan}╔════════════════════════════════════════════════════╗${colors.reset}`);
  console.log(`${colors.bold}${colors.cyan}║  VERIFICACIÓN COMPLETA DE CLOUDINARY — MI-PYME    ║${colors.reset}`);
  console.log(`${colors.bold}${colors.cyan}╚════════════════════════════════════════════════════╝${colors.reset}`);

  log.info(`Modo: ${VERBOSE ? "verbose" : "normal"}${SKIP_UPLOAD ? " | skip-upload" : ""}`);
  log.info(`Fecha: ${new Date().toISOString()}\n`);

  const envOk = checkEnvVars();
  if (!envOk) {
    log.title("❌ No se puede continuar sin variables de entorno válidas");
    process.exit(1);
  }

  const connectionOk = await checkConnection();
  if (!connectionOk) {
    log.title("❌ No se puede continuar sin conexión a Cloudinary");
    process.exit(1);
  }

  await checkUploadPreset();
  await checkFolder();
  await checkUpload();
  await checkTransformations();
  await checkUsage();
  checkNextConfig();

  log.section("RESUMEN");

  if (hasErrors) {
    console.log(`\n${colors.red}${colors.bold}❌ Hay errores que requieren atención${colors.reset}\n`);
    process.exit(1);
  } else if (hasWarnings) {
    console.log(`\n${colors.yellow}${colors.bold}⚠️ Todo funciona, pero hay advertencias${colors.reset}\n`);
    process.exit(0);
  } else {
    console.log(`\n${colors.green}${colors.bold}✅ Cloudinary configurado correctamente${colors.reset}\n`);
    process.exit(0);
  }
}

main().catch((error) => {
  console.error(`\n${colors.red}Error fatal:${colors.reset}`, error);
  process.exit(1);
});
