import { Navigate, Route, Routes } from 'react-router-dom';
import AdminGuard from '../components/AdminGuard.jsx';
import AdminLayout from '../components/AdminLayout.jsx';
import AdminLoginPage from './admin/AdminLoginPage.jsx';
import AdminProductEditorPage from './admin/AdminProductEditorPage.jsx';
import AdminProductsPage from './admin/AdminProductsPage.jsx';
import AdminTaxonomyPage from './admin/AdminTaxonomyPage.jsx';
import './admin/admin.css';

export default function AdminPage() {
  return (
    <Routes>
      <Route path="login" element={<AdminLoginPage />} />
      <Route element={<AdminGuard />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="productos" replace />} />
          <Route path="productos" element={<AdminProductsPage />} />
          <Route path="productos/nuevo" element={<AdminProductEditorPage />} />
          <Route path="productos/:productId" element={<AdminProductEditorPage />} />
          <Route path="categorias" element={<AdminTaxonomyPage kind="categories" />} />
          <Route path="materiales" element={<AdminTaxonomyPage kind="materials" />} />
          <Route path="*" element={<Navigate to="/admin/productos" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}
