import BackButton from '../components/BackButton.jsx';
import PageMeta from '../components/PageMeta.jsx';
import ScrollReveal from '../components/ScrollReveal.jsx';
import { siteConfig } from '../config/site.config.js';
import { getStoreMapEmbedUrl } from '../lib/maps.js';
import { buildWhatsAppUrl } from '../lib/whatsapp.js';
import '../styles/contact.css';

const SOCIAL_LABELS = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok' };

export default function ContactPage() {
  const { brand, contact, store, social } = siteConfig;
  return (
    <div className="contact-page page-section">
      <PageMeta title="Contacto" description={`Visita ${brand.name} en ${store.city} o escríbenos por WhatsApp.`} />
      <BackButton to="/" />
      <ScrollReveal className="contact-heading"><p className="eyebrow">Estamos para ayudarte</p><h1>Hablemos de<br /><em>tu próxima joya.</em></h1><p>Estamos disponibles para resolver tus preguntas y ayudarte a encontrar una pieza especial.</p></ScrollReveal>
      <div className="contact-details-grid">
        <ScrollReveal className="contact-detail-card"><p className="eyebrow">Visítanos</p><h2>{store.city}, {store.country}</h2><p>{store.address}</p><div className="contact-hours">{store.hours.map((hour) => <p key={hour.days}><strong>{hour.days}</strong><span>{hour.time}</span></p>)}</div><a className="contact-inline-link" href={store.mapsUrl} target="_blank" rel="noreferrer">Abrir mapa <span aria-hidden="true">↗</span></a></ScrollReveal>
        <ScrollReveal className="contact-detail-card" delay={.08}><p className="eyebrow">Escríbenos</p><h2>Te atendemos con gusto</h2><p><a href={`tel:${contact.phone}`}>{contact.phone}</a></p><p><a href={`mailto:${contact.email}`}>{contact.email}</a></p><a className="button button-primary contact-whatsapp" href={buildWhatsAppUrl()} target="_blank" rel="noreferrer">Iniciar conversación por WhatsApp <span aria-hidden="true">↗</span></a></ScrollReveal>
      </div>
      <ScrollReveal className="contact-map-wrap"><div className="contact-map-heading"><div><p className="eyebrow">Punto físico</p><h2>Encuéntranos</h2></div>{Object.entries(social).filter(([, url]) => url).length > 0 && <div className="contact-socials" aria-label="Redes sociales">{Object.entries(social).filter(([, url]) => url).map(([network, url]) => <a key={network} href={url} target="_blank" rel="noreferrer">{SOCIAL_LABELS[network] || network} ↗</a>)}</div>}</div><div className="contact-map"><iframe src={getStoreMapEmbedUrl()} title={`Mapa de ${brand.name} en ${store.city}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /></div></ScrollReveal>
    </div>
  );
}
