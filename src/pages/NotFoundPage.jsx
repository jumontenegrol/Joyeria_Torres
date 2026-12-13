import { Link } from 'react-router-dom';
import BackButton from '../components/BackButton.jsx';
import PageMeta from '../components/PageMeta.jsx';
import { siteConfig } from '../config/site.config.js';
import '../styles/not-found.css';

export default function NotFoundPage() {
  return <section className="not-found-page page-section">
    <PageMeta title="Página no encontrada" description={`No encontramos esta página en ${siteConfig.brand.name}.`} />
    <BackButton to="/" />
    <p className="eyebrow">Error 404</p>
    <h1>Esta página<br /><em>no está por aquí.</em></h1>
    <p>Puede que el enlace haya cambiado. Vuelve al inicio o explora nuestras piezas.</p>
    <Link className="button button-primary" to="/">Ir al inicio</Link>
    <Link className="not-found-catalog-link" to="/catalogo">Ver catálogo <span aria-hidden="true">↗</span></Link>
  </section>;
}
