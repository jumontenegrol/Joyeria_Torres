import { siteConfig } from '../config/site.config.js';

export function getStoreMapEmbedUrl() {
  if (siteConfig.store.mapsEmbedUrl) return siteConfig.store.mapsEmbedUrl;
  try {
    const maps = new URL(siteConfig.store.mapsUrl);
    const search = maps.searchParams.get('q') || `${siteConfig.store.address}, ${siteConfig.store.city}, ${siteConfig.store.country}`;
    return `https://www.google.com/maps?q=${encodeURIComponent(search)}&output=embed`;
  } catch {
    const search = `${siteConfig.store.address}, ${siteConfig.store.city}, ${siteConfig.store.country}`;
    return `https://www.google.com/maps?q=${encodeURIComponent(search)}&output=embed`;
  }
}
