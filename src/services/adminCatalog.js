import { supabase } from '../lib/supabase.js';
import { mapProductRecord } from './catalog.js';

function requireSupabase() {
  if (!supabase) throw new Error('Configura Supabase antes de usar la administración.');
  return supabase;
}

export async function listAdminProducts({ search = '', categoryId = '', status = 'all' } = {}) {
  const client = requireSupabase();
  let query = client.from('products').select('*, categories(*), product_images(*)').order('updated_at', { ascending: false });
  if (categoryId) query = query.eq('category_id', categoryId);
  if (status === 'published') query = query.eq('is_published', true);
  if (status === 'draft') query = query.eq('is_published', false);
  const safeSearch = search.replace(/[,%()\\"']/g, ' ').trim();
  if (safeSearch) query = query.or(`name.ilike.%${safeSearch}%,reference.ilike.%${safeSearch}%,slug.ilike.%${safeSearch}%`);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(mapProductRecord);
}

export async function getAdminProduct(productId) {
  const { data, error } = await requireSupabase().from('products')
    .select('*, categories(*), product_materials(material_id, percentage, detail, materials(*)), product_images(*)')
    .eq('id', productId)
    .single();
  if (error) throw error;
  return mapProductRecord(data);
}

export async function saveProduct(productId, form, materials) {
  const client = requireSupabase();
  const values = {
    slug: form.slug.trim(),
    reference: form.reference.trim(),
    name: form.name.trim(),
    description: form.description.trim() || null,
    price_cop: Number(form.price_cop),
    category_id: form.category_id || null,
    size_label: form.size_label.trim() || null,
    dimensions: form.dimensions.trim() || null,
    weight_grams: form.weight_grams === '' ? null : Number(form.weight_grams),
    main_material_label: form.main_material_label.trim() || null,
    is_published: Boolean(form.is_published),
    is_featured: Boolean(form.is_featured),
  };
  let id = productId;
  if (id) {
    const { error } = await client.from('products').update(values).eq('id', id);
    if (error) throw error;
  } else {
    const { data, error } = await client.from('products').insert(values).select('id').single();
    if (error) throw error;
    id = data.id;
  }

  const { error: deleteError } = await client.from('product_materials').delete().eq('product_id', id);
  if (deleteError) throw deleteError;
  const composition = materials.filter((row) => row.materialId).map((row) => ({
    product_id: id,
    material_id: row.materialId,
    percentage: row.percentage === '' || row.percentage === null ? null : Number(row.percentage),
    detail: row.detail.trim() || null,
  }));
  if (composition.length) {
    const { error: insertError } = await client.from('product_materials').insert(composition);
    if (insertError) throw insertError;
  }
  return id;
}

export async function setProductFlags(productId, changes) {
  const { error } = await requireSupabase().from('products').update(changes).eq('id', productId);
  if (error) throw error;
}

export async function archiveProduct(productId) {
  return setProductFlags(productId, { is_published: false });
}

async function uniqueValue(table, column, base, suffix) {
  const client = requireSupabase();
  let value = `${base}${suffix}`;
  let counter = 2;
  while (true) {
    const { data, error } = await client.from(table).select('id').eq(column, value).maybeSingle();
    if (error) throw error;
    if (!data) return value;
    value = `${base}${suffix}-${counter++}`;
  }
}

export async function duplicateProduct(productId) {
  const client = requireSupabase();
  const original = await getAdminProduct(productId);
  const slug = await uniqueValue('products', 'slug', original.slug, '-copia');
  const reference = await uniqueValue('products', 'reference', original.reference, '-C');
  const values = {
    slug,
    reference,
    name: `${original.name} (copia)`,
    description: original.description,
    price_cop: original.price_cop,
    category_id: original.category_id,
    size_label: original.size_label,
    dimensions: original.dimensions,
    weight_grams: original.weight_grams,
    main_material_label: original.main_material_label,
    is_published: false,
    is_featured: false,
  };
  const { data, error } = await client.from('products').insert(values).select('id').single();
  if (error) throw error;
  const composition = original.materials.filter((material) => material.material_id).map((material) => ({
    product_id: data.id,
    material_id: material.material_id,
    percentage: material.percentage,
    detail: material.detail,
  }));
  if (composition.length) {
    const { error: materialError } = await client.from('product_materials').insert(composition);
    if (materialError) throw materialError;
  }
  return data.id;
}

export async function saveCategory(categoryId, values) {
  const client = requireSupabase();
  const payload = { name: values.name.trim(), slug: values.slug.trim(), sort_order: Number(values.sort_order) || 0 };
  const result = categoryId
    ? await client.from('categories').update(payload).eq('id', categoryId)
    : await client.from('categories').insert(payload);
  if (result.error) throw result.error;
}

export async function deleteCategory(categoryId) {
  const { error } = await requireSupabase().from('categories').delete().eq('id', categoryId);
  if (error) throw error;
}

export async function saveMaterial(materialId, values) {
  const client = requireSupabase();
  const payload = { name: values.name.trim(), kind: values.kind, color_hex: values.color_hex || null };
  const result = materialId
    ? await client.from('materials').update(payload).eq('id', materialId)
    : await client.from('materials').insert(payload);
  if (result.error) throw result.error;
}

export async function deleteMaterial(materialId) {
  const { error } = await requireSupabase().from('materials').delete().eq('id', materialId);
  if (error) throw error;
}
