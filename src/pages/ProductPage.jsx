import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import MaterialComposition from '../components/MaterialComposition.jsx';
import BackButton from '../components/BackButton.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ProductGallery from '../components/ProductGallery.jsx';
import { siteConfig } from '../config/site.config.js';
import { formatPrice } from '../lib/format.js';
import { buildWhatsAppUrl } from '../lib/whatsapp.js';
import { getProductBySlug, listProducts } from '../services/catalog.js';
import '../styles/catalog.css';
import '../styles/product.css';

function setProductMeta(product) {
  const title = `${product.name} | ${siteConfig.brand.name}`;
  const description = product.description || siteConfig.seo.description;
  const image = product.imagesByRole.principal?.[0]?.url || product.images?.[0]?.url || '';
  const productUrl = `${window.location.origin}/producto/${product.slug}`;
  const entries = [
    ['name', 'description', description],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:type', 'product'],
    ['property', 'og:image', image],
  ];
  const previous = entries.map(([attribute, name, content]) => {
    let element = document.querySelector(`meta[${attribute}="${name}"]`);
    const existed = Boolean(element);
    if (!element) {
      element = document.createElement('meta');
      element.setAttribute(attribute, name);
      document.head.appendChild(element);
    }
    const oldContent = element.getAttribute('content');
    element.setAttribute('content', content);
    return { element, existed, oldContent };
  });
  const oldTitle = document.title;
  document.title = title;
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description,
    sku: product.reference,
    image: image ? [new URL(image, window.location.origin).href] : undefined,
    brand: { '@type': 'Brand', name: siteConfig.brand.name },
    category: product.category?.name,
    material: product.main_material_label,
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: siteConfig.currency.code,
      price: product.price_cop,
    },
  };
  const structuredElement = document.createElement('script');
  structuredElement.type = 'application/ld+json';
  structuredElement.id = 'product-structured-data';
  structuredElement.textContent = JSON.stringify(structuredData).replace(/</g, '\\u003c');
  document.head.appendChild(structuredElement);
  return () => {
    document.title = oldTitle;
    previous.forEach(({ element, existed, oldContent }) => {
      if (existed) element.setAttribute('content', oldContent || '');
      else element.remove();
    });
    structuredElement.remove();
  };
}

function ProductDetails({ product, similarProducts, isModal, onClose }) {
  const whatsappUrl = buildWhatsAppUrl(product, 'interes');
  return (
    <div className={`product-detail ${isModal ? 'product-detail-modal-content' : ''}`}>
      {isModal && <button className="product-modal-close" type="button" onClick={onClose} aria-label="Cerrar ficha">×</button>}
      <BackButton to="/catalogo" />
      <nav className="product-breadcrumb" aria-label="Ruta de navegación">
        <Link to="/">Inicio</Link><span aria-hidden="true">/</span><Link to="/catalogo">Catálogo</Link><span aria-hidden="true">/</span><span aria-current="page">{product.name}</span>
      </nav>
      <div className="product-detail-layout">
        <ProductGallery product={product} />
        <div className="product-information">
          <p className="eyebrow">{product.category?.name || siteConfig.brand.name}</p>
          <h1>{product.name}</h1>
          <p className="product-reference">Referencia {product.reference}</p>
          <p className="product-detail-price">{formatPrice(product.price_cop)}</p>
          {product.description && <p className="product-description">{product.description}</p>}
          <dl className="product-specs">
            {product.main_material_label && <div><dt>Material principal</dt><dd>{product.main_material_label}</dd></div>}
            {product.size_label && <div><dt>Talla / medida</dt><dd>{product.size_label}</dd></div>}
            {product.dimensions && <div><dt>Dimensiones</dt><dd>{product.dimensions}</dd></div>}
            {product.weight_grams !== null && product.weight_grams !== undefined && <div><dt>Peso aproximado</dt><dd>{new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(product.weight_grams)} g</dd></div>}
          </dl>
          <a className="button button-primary product-interest-button" href={whatsappUrl} target="_blank" rel="noreferrer">Me interesa <span aria-hidden="true">↗</span></a>
          <p className="product-whatsapp-note">Te atenderemos por WhatsApp para resolver tus dudas.</p>
          <MaterialComposition materials={product.materials} />
        </div>
      </div>
      {similarProducts.length > 0 && <section className="similar-products" aria-labelledby="similar-title">
        <div className="similar-heading"><p className="eyebrow">Completa tu selección</p><h2 id="similar-title">También te puede gustar</h2></div>
        <div className="product-grid">{similarProducts.map((item) => <ProductCard key={item.id} product={item} />)}</div>
      </section>}
    </div>
  );
}

export default function ProductPage({ isModal = false, onClose }) {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const dialogRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setProduct(null);
    setSimilarProducts([]);
    setError('');

    getProductBySlug(slug).then(async (result) => {
      if (!active) return;
      if (!result) {
        setError('No encontramos esta joya. Puede que ya no esté disponible.');
        setLoading(false);
        return;
      }
      setProduct(result);
      setLoading(false);
      if (result.category_id) {
        try {
          const related = await listProducts({ categoryId: result.category_id });
          if (active) setSimilarProducts(related.filter((item) => item.id !== result.id).slice(0, 4));
        } catch {
          // La ficha sigue disponible aunque no se pueda cargar la selección relacionada.
        }
      }
    }).catch((loadError) => {
      if (!active) return;
      setError(loadError.message || 'No pudimos cargar esta joya. Intenta de nuevo.');
      setLoading(false);
    });

    return () => { active = false; };
  }, [slug]);

  useEffect(() => {
    if (!product) return undefined;
    return setProductMeta(product);
  }, [product]);

  useEffect(() => {
    if (!isModal) return undefined;
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    function handleEscape(event) {
      if (event.key === 'Escape' && !document.querySelector('.gallery-lightbox')) onClose?.();
    }
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleEscape);
      previouslyFocused?.focus?.();
    };
  }, [isModal, onClose]);

  function trapFocus(event) {
    if (event.key !== 'Tab') return;
    const focusable = dialogRef.current?.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (!focusable?.length) { event.preventDefault(); return; }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  const body = loading
    ? <section className="page-section product-state"><p className="eyebrow">Cargando pieza</p><div className="product-state-skeleton" /></section>
    : error || !product
      ? <section className="page-section product-state"><BackButton to="/catalogo" /><p className="eyebrow">Detalle de producto</p><h1>Lo sentimos</h1><p>{error || 'No encontramos esta joya.'}</p><Link className="button button-outline" to="/catalogo">Volver al catálogo</Link></section>
      : <ProductDetails product={product} similarProducts={similarProducts} isModal={isModal} onClose={onClose} />;

  if (!isModal) return body;
  return (
    <div className="product-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose?.(); }}>
      <div className="product-modal-dialog" role="dialog" aria-modal="true" aria-label={product?.name || 'Ficha de producto'} tabIndex={-1} ref={dialogRef} onKeyDown={trapFocus}>
        {body}
      </div>
    </div>
  );
}
