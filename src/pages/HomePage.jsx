import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import BackButton from '../components/BackButton.jsx';
import Hero360 from '../components/Hero360.jsx';
import PageMeta from '../components/PageMeta.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ScrollReveal from '../components/ScrollReveal.jsx';
import { buildWhatsAppUrl } from '../lib/whatsapp.js';
import { getStoreMapEmbedUrl } from '../lib/maps.js';
import { siteConfig } from '../config/site.config.js';
import { listProducts } from '../services/catalog.js';
import '../styles/home.css';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const carouselRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const { brand, store, home } = siteConfig;

  useEffect(() => {
    let active = true;
    listProducts({ featuredOnly: true, limit: 8 }).then((products) => {
      if (active) setFeatured(products);
    }).catch((loadError) => {
      if (active) setError(loadError.message || 'No pudimos cargar las piezas destacadas.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  function moveCarousel(direction) {
    carouselRef.current?.scrollBy({ left: direction * carouselRef.current.clientWidth * .82, behavior: reducedMotion ? 'auto' : 'smooth' });
  }

  return (
    <>
      <PageMeta title={brand.name} description={siteConfig.seo.description} />
      <Hero360 scrollScrub />
      <ScrollReveal as="section" className="home-featured home-content-section">
        <div className="home-section-heading">
          <div><p className="eyebrow">Piezas seleccionadas</p><h2>{home.featuredTitle}</h2></div>
          <div className="carousel-controls"><button type="button" onClick={() => moveCarousel(-1)} aria-label="Ver piezas anteriores">←</button><button type="button" onClick={() => moveCarousel(1)} aria-label="Ver más piezas">→</button></div>
        </div>
        {loading ? <div className="home-featured-track" aria-busy="true" aria-label="Cargando piezas">{Array.from({ length: 4 }, (_, index) => <div className="home-featured-skeleton" key={index} />)}</div>
          : error ? <p className="home-section-message" role="status">{error}</p>
            : featured.length ? <div className="home-featured-track" ref={carouselRef} aria-label="Productos destacados">{featured.map((product) => <div className="home-featured-item" key={product.id}><ProductCard product={product} /></div>)}</div>
              : <div className="home-empty-featured"><p>Aún no hay piezas destacadas.</p><Link to="/catalogo">Explora el catálogo</Link></div>}
        <Link className="home-text-link" to="/catalogo">Ver toda la colección <span aria-hidden="true">↗</span></Link>
      </ScrollReveal>

      <section className="home-editorial home-content-section">
        <ScrollReveal className="home-section-heading"><div><p className="eyebrow">Joyería para cada momento</p><h2>{home.editorialTitle}</h2></div><p>Descubre diseños pensados para acompañarte siempre.</p></ScrollReveal>
        <div className="editorial-grid">{home.editorialCollections.map((collection, index) => <ScrollReveal as="article" className={`editorial-card editorial-card-${index + 1}`} key={collection.category} delay={index * .04}>
          <Link to={`/catalogo?categoria=${encodeURIComponent(collection.category)}`} className="editorial-card-link">
            <img src={collection.image} alt={collection.imageAlt} loading="lazy" />
            <div className="editorial-card-copy"><p className="eyebrow">Colección</p><h3>{collection.title}</h3><p>{collection.description}</p><span className="editorial-card-cta">Descubrir <span aria-hidden="true">↗</span></span></div>
          </Link>
        </ScrollReveal>)}</div>
      </section>

      <ScrollReveal as="section" className="home-store">
        <div className="home-store-copy"><p className="eyebrow">Un espacio para encontrarnos</p><h2>Visítanos en<br /><em>{store.city}</em></h2><p>{store.address}<br />{store.city}, {store.country}</p>
          <div className="home-store-hours">{store.hours.map((hour) => <p key={hour.days}><strong>{hour.days}</strong><span>{hour.time}</span></p>)}</div>
          <div className="home-store-actions"><a className="button button-outline home-map-link" href={store.mapsUrl} target="_blank" rel="noreferrer">Cómo llegar <span aria-hidden="true">↗</span></a><a className="button button-primary" href={buildWhatsAppUrl()} target="_blank" rel="noreferrer">Escríbenos por WhatsApp</a></div>
        </div>
        <div className="home-map"><iframe src={getStoreMapEmbedUrl()} title={`Mapa de ubicación de ${brand.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /></div>
      </ScrollReveal>
    </>
  );
}
