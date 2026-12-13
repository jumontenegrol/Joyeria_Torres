import { siteConfig } from '../config/site.config.js';
import { formatPrice } from './format.js';

/**
 * Centraliza el enlace de WhatsApp para poder cambiar luego el canal de atención.
 * @param {object} [product]
 * @param {string} [intent]
 * @returns {string}
 */
export function buildWhatsAppUrl(product = {}, intent = 'interes') {
  const name = product.name || 'una joya';
  const reference = product.reference || 'por definir';
  const price = product.priceLabel || (Number.isFinite(Number(product.price_cop)) ? formatPrice(product.price_cop) : '');
  const productUrl = product.url || (product.slug && typeof window !== 'undefined'
    ? `${window.location.origin}/producto/${product.slug}`
    : '');
  const urlSuffix = productUrl ? ` ${productUrl}` : '';

  let message;
  if (intent === 'consulta_talla') {
    message = `Hola, quisiera consultar la talla de *${name}* (Ref. ${reference}).${urlSuffix}`;
  } else if (intent === 'interes') {
    message = `Hola, estoy interesado en *${name}* (Ref. ${reference})${price ? ` – ${price}` : ''}.${urlSuffix}`;
  } else {
    message = siteConfig.contact.whatsappDefaultMessage
      .replace('{producto}', name)
      .replace('{referencia}', reference) + urlSuffix;
  }

  return `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(message)}`;
}
