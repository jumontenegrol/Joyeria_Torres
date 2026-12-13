import { siteConfig } from '../config/site.config.js';

export default function StoreStructuredData() {
  const { brand, contact, store, social } = siteConfig;
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'JewelryStore',
    name: brand.name,
    description: siteConfig.seo.description,
    url: typeof window !== 'undefined' ? window.location.origin : '',
    telephone: contact.phone,
    email: contact.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: store.address,
      addressLocality: store.city,
      addressCountry: store.country,
    },
    sameAs: Object.values(social).filter(Boolean),
  };
  const json = JSON.stringify(structuredData).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
