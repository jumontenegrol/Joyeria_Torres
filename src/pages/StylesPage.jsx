import { siteConfig } from '../config/site.config.js';
import BackButton from '../components/BackButton.jsx';
import PageMeta from '../components/PageMeta.jsx';

export default function StylesPage() {
  if (!import.meta.env.DEV) return null;
  const { colors, fonts } = siteConfig.theme;
  return <main className="style-guide page-section"><PageMeta title="Sistema de diseño" /><BackButton to="/" /><p className="eyebrow">Entorno de desarrollo</p><h1>Sistema de diseño</h1><p>Tipografías: {fonts.heading} / {fonts.body}</p><div className="swatch-grid">{Object.entries(colors).map(([name, value]) => <div className="swatch" key={name} style={{ backgroundColor: value }}><span>{name}</span><code>{value}</code></div>)}</div><div className="button-row"><button className="button button-primary">Botón principal</button><button className="button button-outline">Botón secundario</button></div><h2 className="font-heading">Una pieza para siempre</h2><p className="font-body">Texto de muestra con la tipografía de lectura.</p></main>;
}
