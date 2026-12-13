import { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import BackButton from '../../components/BackButton.jsx';
import useAdminAccess from '../../hooks/useAdminAccess.js';
import { requestPasswordReset, signInAdmin, updateAdminPassword } from '../../services/adminAuth.js';

export default function AdminLoginPage() {
  const access = useAdminAccess();
  const [searchParams, setSearchParams] = useSearchParams();
  const recoveryMode = searchParams.get('recuperar') === '1';
  const [mode, setMode] = useState(recoveryMode ? 'password' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  if (access.status === 'authorized' && !recoveryMode) return <Navigate to="/admin/productos" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (mode === 'login') {
        await signInAdmin(email.trim(), password);
        setMessage('Acceso verificado. Abriendo el panel…');
      } else if (mode === 'reset') {
        await requestPasswordReset(email.trim());
        setMessage('Si el correo existe, recibirás un enlace para restablecer la contraseña.');
      } else {
        if (password.length < 8) throw new Error('La contraseña debe tener al menos 8 caracteres.');
        if (password !== confirmPassword) throw new Error('Las contraseñas no coinciden.');
        await updateAdminPassword(password);
        setMessage('Contraseña actualizada. Ya puedes entrar al panel.');
        setMode('login');
        setSearchParams({}, { replace: true });
        setPassword('');
        setConfirmPassword('');
      }
    } catch (submitError) {
      setError(submitError.message || 'No pudimos completar la solicitud.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <BackButton to="/" />
        <Link className="admin-login-brand" to="/">Joyería Torres</Link>
        <p className="eyebrow">Panel de administración</p>
        <h1>{mode === 'reset' ? 'Recuperar acceso' : mode === 'password' ? 'Crear contraseña nueva' : 'Bienvenido'}</h1>
        <p className="admin-login-intro">{mode === 'login' ? 'Ingresa con tu cuenta autorizada para gestionar el catálogo.' : mode === 'reset' ? 'Te enviaremos un enlace a tu correo para cambiar la contraseña.' : 'Elige una nueva contraseña para tu cuenta de administración.'}</p>
        {access.status === 'forbidden' && <p className="admin-alert admin-alert-error" role="alert">Tu cuenta está activa, pero no tiene permisos de administración.</p>}
        {access.status === 'error' && <p className="admin-alert admin-alert-error" role="alert">{access.error}</p>}
        {message && <p className="admin-alert admin-alert-success" role="status">{message}</p>}
        {error && <p className="admin-alert admin-alert-error" role="alert">{error}</p>}
        <form onSubmit={handleSubmit} className="admin-form">
          {mode !== 'password' && <label className="admin-field"><span>Correo electrónico</span><input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>}
          {mode !== 'reset' && <label className="admin-field"><span>{mode === 'password' ? 'Nueva contraseña' : 'Contraseña'}</span><input type="password" minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required value={password} onChange={(event) => setPassword(event.target.value)} /></label>}
          {mode === 'password' && <label className="admin-field"><span>Repite la contraseña</span><input type="password" minLength={8} autoComplete="new-password" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>}
          <button className="admin-button admin-button-primary" type="submit" disabled={busy || access.status === 'error'}>{busy ? 'Un momento…' : mode === 'login' ? 'Iniciar sesión' : mode === 'reset' ? 'Enviar enlace' : 'Guardar contraseña'}</button>
        </form>
        {mode === 'login' && <button className="admin-text-button" type="button" onClick={() => { setMode('reset'); setError(''); setMessage(''); }}>¿Olvidaste tu contraseña?</button>}
        {mode === 'reset' && <button className="admin-text-button" type="button" onClick={() => { setMode('login'); setError(''); setMessage(''); }}>Volver a iniciar sesión</button>}
        {mode === 'password' && !recoveryMode && <button className="admin-text-button" type="button" onClick={() => { setMode('login'); setSearchParams({}, { replace: true }); }}>Volver a iniciar sesión</button>}
      </section>
    </main>
  );
}
