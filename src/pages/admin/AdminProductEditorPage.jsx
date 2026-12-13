import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AdminImageManager from '../../components/AdminImageManager.jsx';
import MaterialComposition from '../../components/MaterialComposition.jsx';
import { formatPrice } from '../../lib/format.js';
import { getAdminProduct, saveProduct } from '../../services/adminCatalog.js';
import { listCategories, listMaterials } from '../../services/catalog.js';

const EMPTY_FORM = {
  name: '', slug: '', reference: '', description: '', price_cop: '', category_id: '',
  size_label: '', dimensions: '', weight_grams: '', main_material_label: '',
  is_published: false, is_featured: false,
};
const EMPTY_COMPOSITION = { materialId: '', percentage: '', detail: '' };

function slugify(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export default function AdminProductEditorPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const isNew = !productId;
  const [form, setForm] = useState(EMPTY_FORM);
  const [composition, setComposition] = useState([{ ...EMPTY_COMPOSITION }]);
  const [categories, setCategories] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setForm(EMPTY_FORM);
    setComposition([{ ...EMPTY_COMPOSITION }]);
    setImages([]);
    Promise.all([
      listCategories(),
      listMaterials(),
      isNew ? Promise.resolve(null) : getAdminProduct(productId),
    ]).then(([nextCategories, nextMaterials, product]) => {
      if (!active) return;
      setCategories(nextCategories);
      setMaterials(nextMaterials);
      if (product) {
        setForm({
          name: product.name || '', slug: product.slug || '', reference: product.reference || '',
          description: product.description || '', price_cop: String(product.price_cop ?? ''),
          category_id: product.category_id || '', size_label: product.size_label || '',
          dimensions: product.dimensions || '', weight_grams: product.weight_grams == null ? '' : String(product.weight_grams),
          main_material_label: product.main_material_label || '', is_published: product.is_published,
          is_featured: product.is_featured,
        });
        setComposition(product.materials.length ? product.materials.map((material) => ({
          materialId: material.material_id || material.id || '',
          percentage: material.percentage == null ? '' : String(material.percentage),
          detail: material.detail || '',
        })) : [{ ...EMPTY_COMPOSITION }]);
        setImages(product.images || []);
      }
      setLoading(false);
    }).catch((loadError) => {
      if (active) { setError(loadError.message || 'No pudimos cargar el formulario.'); setLoading(false); }
    });
    return () => { active = false; };
  }, [productId, isNew]);

  const percentageTotal = composition.reduce((sum, row) => sum + (row.percentage === '' ? 0 : Number(row.percentage) || 0), 0);
  const previewMaterials = useMemo(() => composition.filter((row) => row.materialId).map((row) => {
    const material = materials.find((item) => item.id === row.materialId);
    return material ? { ...material, material_id: material.id, percentage: row.percentage === '' ? null : Number(row.percentage), detail: row.detail } : null;
  }).filter(Boolean), [composition, materials]);
  const principalImage = images.find((image) => image.role === 'principal');
  const missingRoles = ['principal', 'hover', 'caja', 'puesta'].filter((role) => !images.some((image) => image.role === role));

  function updateForm(field, value) {
    if (field === 'name') setForm((current) => ({ ...current, name: value, slug: slugify(value) }));
    else setForm((current) => ({ ...current, [field]: value }));
  }

  function updateComposition(index, field, value) {
    setComposition((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, [field]: value } : row));
  }

  async function handleSave(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    if (percentageTotal > 100) { setError('La suma de porcentajes no puede superar el 100 %.'); return; }
    if (!Number.isInteger(Number(form.price_cop)) || Number(form.price_cop) < 0) { setError('El precio debe ser un valor entero en pesos colombianos.'); return; }
    if (!form.slug.trim()) { setError('Escribe un nombre para generar el slug del producto.'); return; }
    setSaving(true);
    try {
      const savedId = await saveProduct(productId, form, composition);
      setNotice('Producto guardado.');
      if (isNew) navigate(`/admin/productos/${savedId}`, { replace: true });
    } catch (saveError) { setError(saveError.message || 'No pudimos guardar el producto.'); }
    finally { setSaving(false); }
  }

  if (loading) return <div className="admin-page-content"><p>Cargando producto…</p></div>;
  if (!isNew && !form.name) return <div className="admin-page-content"><p className="admin-alert admin-alert-error" role="alert">{error || 'No pudimos abrir este producto.'}</p><Link className="admin-button admin-button-secondary" to="/admin/productos">Volver a productos</Link></div>;

  return (
    <div className="admin-page-content admin-editor-page">
      <div className="admin-page-heading"><div><p className="eyebrow">{isNew ? 'Nueva pieza' : 'Editar catálogo'}</p><h1>{form.name || (isNew ? 'Nuevo producto' : 'Editar producto')}</h1><p>Completa la ficha, las fotos y la composición.</p></div><Link className="admin-button admin-button-secondary" to="/admin/productos">← Volver a productos</Link></div>
      {error && <p className="admin-alert admin-alert-error" role="alert">{error}</p>}{notice && <p className="admin-alert admin-alert-success" role="status">{notice}</p>}

      <form className="admin-product-form" onSubmit={handleSave}>
        <section className="admin-panel">
          <div className="admin-section-heading"><div><p className="eyebrow">Información básica</p><h2>Ficha del producto</h2></div></div>
          <div className="admin-form-grid">
            <label className="admin-field"><span>Nombre *</span><input required maxLength={120} value={form.name} onChange={(event) => updateForm('name', event.target.value)} /></label>
            <label className="admin-field"><span>Referencia única *</span><input required maxLength={60} value={form.reference} onChange={(event) => updateForm('reference', event.target.value)} /></label>
            <label className="admin-field"><span>URL del producto</span><input readOnly value={form.slug} placeholder="Se genera al escribir el nombre" /><small>Se genera automáticamente desde el nombre.</small></label>
            <label className="admin-field"><span>Precio (COP) *</span><input required type="number" min="0" step="1" inputMode="numeric" value={form.price_cop} onChange={(event) => updateForm('price_cop', event.target.value)} /></label>
            <label className="admin-field"><span>Categoría</span><select value={form.category_id} onChange={(event) => updateForm('category_id', event.target.value)}><option value="">Sin categoría</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
            <label className="admin-field"><span>Material principal</span><input maxLength={80} placeholder="Ej. Plata 925" value={form.main_material_label} onChange={(event) => updateForm('main_material_label', event.target.value)} /></label>
            <label className="admin-field"><span>Talla o medida</span><input maxLength={80} value={form.size_label} onChange={(event) => updateForm('size_label', event.target.value)} /></label>
            <label className="admin-field"><span>Dimensiones</span><input maxLength={120} value={form.dimensions} onChange={(event) => updateForm('dimensions', event.target.value)} /></label>
            <label className="admin-field"><span>Peso (g)</span><input type="number" min="0" step="0.001" value={form.weight_grams} onChange={(event) => updateForm('weight_grams', event.target.value)} /></label>
            <label className="admin-field admin-field-wide"><span>Descripción</span><textarea rows="4" maxLength={1000} value={form.description} onChange={(event) => updateForm('description', event.target.value)} /></label>
          </div>
          <div className="admin-checkbox-row">
            <label><input type="checkbox" checked={form.is_published} onChange={(event) => updateForm('is_published', event.target.checked)} /><span>Publicado</span></label>
            <label><input type="checkbox" checked={form.is_featured} onChange={(event) => updateForm('is_featured', event.target.checked)} /><span>Destacado en “Lo nuevo”</span></label>
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-section-heading"><div><p className="eyebrow">Metales y piedras</p><h2>Composición de materiales</h2></div><strong className={percentageTotal > 100 ? 'composition-total is-invalid' : 'composition-total'}>{percentageTotal.toLocaleString('es-CO')} %</strong></div>
          {composition.map((row, index) => {
            const usedByOther = new Set(composition.filter((_, rowIndex) => rowIndex !== index).map((item) => item.materialId));
            return <div className="admin-composition-row" key={index}>
              <label className="admin-field"><span>Material</span><select value={row.materialId} onChange={(event) => updateComposition(index, 'materialId', event.target.value)}><option value="">Seleccionar</option>{materials.map((material) => <option key={material.id} value={material.id} disabled={usedByOther.has(material.id)}>{material.name}</option>)}</select></label>
              <label className="admin-field"><span>Porcentaje</span><input type="number" min="0" max="100" step="0.01" value={row.percentage} onChange={(event) => updateComposition(index, 'percentage', event.target.value)} placeholder="Opcional para piedras" /></label>
              <label className="admin-field"><span>Detalle</span><input value={row.detail} onChange={(event) => updateComposition(index, 'detail', event.target.value)} placeholder="Ej. 0.25 ct · 3 piedras de 2 mm" /></label>
              <button className="admin-icon-button" type="button" aria-label="Quitar material" disabled={composition.length === 1} onClick={() => setComposition((current) => current.filter((_, i) => i !== index))}>×</button>
            </div>;
          })}
          <button className="admin-button admin-button-secondary" type="button" onClick={() => setComposition((current) => [...current, { ...EMPTY_COMPOSITION }])}>+ Agregar material</button>
          {percentageTotal > 100 && <p className="admin-field-error" role="alert">La suma supera el 100 %.</p>}
          <div className="admin-composition-preview"><p className="eyebrow">Vista previa de composición</p><MaterialComposition materials={previewMaterials} idPrefix="editor-composition" /></div>
        </section>

        {productId && <AdminImageManager productId={productId} productName={form.name} images={images} setImages={setImages} />}
        {!productId && <div className="admin-image-first-note">Guarda primero el producto para asignarle sus fotos.</div>}

        <section className="admin-panel admin-preview-panel">
          <div className="admin-section-heading"><div><p className="eyebrow">Revisión antes de publicar</p><h2>Vista previa del producto</h2></div></div>
          <div className="admin-product-preview">
            <img src={principalImage?.url || '/assets/placeholders/jewelry.svg'} alt={principalImage?.alt || `Vista previa de ${form.name || 'la joya'}`} />
            <div><p className="eyebrow">{categories.find((category) => category.id === form.category_id)?.name || 'Categoría'}</p><h3>{form.name || 'Nombre de la pieza'}</h3><p className="preview-reference">{form.reference || 'Referencia'}</p><strong>{formatPrice(Number(form.price_cop) || 0)}</strong><p>{form.size_label || form.dimensions || form.main_material_label || 'Medida y material aparecerán aquí'}</p><MaterialComposition materials={previewMaterials} idPrefix="product-preview" /></div>
          </div>
          <p className="admin-checklist-title">Checklist de imágenes</p>
          <ul className="admin-photo-checklist">{['principal', 'hover', 'caja', 'puesta'].map((role) => <li key={role} className={images.some((image) => image.role === role) ? 'is-complete' : ''}><span aria-hidden="true">{images.some((image) => image.role === role) ? '✓' : '○'}</span>{role === 'caja' ? 'En caja' : role[0].toUpperCase() + role.slice(1)}</li>)}</ul>
          {missingRoles.length > 0 && <p className="admin-form-hint">Pendientes: {missingRoles.map((role) => role === 'caja' ? 'en caja' : role).join(', ')}. Puedes guardar como borrador mientras reúnes las fotos.</p>}
        </section>
        <div className="admin-form-actions"><Link className="admin-button admin-button-secondary" to="/admin/productos">Cancelar</Link><button className="admin-button admin-button-primary" type="submit" disabled={saving || percentageTotal > 100}>{saving ? 'Guardando…' : form.is_published ? 'Guardar y publicar' : 'Guardar borrador'}</button></div>
      </form>
    </div>
  );
}
