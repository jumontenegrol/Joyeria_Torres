import { siteConfig } from '../config/site.config.js';

const copFormatter = new Intl.NumberFormat(siteConfig.currency.locale, {
  style: 'currency',
  currency: siteConfig.currency.code,
  maximumFractionDigits: 0,
});

/** @param {number} amount */
export function formatPrice(amount) {
  return copFormatter.format(Number(amount) || 0);
}
