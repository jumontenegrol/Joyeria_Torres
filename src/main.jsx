import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { siteConfig } from './config/site.config.js';
import './styles/index.css';

const root = document.documentElement;
const { colors, fonts } = siteConfig.theme;
root.style.setProperty('--color-bg', colors.bg);
root.style.setProperty('--color-surface', colors.surface);
root.style.setProperty('--color-emerald', colors.emerald);
root.style.setProperty('--color-emerald-dark', colors.emeraldDark);
root.style.setProperty('--color-gold', colors.gold);
root.style.setProperty('--color-gold-light', colors.goldLight);
root.style.setProperty('--color-text', colors.text);
root.style.setProperty('--color-muted', colors.muted);
root.style.setProperty('--font-heading', `'${fonts.heading}'`);
root.style.setProperty('--font-body', `'${fonts.body}'`);
document.title = siteConfig.seo.title;
document.querySelector('meta[name="description"]')?.setAttribute('content', siteConfig.seo.description);

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter><App /></BrowserRouter>
  </React.StrictMode>,
);
