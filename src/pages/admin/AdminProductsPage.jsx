import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatPrice } from '../../lib/format.js';
import { listAdminProducts, archiveProduct, duplicateProduct, setProductFlags } from '../../services/adminCatalog.js';
import { listCategories } from '../../services/catalog.js';

export default function AdminProductsPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [nextProducts, nextCategories] = await Promise.all([
        listAdminProducts({ search, categoryId, status }),
        listCategories(),
      ]);
      setProducts(nextProducts);
      setCategories(nextCategories);
    } catch (loadError) {
      setError(loadError.message || 'No pudimos cargar los productos.');
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, status]);

  useEffect(() => { load(); }, [load]);

  async function toggle(product, field) {
    setBusyId(product.id);
    setNotice('');
    try {
      await setProductFlags(product.id, { [field]: !product[field] });
      await load();
    } catch (actionError) { setError(actionError.message || 'No se pudo actualizar el producto.'); }
    finally { setBusyId(''); }
  }

  async function duplicate(product) {
    setBusyId(product.id);
    setError('');
    try {
      const id = await duplicateProduct(product.id);
      navigate(`/admin/productos/${id}`);
    } catch (actionError) { setError(actionError.message || 'No se pudo duplicar el producto.'); }
    finally { setBusyId(''); }
  }

  async function archive(product) {
    const accepted = window.confirm(`¿Archivar “${product.name}”? Dejará de estar publicado y quedará como borrador.`);
    if (!accepted) return;
    setBusyId(product.id);
    setError('');
    try {
      await archiveProduct(product.id);
      setNotice(`${product.name} quedó como borrador.`);
      await load();
    } catch (actionError) { setError(actionError.message || 'No se pudo archivar el producto.'); }
    finally { setBusyId(''); }
  }

  return (
    <div className="admin-page-content">
      <div className="admin-page-heading"><div><p className="eyebrow">Gestión de tienda</p><h1>Productos</h1><p>Administra el catálogo y el estado de publicación.</p></div><Link className="admin-button admin-button-primary" to="/admin/productos/nuevo">+ Nuevo producto</Link></div>
      {error && <p className="admin-alert admin-alert-error" role="alert">{error}</p>}
      {notice && <p className="admin-alert admin-alert-success" role="status">{notice}</p>}
      <div className="admin-filters">
        <label className="admin-field"><span>Buscar</span><input type="search" placeholder="Nombre, referencia o slug" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <label className="admin-field"><span>Categoría</span><select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}><option value="">Todas</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <label className="admin-field"><span>Estado</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">Todos</option><option value="published">Publicado</option><option value="draft">Borrador</option></select></label>
      </div>
      <p className="admin-result-count">{loading ? 'Cargando productos…' : `${products.length} ${products.length === 1 ? 'producto' : 'productos'}`}</p>
      {loading ? <div className="admin-loading-rows">{Array.from({ length: 4 }, (_, i) => <div key={i} />)}</div>
        : products.length === 0 ? <div className="admin-empty"><h2>No hay productos con estos filtros</h2><p>Crea una pieza nueva o cambia los filtros de búsqueda.</p></div>
          : <div className="admin-product-list">{products.map((product) => {
            const mainImage = product.imagesByRole.principal?.[0];
            const missingPhotos = ['principal', 'hover', 'caja', 'puesta'].filter((role) => !product.imagesByRole[role]?.length);
            return <article className="admin-product-row" key={product.id}>
              <img className="admin-product-thumb" src={mainImage?.url || '/assets/placeholders/jewelry.svg'} alt="" aria-hidden="true" />
              <div className="admin-product-main"><strong>{product.name}</strong><span>{product.reference} · {product.category?.name || 'Sin categoría'}</span><small>{formatPrice(product.price_cop)}</small><small className={missingPhotos.length ? 'admin-photo-status pending' : 'admin-photo-status'}>{missingPhotos.length ? `Fotos pendientes: ${missingPhotos.join(', ')}` : 'Checklist de fotos completo'}</small></div>
              <label className="admin-switch"><input type="checkbox" checked={product.is_published} disabled={busyId === product.id} onChange={() => toggle(product, 'is_published')} /><span>Publicado</span></label>
              <label className="admin-switch"><input type="checkbox" checked={product.is_featured} disabled={busyId === product.id} onChange={() => toggle(product, 'is_featured')} /><span>Destacado</span></label>
              <div className="admin-row-actions"><Link to={`/admin/productos/${product.id}`}>Editar</Link><button type="button" disabled={busyId === product.id} onClick={() => duplicate(product)}>Duplicar</button><button type="button" disabled={busyId === product.id} onClick={() => archive(product)}>Archivar</button></div>
            </article>;
          })}</div>}
    </div>
  );
}
