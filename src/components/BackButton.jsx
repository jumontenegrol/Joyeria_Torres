import { useNavigate } from 'react-router-dom';

export default function BackButton({ to = '/', className = '' }) {
  const navigate = useNavigate();
  const historyIndex = typeof window !== 'undefined' && Number.isInteger(window.history.state?.idx)
    ? window.history.state.idx
    : 0;
  const canGoBack = historyIndex > 0;

  function goBack() {
    if (canGoBack) navigate(-1);
    else navigate(to, { replace: true });
  }

  return <button className={`back-button ${className}`.trim()} type="button" onClick={goBack} disabled={!canGoBack && to === window.location.pathname} aria-label="Volver a la vista anterior">
    <span aria-hidden="true">←</span> Atrás
  </button>;
}
