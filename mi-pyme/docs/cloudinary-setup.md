# Configuración de Cloudinary

## 1. Crear cuenta en Cloudinary

1. Ir a https://cloudinary.com/users/register_free
2. Registrarse (Google, GitHub o email)
3. No requiere tarjeta de crédito

## 2. Obtener credenciales

1. En el Dashboard, copiar:
   - **Cloud Name**
   - **API Key**
   - **API Secret**

## 3. Crear Upload Preset

1. Settings → Upload → Upload Presets → "Add upload preset"
2. **Signing Mode**: Unsigned (para desarrollo) o Signed (para producción)
3. **Folder**: `mi-pyme`
4. **Allowed formats**: jpg, png, webp
5. **Max file size**: 5000000 (5MB)
6. Guardar y copiar el nombre

## 4. Configurar en Vercel

1. Vercel → Project → Settings → Environment Variables
2. Añadir:
   - `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` = (tu cloud name)
   - `CLOUDINARY_API_KEY` = (tu api key)
   - `CLOUDINARY_API_SECRET` = (tu api secret)
   - `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` = (nombre del preset)
3. Marcar **Production**, **Preview** y **Development**
4. Redeploy

## 5. Configurar en local

Añadir a `.env.local`:

```bash
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="tu_cloud_name"
CLOUDINARY_API_KEY="tu_api_key"
CLOUDINARY_API_SECRET="tu_api_secret"
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET="mi-pyme"
```

## 6. Verificar

1. Abrir `/perfil`
2. Intentar subir foto
3. Verificar que la imagen aparece en Cloudinary Dashboard
