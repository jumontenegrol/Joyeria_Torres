import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { signOutAdmin } from '../services/adminAuth.js';
import BackButton from './BackButton.jsx';

const links = [
  { to: '/admin/productos', label: 'Productos' },
  { to: '/admin/categorias', label: 'Categorías' },
  { to: '/admin/materiales', label: 'Materiales' },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try { await signOutAdmin(); navigate('/admin/login', { replace: true }); }
    catch { setSigningOut(false); }
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <BackButton className="admin-back-button" to={location.pathname === '/admin/productos' ? '/' : '/admin/productos'} />
        <a className="admin-brand" href="/">Joyería Torres <span>ADMIN</span></a>
        <div className="admin-top-actions"><a href="/" className="admin-view-site">Ver sitio ↗</a><button className="admin-signout" type="button" onClick={handleSignOut} disabled={signingOut}>{signingOut ? 'Saliendo…' : 'Cerrar sesión'}</button></div>
      </header>
      <div className="admin-workspace">
        <aside className="admin-sidebar" aria-label="Secciones de administración">
          <p>Gestión de tienda</p>
          <nav>{links.map((link) => <NavLink key={link.to} to={link.to} className={({ isActive }) => isActive ? 'active' : ''}>{link.label}</NavLink>)}</nav>
        </aside>
        <main className="admin-main"><Outlet /></main>
      </div>
    </div>
  );
}
