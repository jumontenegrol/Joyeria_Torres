import { useCallback, useEffect, useState } from 'react';
import { listCategories, listMaterials } from '../../services/catalog.js';
import { deleteCategory, deleteMaterial, saveCategory, saveMaterial } from '../../services/adminCatalog.js';
import { siteConfig } from '../../config/site.config.js';

const EMPTY = { name: '', slug: '', sort_order: 0, kind: 'metal', color_hex: siteConfig.theme.colors.gold };

function slugify(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export default function AdminTaxonomyPage({ kind }) {
  const isCategory = kind === 'categories';
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try { setItems(isCategory ? await listCategories() : await listMaterials()); }
    catch (loadError) { setError(loadError.message || 'No pudimos cargar estos datos.'); }
    finally { setLoading(false); }
  }, [isCategory]);

  useEffect(() => { load(); }, [load]);

  function resetForm() { setForm(EMPTY); setEditingId(''); setError(''); }

  function edit(item) {
    setEditingId(item.id);
    setForm(isCategory
      ? { name: item.name, slug: slugify(item.name), sort_order: item.sort_order }
      : { name: item.name, kind: item.kind, color_hex: item.color_hex || siteConfig.theme.colors.gold });
    setError('');
    setNotice('');
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      if (isCategory) await saveCategory(editingId, { ...form, slug: slugify(form.name) });
      else await saveMaterial(editingId, form);
      setNotice(`${isCategory ? 'Categoría' : 'Material'} ${editingId ? 'actualizado' : 'creado'}.`);
      resetForm();
      await load();
    } catch (saveError) { setError(saveError.message || 'No se pudo guardar.'); }
    finally { setSaving(false); }
  }

  async function remove(item) {
    if (!window.confirm(`¿Eliminar “${item.name}”?`)) return;
    setError('');
    try {
      if (isCategory) await deleteCategory(item.id);
      else await deleteMaterial(item.id);
      setNotice(`${isCategory ? 'Categoría' : 'Material'} eliminado.`);
      if (editingId === item.id) resetForm();
      await load();
    } catch (deleteError) {
      setError(deleteError.message || 'No se pudo eliminar. Si está en uso, quítalo primero de los productos relacionados.');
    }
  }

  return (
    <div className="admin-page-content">
      <div className="admin-page-heading"><div><p className="eyebrow">Configuración del catálogo</p><h1>{isCategory ? 'Categorías' : 'Materiales'}</h1><p>{isCategory ? 'Organiza las familias de joyas.' : 'Define los materiales y sus colores para el gráfico.'}</p></div></div>
      {error && <p className="admin-alert admin-alert-error" role="alert">{error}</p>}{notice && <p className="admin-alert admin-alert-success" role="status">{notice}</p>}
      <div className="admin-taxonomy-layout">
        <section className="admin-panel">
          <div className="admin-section-heading"><div><p className="eyebrow">{editingId ? 'Editar' : 'Nuevo'}</p><h2>{editingId ? `Editar ${isCategory ? 'categoría' : 'material'}` : `Agregar ${isCategory ? 'categoría' : 'material'}`}</h2></div></div>
          <form className="admin-form" onSubmit={submit}>
            <label className="admin-field"><span>Nombre *</span><input required maxLength={80} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value, ...(isCategory ? { slug: slugify(event.target.value) } : {}) }))} /></label>
            {isCategory ? <>
              <label className="admin-field"><span>Slug generado</span><input readOnly value={slugify(form.name)} placeholder="Se genera al escribir el nombre" /><small>Se genera automáticamente desde el nombre.</small></label>
              <label className="admin-field"><span>Orden</span><input type="number" step="1" value={form.sort_order} onChange={(event) => setForm((current) => ({ ...current, sort_order: event.target.value }))} /></label>
            </> : <>
              <label className="admin-field"><span>Tipo</span><select value={form.kind} onChange={(event) => setForm((current) => ({ ...current, kind: event.target.value }))}><option value="metal">Metal</option><option value="piedra">Piedra</option><option value="otro">Otro</option></select></label>
              <label className="admin-field admin-color-field"><span>Color para el gráfico</span><div><input type="color" value={form.color_hex} onChange={(event) => setForm((current) => ({ ...current, color_hex: event.target.value }))} /><code>{form.color_hex}</code></div></label>
            </>}
            <div className="admin-form-actions"><button className="admin-button admin-button-primary" disabled={saving}>{saving ? 'Guardando…' : editingId ? 'Guardar cambios' : 'Crear'}</button>{editingId && <button className="admin-button admin-button-secondary" type="button" onClick={resetForm}>Cancelar</button>}</div>
          </form>
        </section>
        <section className="admin-panel">
          <div className="admin-section-heading"><div><p className="eyebrow">Listado</p><h2>{items.length} {isCategory ? 'categorías' : 'materiales'}</h2></div></div>
          {loading ? <p>Cargando…</p> : items.length === 0 ? <div className="admin-empty"><p>Aún no hay registros.</p></div> : <div className="admin-taxonomy-list">{items.map((item) => <article className="admin-taxonomy-item" key={item.id}>
            {!isCategory && <span className="material-color-sample" style={{ backgroundColor: item.color_hex || siteConfig.theme.colors.gold }} aria-hidden="true" />}
            <div><strong>{item.name}</strong><span>{isCategory ? `/${item.slug} · orden ${item.sort_order}` : item.kind}</span></div>
            <div className="admin-row-actions"><button type="button" onClick={() => edit(item)}>Editar</button><button type="button" onClick={() => remove(item)}>Eliminar</button></div>
          </article>)}</div>}
        </section>
      </div>
    </div>
  );
}
