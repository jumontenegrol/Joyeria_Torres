import { useCallback } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import HomePage from './pages/HomePage.jsx';
import ProductPage from './pages/ProductPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import StylesPage from './pages/StylesPage.jsx';
import Hero360DemoPage from './pages/dev/Hero360DemoPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

function SiteRoutes() {
  const location = useLocation();
  const navigate = useNavigate();
  const backgroundLocation = location.state?.backgroundLocation;
  const closeProductModal = useCallback(() => navigate(-1), [navigate]);

  return (
    <>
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
    </>
  );
}

export default function App() {
  return <SiteRoutes />;
}
