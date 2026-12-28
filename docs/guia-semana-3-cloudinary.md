# Guía Semana 3 — Fotografía Optimizada en Cloudinary ($0 USD)

Esta guía acompaña el **Paso 3.1 y Paso 3.2** de la Hoja de Ruta para almacenar las fotografías de productos en **Cloudinary (Plan Free, sin tarjeta de crédito)** manteniendo consumo mínimo gracias a la compresión automática en el navegador (`< 200 KB`).

---

## Paso 3.1 — Crear cuenta y configurar un *Unsigned Upload Preset*

1. Crea una cuenta gratuita en [cloudinary.com](https://cloudinary.com/) (Plan Free — sin tarjeta).
2. En el panel principal (**Dashboard**), copia tu **Cloud Name** (ej. `dxyz123abc`).
3. Ve a **Settings (⚙️) → Upload → Upload presets → Add upload preset**:
   - **Upload preset name:** `finca_villa_bonita_unsigned` (o el nombre que elijas).
   - **Signing Mode:** selecciona **Unsigned**.
   - **Folder:** `finca-villa-bonita/productos`.
   - **Allowed formats** (en *Upload Control*): `jpg,png,webp,avif`.
   - **Incoming Transformation (opcional recomendado):** ancho máximo `1200` px, modo `Limit`, calidad `Auto`.
4. Haz clic en **Save**.

---

## Paso 3.2 — Conectar las variables de entorno (`.env` y Vercel)

Agrega estas dos variables a tu archivo `.env` local y en **Vercel → Settings → Environment Variables**:

```env
VITE_CLOUDINARY_CLOUD_NAME=tu_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=finca_villa_bonita_unsigned
```

### Cómo funciona la optimización automática integrada
1. Cuando el administrador selecciona una foto desde celular o computadora (aunque pese 3–8 MB), la app la redimensiona y comprime **en el navegador** a **menos de 200 KB** antes de enviarla, mostrando vista previa e indicador de progreso.
2. Si Cloudinary está configurado en `.env`, sube la versión comprimida a `finca-villa-bonita/productos` y guarda la URL con transformación automática `f_auto,q_auto,w_1200,c_limit` (sirve WebP ligero en celulares).
3. Si Cloudinary aún no está configurado en `.env`, guarda la imagen comprimida directamente para permitir pruebas inmediatas sin bloqueos.
