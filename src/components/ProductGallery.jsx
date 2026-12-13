import { useEffect, useState } from 'react';

const ROLE_LABELS = { principal: 'La pieza', caja: 'En estuche', puesta: 'Puesta', extra: 'Detalle' };

function galleryPhotos(product) {
  const images = product.images || [];
  const principal = product.imagesByRole.principal?.[0] || images[0];
  if (!principal) return [];
  const rest = ['caja', 'puesta', 'extra'].flatMap((role) => product.imagesByRole[role] || []);
  const ordered = [principal, ...rest.filter((image) => image.id !== principal.id)];
  return ordered.map((image) => ({ ...image, label: ROLE_LABELS[image.role] || ROLE_LABELS.extra }));
}

export default function ProductGallery({ product }) {
  const photos = galleryPhotos(product);
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [touchStart, setTouchStart] = useState(null);
  const activePhoto = photos[activeIndex];

  function showPrevious() { setActiveIndex((index) => (index - 1 + photos.length) % photos.length); }
  function showNext() { setActiveIndex((index) => (index + 1) % photos.length); }

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'ArrowLeft') showPrevious();
      if (event.key === 'ArrowRight') showNext();
      if (event.key === 'Escape' && zoomOpen) setZoomOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen, photos.length]);

  function onTouchEnd(event) {
    if (touchStart === null) return;
    const delta = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(delta) > 45) delta < 0 ? showNext() : showPrevious();
    setTouchStart(null);
  }

  if (!activePhoto) return <div className="product-gallery-placeholder"><img src="/assets/placeholders/jewelry.svg" alt={`Imagen de muestra de ${product.name}`} /></div>;

  return (
    <div className="product-gallery">
      <div
        className="gallery-stage"
        onTouchStart={(event) => setTouchStart(event.touches[0].clientX)}
        onTouchEnd={onTouchEnd}
      >
        <img className="gallery-main-image" src={activePhoto.url} srcSet={activePhoto.srcSet} sizes="(max-width: 760px) 100vw, 55vw" alt={activePhoto.alt || product.name} />
        <span className="gallery-photo-label">{activePhoto.label}</span>
        {photos.length > 1 && <>
          <button className="gallery-arrow gallery-arrow-left" type="button" onClick={showPrevious} aria-label="Imagen anterior">‹</button>
          <button className="gallery-arrow gallery-arrow-right" type="button" onClick={showNext} aria-label="Imagen siguiente">›</button>
        </>}
        <button className="gallery-zoom-button" type="button" onClick={() => setZoomOpen(true)} aria-label="Ampliar imagen">Ampliar ↗</button>
      </div>
      {photos.length > 1 && <div className="gallery-thumbnails" aria-label="Miniaturas de la galería">
        {photos.map((photo, index) => <button
          key={photo.id || photo.url}
          type="button"
          className={`gallery-thumbnail ${index === activeIndex ? 'is-active' : ''}`}
          onClick={() => setActiveIndex(index)}
          aria-label={`${photo.label}, imagen ${index + 1}`}
          aria-pressed={index === activeIndex}
        ><img src={photo.url} alt="" aria-hidden="true" loading="lazy" /></button>)}
      </div>}

      {zoomOpen && <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label={`Imagen ampliada de ${product.name}`} onClick={() => setZoomOpen(false)}>
        <button className="lightbox-close" type="button" aria-label="Cerrar imagen ampliada" onClick={() => setZoomOpen(false)}>×</button>
        <img src={activePhoto.url} alt={activePhoto.alt || product.name} onClick={(event) => event.stopPropagation()} />
      </div>}
    </div>
  );
}
