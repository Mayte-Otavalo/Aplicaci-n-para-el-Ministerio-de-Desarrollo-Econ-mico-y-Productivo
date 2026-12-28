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
 * Comprime una imagen en el navegador a <= 200 KB y máximo 1000 px.
 */
async function compressImage(file, maxDimension = 1000) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Formato no compatible. Usa una imagen JPG, PNG o WebP.');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('La imagen supera los 15 MB permitidos.');
  }

  const img = await loadImageFromFile(file);
  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;

  if (width > maxDimension || height > maxDimension) {
    const ratio = Math.min(maxDimension / width, maxDimension / height);
    width = Math.max(1, Math.round(width * ratio));
    height = Math.max(1, Math.round(height * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  // Intentar WebP primero y JPEG como respaldo si es necesario
  const outputMime = 'image/jpeg';
  let quality = 0.84;
  let blob = await canvasToBlob(canvas, outputMime, quality);

  while (blob.size > TARGET_MAX_BYTES && quality > 0.45) {
    quality = Number((quality - 0.1).toFixed(2));
    blob = await canvasToBlob(canvas, outputMime, quality);
  }

  // Si aún supera 200 KB, reducir ligeramente dimensiones
  if (blob.size > TARGET_MAX_BYTES) {
    const scale = 0.75;
    canvas.width = Math.max(300, Math.round(width * scale));
    canvas.height = Math.max(300, Math.round(height * scale));
    const ctx2 = canvas.getContext('2d');
    ctx2.fillStyle = '#FFFFFF';
    ctx2.fillRect(0, 0, canvas.width, canvas.height);
    ctx2.drawImage(img, 0, 0, canvas.width, canvas.height);
    blob = await canvasToBlob(canvas, outputMime, 0.72);
  }

  return blob;
}

/**
 * Optimiza y sube una foto de producto (Cloudinary si está configurado, o Data URL optimizada).
 */
export async function uploadProductImage(file, { maxDimension = 1000 } = {}) {
  const originalSizeKB = Math.max(1, Math.round(file.size / 1024));
  const compressedBlob = await compressImage(file, maxDimension);
  const sizeKB = Math.max(1, Math.round(compressedBlob.size / 1024));

  if (isCloudinaryConfigured) {
    const formData = new FormData();
    formData.append('file', compressedBlob, 'producto.jpg');
    formData.append('upload_preset', cloudinaryConfig.uploadPreset);
    formData.append('folder', 'finca-villa-bonita');

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error(
        'No se pudo subir la imagen a Cloudinary. Verifica tu Upload Preset en .env.'
      );
    }

    const data = await response.json();
    return {
      url: data.secure_url,
      sizeKB,
      originalSizeKB,
      provider: 'cloudinary',
    };
  }

  const dataUrl = await blobToDataUrl(compressedBlob);
  return {
    url: dataUrl,
    sizeKB,
    originalSizeKB,
    provider: 'local',
  };
}
