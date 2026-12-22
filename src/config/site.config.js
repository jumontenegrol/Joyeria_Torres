/**
 * Información editable de la marca. Reemplaza estos valores de ejemplo
 * sin modificar los componentes de la interfaz.
 */
export const siteConfig = {
  brand: {
    name: 'JOYERÍA ELIOR',
    shortName: 'Elior',
    slogan: 'La luz de un legado',
    tagline: 'Joyas en oro, plata y esmeralda',
    logo: '/assets/img/logo.png',
    logoAlt: 'Logo Joyería ELIOR',
  },
  contact: {
    whatsapp: '573219539956',
    whatsappDefaultMessage: 'Hola, estoy interesado en {producto} ({referencia}). ¿Me pueden dar más información?',
    phone: '+57 321 953 9956',
    email: 'jonathandurleytorresgomez@gmail.com',
  },
  store: {
    address: 'Carrera 1E #6-06, Municipio',
    city: 'Villapinzón',
    country: 'Colombia',
    mapsUrl: 'https://maps.app.goo.gl/NNkoFFfdUhGtx86H9',
    mapsEmbedUrl: '',
  },
  social: { instagram: '', facebook: '', tiktok: '' },
  home: {
    featuredTitle: 'Lo nuevo',
    editorialTitle: 'Encuentra tu estilo',
    editorialCollections: [
      { category: 'anillos', title: 'Anillos', description: 'Piezas que cuentan tu historia.', image: '/assets/editorial/anillos.svg', imageAlt: 'Ilustración de muestra de un anillo sobre una escena esmeralda' },
      { category: 'collares', title: 'Collares', description: 'Un detalle que te acompaña.', image: '/assets/editorial/collares.svg', imageAlt: 'Ilustración de muestra de un collar sobre una escena verde' },
      { category: 'aretes', title: 'Aretes', description: 'Luz y movimiento en cada gesto.', image: '/assets/editorial/aretes.svg', imageAlt: 'Ilustración de muestra de aretes sobre una escena verde' },
      { category: 'pulseras', title: 'Pulseras', description: 'Diseños para llevar cerca.', image: '/assets/editorial/pulseras.svg', imageAlt: 'Ilustración de muestra de una pulsera sobre una escena verde' },
    ],
  },
  theme: {
    colors: {
      bg: '#FFFFFF',
      surface: '#F7F7F5',
      emerald: '#046307',
      emeraldDark: '#033F2A',
      gold: '#896900',
      goldLight: '#E6C76A',
      text: '#1E1E1E',
      muted: '#6B6B6B',
    },
    fonts: { heading: 'Cormorant Garamond', body: 'Montserrat' },
  },
  currency: { code: 'COP', locale: 'es-CO' },
  seo: {
    title: 'Joyería ELIOR | Catálogo',
    description: 'Joyas en oro, plata y esmeralda. Descubre el catálogo de JOYERÍA ELIOR.',
  },
};
