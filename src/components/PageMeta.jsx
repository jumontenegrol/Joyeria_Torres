import { useEffect } from 'react';
import { siteConfig } from '../config/site.config.js';

function setMeta(attribute, key, content) {
  let element = document.querySelector(`meta[${attribute}="${key}"]`);
  const existed = Boolean(element);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  const previous = element.getAttribute('content');
  element.setAttribute('content', content);
  return () => {
    if (existed) element.setAttribute('content', previous || '');
    else element.remove();
  };
}

export default function PageMeta({ title, description, image }) {
  useEffect(() => {
    const fullTitle = !title || title === siteConfig.brand.name
      ? siteConfig.seo.title
      : `${title} | ${siteConfig.brand.name}`;
    const fullDescription = description || siteConfig.seo.description;
    const previousTitle = document.title;
    document.title = fullTitle;
    const cleanup = [
      setMeta('name', 'description', fullDescription),
      setMeta('property', 'og:title', fullTitle),
      setMeta('property', 'og:description', fullDescription),
      setMeta('property', 'og:type', 'website'),
    ];
    if (image) cleanup.push(setMeta('property', 'og:image', image));
    return () => { document.title = previousTitle; cleanup.forEach((restore) => restore()); };
  }, [title, description, image]);

  return null;
}
