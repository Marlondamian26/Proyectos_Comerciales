import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function main() {
  console.log("🔍 Verificando Cloudinary...\n");

  // 1. Verificar variables
  const vars = {
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
    uploadPreset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET,
  };

  let allOk = true;
  for (const [key, value] of Object.entries(vars)) {
    console.log(`${value ? "✅" : "❌"} ${key}: ${value ? "configurado" : "FALTA"}`);
    if (!value) allOk = false;
  }

  if (!vars.cloudName || !vars.apiKey || !vars.apiSecret) {
    console.error("\n❌ Faltan variables de entorno");
    process.exit(1);
  }

  // 2. Verificar conexión a Cloudinary
  try {
    const result = await cloudinary.api.ping();
    console.log(`\n✅ Conexión OK: ${result.status}`);
  } catch (error) {
    console.error(`\n❌ Error de conexión: ${error.message}`);
    process.exit(1);
  }

  // 3. Verificar preset
  if (vars.uploadPreset) {
    try {
      const presets = await cloudinary.api.upload_presets();
      const preset = presets.presets?.find((p) => p.name === vars.uploadPreset);
      if (preset) {
        console.log(`✅ Preset "${vars.uploadPreset}" existe`);
        console.log(`   Signing mode: ${preset.unsigned ? "Unsigned" : "Signed"}`);
        console.log(`   Folder: ${preset.folder || "no definida"}`);
      } else {
        console.warn(`⚠️ Preset "${vars.uploadPreset}" no encontrado`);
      }
    } catch (error) {
      console.warn(`⚠️ No se pudo verificar preset: ${error.message}`);
    }
  }

  console.log("\n✅ Verificación completada");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
