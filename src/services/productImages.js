import { supabase } from '../lib/supabase.js';

const BUCKET = 'product-images';
const MAX_SIDE = 2000;
const MAX_BYTES = 400 * 1024;

function requireSupabase() {
  if (!supabase) throw new Error('Configura Supabase antes de subir imágenes.');
  return supabase;
}

function loadBitmap(file) {
  if ('createImageBitmap' in window) return createImageBitmap(file);
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.onload = () => { URL.revokeObjectURL(objectUrl); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(objectUrl); reject(new Error('No pudimos leer esta imagen.')); };
    image.src = objectUrl;
  });
}

function canvasBlob(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('El navegador no pudo comprimir la imagen.')), 'image/webp', quality);
  });
}

async function compressImage(file) {
  if (!file.type.startsWith('image/')) throw new Error('Selecciona un archivo de imagen.');
  const bitmap = await loadBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No está disponible el procesamiento de imágenes en este navegador.');
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  let blob;
  for (const quality of [0.82, 0.74, 0.66, 0.58]) {
    blob = await canvasBlob(canvas, quality);
    if (blob.type !== 'image/webp') throw new Error('Este navegador no permite guardar imágenes WebP.');
    if (blob.size <= MAX_BYTES) break;
  }
  const compressed = new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.webp`, { type: 'image/webp', lastModified: Date.now() });
  return { file: compressed, width, height, qualitySize: blob.size };
}

async function removeStoragePath(path) {
  if (!path || path.startsWith('placeholder://')) return;
  const { error } = await requireSupabase().storage.from(BUCKET).remove([path]);
  if (error) throw error;
}

export async function uploadProductImage({ productId, productName, role, file, existingImage = null, sortOrder = 0 }) {
  const client = requireSupabase();
  const compressed = await compressImage(file);
  const storagePath = `products/${productId}/${role}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.webp`;
  const { error: uploadError } = await client.storage.from(BUCKET).upload(storagePath, compressed.file, {
    contentType: 'image/webp',
    cacheControl: '31536000',
    upsert: false,
  });
  if (uploadError) throw uploadError;

  const imageValues = {
    product_id: productId,
    role,
    storage_path: storagePath,
    alt: `${productName} ${role === 'principal' ? '' : role}`.trim(),
    sort_order: sortOrder,
    width: compressed.width,
    height: compressed.height,
  };
  let result;
  if (existingImage) {
    result = await client.from('product_images').update(imageValues).eq('id', existingImage.id).select('*').single();
  } else {
    result = await client.from('product_images').insert(imageValues).select('*').single();
  }
  if (result.error) {
    await removeStoragePath(storagePath).catch(() => {});
    throw result.error;
  }

  if (existingImage?.storage_path && existingImage.storage_path !== storagePath) {
    await removeStoragePath(existingImage.storage_path).catch(() => {});
  }
  const publicUrl = client.storage.from(BUCKET).getPublicUrl(storagePath).data.publicUrl;
  return { ...result.data, url: publicUrl, srcSet: [400, 800, 1200].map((size) => `${client.storage.from(BUCKET).getPublicUrl(storagePath, { transform: { width: size, quality: 82 } }).data.publicUrl} ${size}w`).join(', '), compressedBytes: compressed.qualitySize };
}

export async function deleteProductImage(image) {
  const client = requireSupabase();
  if (image.storage_path && !image.storage_path.startsWith('placeholder://')) {
    await removeStoragePath(image.storage_path);
  }
  const { error } = await client.from('product_images').delete().eq('id', image.id);
  if (error) throw error;
}

export async function reorderExtraImages(images) {
  const client = requireSupabase();
  const updates = images.map((image, index) => client.from('product_images').update({ sort_order: index }).eq('id', image.id));
  const results = await Promise.all(updates);
  const error = results.find((result) => result.error)?.error;
  if (error) throw error;
}
