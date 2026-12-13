import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAdminAccess from '../hooks/useAdminAccess.js';
import { signOutAdmin } from '../services/adminAuth.js';
import BackButton from './BackButton.jsx';

export default function AdminGuard() {
  const access = useAdminAccess();
  const location = useLocation();

  async function handleSignOut() {
    try { await signOutAdmin(); } catch { /* La vista cambia cuando Supabase confirme el cierre. */ }
  }

  if (access.status === 'loading') return <div className="admin-state"><span className="admin-spinner" aria-hidden="true" /><p>Verificando acceso…</p></div>;
  if (access.status === 'signed-out') return <Navigate to="/admin/login" replace state={{ from: location }} />;
  if (access.status === 'forbidden') return <main className="admin-state"><BackButton to="/admin/login" /><p className="eyebrow">Administración</p><h1>Sin permisos</h1><p>Este usuario no está habilitado para administrar el catálogo.</p><button className="admin-button admin-button-secondary" onClick={handleSignOut}>Cerrar sesión</button></main>;
  if (access.status === 'error') return <main className="admin-state"><BackButton to="/admin/login" /><p className="eyebrow">Administración</p><h1>No pudimos verificar tu acceso</h1><p>{access.error}</p></main>;
  return <Outlet />;
}
