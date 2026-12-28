import { cloudinaryConfig, isCloudinaryConfigured } from './config';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const MAX_INPUT_BYTES = 15 * 1024 * 1024; // 15 MB
const TARGET_MAX_BYTES = 200 * 1024; // 200 KB

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('No se pudo leer la imagen seleccionada.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('No se pudo procesar la imagen.'));
          return;
        }
        resolve(blob);
      },
      type,
      quality
    );
  });
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = () =>
      reject(new Error('No se pudo convertir la imagen optimizada.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Inserta transformación automática f_auto,q_auto,w_1200,c_limit en URLs de Cloudinary
 * para servir WebP/AVIF liviano en móviles (Paso 3.1).
 */
export function optimizeCloudinaryUrl(url) {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }
  if (url.includes('/upload/f_auto')) return url;
  return url.replace('/upload/', '/upload/f_auto,q_auto,w_1200,c_limit/');
}

/**
 * Comprime una imagen en el navegador a <= 200 KB y máximo 1200 px (Paso 3.2).
 */
async function compressImage(file, maxDimension = 1200, onProgress) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Formato no compatible. Usa una imagen JPG, PNG o WebP.');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('La imagen supera los 15 MB permitidos.');
  }

  onProgress?.(15, 'Leyendo fotografía...');
  const img = await loadImageFromFile(file);
  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;

  if (width > maxDimension || height > maxDimension) {
    const ratio = Math.min(maxDimension / width, maxDimension / height);
    width = Math.max(1, Math.round(width * ratio));
    height = Math.max(1, Math.round(height * ratio));
  }

  onProgress?.(40, 'Redimensionando y comprimiendo (< 200 KB)...');
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const outputMime = 'image/jpeg';
  let quality = 0.84;
  let blob = await canvasToBlob(canvas, outputMime, quality);

  while (blob.size > TARGET_MAX_BYTES && quality > 0.45) {
    quality = Number((quality - 0.1).toFixed(2));
    blob = await canvasToBlob(canvas, outputMime, quality);
  }

  if (blob.size > TARGET_MAX_BYTES) {
    const scale = 0.75;
    canvas.width = Math.max(320, Math.round(width * scale));
    canvas.height = Math.max(320, Math.round(height * scale));
    const ctx2 = canvas.getContext('2d');
    ctx2.fillStyle = '#FFFFFF';
    ctx2.fillRect(0, 0, canvas.width, canvas.height);
    ctx2.drawImage(img, 0, 0, canvas.width, canvas.height);
    blob = await canvasToBlob(canvas, outputMime, 0.72);
  }

  onProgress?.(65, 'Imagen optimizada lista...');
  return blob;
}

function uploadBlobToCloudinary(blob, onProgress) {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', blob, 'producto-finca-villa-bonita.jpg');
    formData.append('upload_preset', cloudinaryConfig.uploadPreset);
    formData.append('folder', 'finca-villa-bonita/productos');

    const xhr = new XMLHttpRequest();
    xhr.open(
      'POST',
      `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/image/upload`
    );

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const ratio = event.loaded / event.total;
        const pct = Math.min(98, Math.round(65 + ratio * 33));
        onProgress?.(pct, 'Subiendo foto optimizada a Cloudinary...');
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          resolve(optimizeCloudinaryUrl(data.secure_url));
        } catch {
          reject(new Error('Respuesta inválida de Cloudinary.'));
        }
      } else {
        reject(
          new Error(
            'No se pudo subir la imagen a Cloudinary. Verifica tu Upload Preset sin firma en .env.'
          )
        );
      }
    };

    xhr.onerror = () => {
      reject(
        new Error('Error de red al conectar con Cloudinary. Verifica tu conexión.')
      );
    };

    xhr.send(formData);
  });
}

/**
 * Optimiza y sube una foto de producto con indicador de progreso (Pasos 3.1 y 3.2).
 */
export async function uploadProductImage(
  file,
  { maxDimension = 1200, onProgress } = {}
) {
  const originalSizeKB = Math.max(1, Math.round(file.size / 1024));
  const compressedBlob = await compressImage(file, maxDimension, onProgress);
  const sizeKB = Math.max(1, Math.round(compressedBlob.size / 1024));

  if (isCloudinaryConfigured) {
    onProgress?.(70, 'Conectando con Cloudinary...');
    const secureUrl = await uploadBlobToCloudinary(compressedBlob, onProgress);
    onProgress?.(100, 'Foto subida y optimizada');
    return {
      url: secureUrl,
      sizeKB,
      originalSizeKB,
      provider: 'cloudinary',
    };
  }

  onProgress?.(85, 'Preparando vista previa...');
  const dataUrl = await blobToDataUrl(compressedBlob);
  onProgress?.(100, 'Foto optimizada lista');
  return {
    url: dataUrl,
    sizeKB,
    originalSizeKB,
    provider: 'local',
  };
}
