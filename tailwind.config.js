import { siteConfig } from './src/config/site.config.js';

const c = siteConfig.theme.colors;
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        emerald: { DEFAULT: 'var(--color-emerald)', dark: 'var(--color-emerald-dark)' },
        gold: { DEFAULT: 'var(--color-gold)', light: 'var(--color-gold-light)' },
        surface: 'var(--color-surface)',
        ink: 'var(--color-text)',
        muted: 'var(--color-muted)',
      },
      fontFamily: {
        heading: ['var(--font-heading)', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
