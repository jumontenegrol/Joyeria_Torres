import { isSupabaseConfigured, supabase } from '../lib/supabase.js';

const IMAGE_BUCKET = 'product-images';
const PLACEHOLDER_IMAGE = '/assets/placeholders/jewelry.svg';

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env o .env.local y reinicia npm run dev.');
  }
  return supabase;
}

function resolveImage(storagePath) {
  if (!storagePath || storagePath.startsWith('placeholder://')) {
    return { url: PLACEHOLDER_IMAGE, srcSet: [400, 800, 1200].map((width) => `${PLACEHOLDER_IMAGE} ${width}w`).join(', ') };
  }
  const storage = supabase.storage.from(IMAGE_BUCKET);
  const url = storage.getPublicUrl(storagePath).data.publicUrl;
  const srcSet = [400, 800, 1200]
    .map((width) => `${storage.getPublicUrl(storagePath, { transform: { width, quality: 82 } }).data.publicUrl} ${width}w`)
    .join(', ');
  return { url, srcSet };
}

export function mapProductRecord(product) {
  const images = (product.product_images || []).map((image) => ({
    ...image,
    ...resolveImage(image.storage_path),
  })).sort((a, b) => a.sort_order - b.sort_order);
  const imagesByRole = images.reduce((groups, image) => {
    (groups[image.role] ||= []).push(image);
    return groups;
  }, {});

  return {
    ...product,
    category: product.categories || null,
    materials: (product.product_materials || []).map((row) => ({ ...row.materials, material_id: row.material_id, percentage: row.percentage, detail: row.detail })),
    images,
    imagesByRole,
  };
}

/**
 * Lista productos públicos y aplica filtros de catálogo.
 * @param {{categoryId?: string, categorySlug?: string, materialId?: string, priceMin?: number, priceMax?: number, sort?: 'recent'|'price_asc'|'price_desc', featuredOnly?: boolean, limit?: number, includeDrafts?: boolean}} [filters]
 */
export async function listProducts(filters = {}) {
  const client = requireSupabase();
  const materialJoin = filters.materialId ? 'product_materials!inner(material_id, percentage, detail, materials(*))' : 'product_materials(percentage, detail, materials(*))';
  const categoryJoin = filters.categorySlug ? 'categories!inner(*)' : 'categories(*)';
  let query = client
    .from('products')
    .select(`*, ${categoryJoin}, ${materialJoin}, product_images(*)`);

  if (!filters.includeDrafts) query = query.eq('is_published', true);
  if (filters.categoryId) query = query.eq('category_id', filters.categoryId);
  if (filters.categorySlug) query = query.eq('categories.slug', filters.categorySlug);
  if (filters.materialId) query = query.eq('product_materials.material_id', filters.materialId);
  if (filters.featuredOnly) query = query.eq('is_featured', true);
  if (Number.isFinite(filters.priceMin)) query = query.gte('price_cop', filters.priceMin);
  if (Number.isFinite(filters.priceMax)) query = query.lte('price_cop', filters.priceMax);

  if (filters.sort === 'price_asc') query = query.order('price_cop', { ascending: true });
  else if (filters.sort === 'price_desc') query = query.order('price_cop', { ascending: false });
  else query = query.order('created_at', { ascending: false });
  if (Number.isInteger(filters.limit) && filters.limit > 0) query = query.limit(filters.limit);

  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(mapProductRecord);
}

/** @param {string} slug */
export async function getProductBySlug(slug) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .select('*, categories(*), product_materials(percentage, detail, materials(*)), product_images(*)')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();
  if (error) throw error;
  return data ? mapProductRecord(data) : null;
}

export async function listCategories() {
  const client = requireSupabase();
  const { data, error } = await client.from('categories').select('*').order('sort_order').order('name');
  if (error) throw error;
  return data || [];
}

export async function listMaterials() {
  const client = requireSupabase();
  const { data, error } = await client.from('materials').select('*').order('kind').order('name');
  if (error) throw error;
  return data || [];
}
