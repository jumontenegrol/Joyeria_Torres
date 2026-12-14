import { lazy, Suspense, useCallback } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import HomePage from './pages/HomePage.jsx';

const CatalogPage = lazy(() => import('./pages/CatalogPage.jsx'));
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'));
const ProductPage = lazy(() => import('./pages/ProductPage.jsx'));
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));
const StylesPage = lazy(() => import('./pages/StylesPage.jsx'));
const Hero360DemoPage = lazy(() => import('./pages/dev/Hero360DemoPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));

function SiteRoutes() {
  const location = useLocation();
  const navigate = useNavigate();
  const backgroundLocation = location.state?.backgroundLocation;
  const closeProductModal = useCallback(() => navigate(-1), [navigate]);

  return (
    <Suspense fallback={<div className="page-section route-loading" role="status">Cargando página…</div>}>
      <Routes location={backgroundLocation || location}>
        <Route path="/dev/estilos" element={import.meta.env.DEV ? <StylesPage /> : <Navigate to="/" replace />} />
        <Route path="/dev/hero360" element={import.meta.env.DEV ? <Hero360DemoPage /> : <Navigate to="/" replace />} />
        <Route path="/admin/*" element={<AdminPage />} />
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalogo" element={<CatalogPage />} />
          <Route path="/producto/:slug" element={<ProductPage />} />
          <Route path="/contacto" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      {backgroundLocation && (
        <Routes>
          <Route path="/producto/:slug" element={<ProductPage isModal onClose={closeProductModal} />} />
        </Routes>
      )}
    </Suspense>
  );
}

export default function App() {
  return <SiteRoutes />;
}
