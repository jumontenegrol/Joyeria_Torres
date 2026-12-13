import { Link, useLocation } from 'react-router-dom';
import { formatPrice } from '../lib/format.js';
import RevealImage from './RevealImage.jsx';

export default function ProductCard({ product }) {
  const location = useLocation();
  const mainImage = product.imagesByRole.principal?.[0] || product.images?.[0];
  const hoverImage = product.imagesByRole.hover?.[0];
  const shortDetail = product.size_label || product.dimensions;

  return (
    <article className="product-card">
      <Link
        className="product-card-link"
        to={`/producto/${product.slug}`}
        state={location.pathname === '/catalogo' ? { backgroundLocation: location } : undefined}
        aria-label={`Ver ${product.name}`}
      >
        <RevealImage image={mainImage} hoverImage={hoverImage} name={product.name} />
        <div className="product-card-copy">
          <div className="product-card-heading"><h2>{product.name}</h2><span className="product-price">{formatPrice(product.price_cop)}</span></div>
          <div className="product-card-meta">
            {shortDetail && <span>{shortDetail}</span>}
            {product.main_material_label && <span>{product.main_material_label}</span>}
          </div>
        </div>
      </Link>
    </article>
  );
}
