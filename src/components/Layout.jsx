import { Link, NavLink, Outlet } from 'react-router-dom';
import { siteConfig } from '../config/site.config.js';
import { buildWhatsAppUrl } from '../lib/whatsapp.js';
import StoreStructuredData from './StoreStructuredData.jsx';

const navItems = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/contacto', label: 'Contacto' },
  { to: '/admin/login', label: 'Admin', temporary: true },
];

export default function Layout() {
  const { brand, contact, store, social } = siteConfig;
  return (
    <div className="site-shell">
      <StoreStructuredData />
      <header className="site-header">
        <Link className="brand-lockup" to="/" aria-label={`${brand.name}, inicio`}>
          <img className="brand-logo" src={brand.logo} alt={brand.logoAlt} onError={(event) => { event.currentTarget.hidden = true; }} />
          <span className="brand-name">{brand.name}</span>
        </Link>
        <nav aria-label="Navegación principal" className="main-nav">
          {navItems.map(({ to, label, end, temporary }) => <NavLink key={to} to={to} end={end} className={temporary ? 'temporary-admin-link' : undefined}>{label}</NavLink>)}
        </nav>
      </header>
      <main><Outlet /></main>
      <footer className="site-footer">
        <div className="footer-brand"><Link to="/">{brand.name}</Link><p>{brand.tagline}</p></div>
        <div><h2>Visítanos</h2><p>{store.address}</p><p>{store.city}, {store.country}</p><a href={store.mapsUrl} target="_blank" rel="noreferrer">Cómo llegar</a></div>
        <div><h2>Atención</h2>{store.hours.map((hour) => <p key={hour.days}>{hour.days}: {hour.time}</p>)}<a href={`tel:${contact.phone}`}>{contact.phone}</a><a href={`mailto:${contact.email}`}>{contact.email}</a></div>
        <div><h2>Síguenos</h2>{Object.entries(social).filter(([, url]) => url).map(([network, url]) => <a key={network} href={url} target="_blank" rel="noreferrer">{network}</a>)}</div>
        <p className="copyright">© {new Date().getFullYear()} {brand.name}</p>
      </footer>
      <a className="whatsapp-float" href={buildWhatsAppUrl()} target="_blank" rel="noreferrer" aria-label="Escríbenos por WhatsApp">
        <span aria-hidden="true">↗</span><span>WhatsApp</span>
      </a>
    </div>
  );
}
