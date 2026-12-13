import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import BackButton from '../components/BackButton.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ProductCardSkeleton from '../components/ProductCardSkeleton.jsx';
import PageMeta from '../components/PageMeta.jsx';
import { siteConfig } from '../config/site.config.js';
import { listCategories, listMaterials, listProducts } from '../services/catalog.js';
import '../styles/catalog.css';

const VALID_SORTS = new Set(['recent', 'price_asc', 'price_desc']);

function numericParam(value) {
  if (!value || !/^\d+$/.test(value)) return undefined;
  return Number(value);
}

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  const filters = useMemo(() => {
    const rawSort = searchParams.get('sort');
    return {
      categorySlug: searchParams.get('categoria') || undefined,
      materialId: searchParams.get('material') || undefined,
      priceMin: numericParam(searchParams.get('min')),
      priceMax: numericParam(searchParams.get('max')),
      sort: VALID_SORTS.has(rawSort) ? rawSort : 'recent',
    };
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([
      listProducts(filters),
      listCategories(),
      listMaterials(),
    ]).then(([nextProducts, nextCategories, nextMaterials]) => {
      if (!active) return;
      setProducts(nextProducts);
      setCategories(nextCategories);
      setMaterials(nextMaterials);
      setLoading(false);
    }).catch((loadError) => {
      if (!active) return;
      setError(loadError.message || 'No pudimos cargar el catálogo. Intenta de nuevo.');
      setLoading(false);
    });

    return () => { active = false; };
  }, [filters, reload]);

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  }

  function clearFilters() {
    setSearchParams({}, { replace: true });
  }

  const hasFilters = Boolean(filters.categorySlug || filters.materialId || filters.priceMin !== undefined || filters.priceMax !== undefined || filters.sort !== 'recent');

  return (
    <section className="catalog-page page-section">
      <PageMeta title="Catálogo" description={`Explora las joyas de ${siteConfig.brand.name} por categoría, material y precio.`} />
      <BackButton to="/" />
      <div className="catalog-heading">
        <div><p className="eyebrow">Nuestra selección</p><h1>Catálogo</h1></div>
        <p className="catalog-intro">Piezas para llevar contigo en cada momento.</p>
      </div>

      <div className="catalog-toolbar" aria-label="Filtros del catálogo">
        <label className="catalog-control"><span>Categoría</span>
          <select value={filters.categorySlug || ''} onChange={(event) => updateFilter('categoria', event.target.value)}>
            <option value="">Todas</option>
            {categories.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}
          </select>
        </label>
        <label className="catalog-control"><span>Material</span>
          <select value={filters.materialId || ''} onChange={(event) => updateFilter('material', event.target.value)}>
            <option value="">Todos</option>
            {materials.map((material) => <option key={material.id} value={material.id}>{material.name}</option>)}
          </select>
        </label>
        <label className="catalog-control price-filter"><span>Precio mínimo</span>
          <input type="number" min="0" inputMode="numeric" placeholder="$ 0" value={filters.priceMin ?? ''} onChange={(event) => updateFilter('min', event.target.value)} />
        </label>
        <label className="catalog-control price-filter"><span>Precio máximo</span>
          <input type="number" min="0" inputMode="numeric" placeholder="Sin límite" value={filters.priceMax ?? ''} onChange={(event) => updateFilter('max', event.target.value)} />
        </label>
        <label className="catalog-control sort-control"><span>Ordenar</span>
          <select value={filters.sort} onChange={(event) => updateFilter('sort', event.target.value === 'recent' ? '' : event.target.value)}>
            <option value="recent">Más recientes</option>
            <option value="price_asc">Precio: menor a mayor</option>
            <option value="price_desc">Precio: mayor a menor</option>
          </select>
        </label>
        {hasFilters && <button className="clear-filters" type="button" onClick={clearFilters}>Limpiar filtros</button>}
      </div>

      <p className="catalog-count" aria-live="polite">{loading ? 'Cargando piezas…' : `${products.length} ${products.length === 1 ? 'pieza' : 'piezas'}`}</p>

      {loading && <div className="product-grid" aria-busy="true" aria-label="Cargando catálogo">{Array.from({ length: 8 }, (_, index) => <ProductCardSkeleton key={index} />)}</div>}

      {!loading && error && <div className="catalog-message catalog-error" role="alert"><p>{error}</p><button className="button button-outline" onClick={() => setReload((value) => value + 1)}>Intentar de nuevo</button></div>}

      {!loading && !error && products.length > 0 && <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>}

      {!loading && !error && products.length === 0 && <div className="catalog-message"><h2>No encontramos joyas con esos filtros</h2><p>Prueba con otra categoría, material o rango de precio.</p>{hasFilters && <button className="button button-outline" onClick={clearFilters}>Ver todo el catálogo</button>}</div>}
    </section>
  );
}
