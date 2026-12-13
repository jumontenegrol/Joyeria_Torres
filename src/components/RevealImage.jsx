import { useState } from 'react';

// Cambia a 'circle' para revelar la segunda foto con un recorte que sigue el cursor.
export const REVEAL_MODE = 'crossfade';

export default function RevealImage({ image, hoverImage, name }) {
  const [revealed, setRevealed] = useState(false);
  const [pointer, setPointer] = useState({ x: 50, y: 50 });
  const hasHover = Boolean(hoverImage?.url);

  function updatePointer(event) {
    if (event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    setPointer({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    });
  }

  function handleClick(event) {
    if (!hasHover || event.detail === 0) return;
    const isTouchLayout = window.matchMedia('(hover: none)').matches;
    if (isTouchLayout && !revealed) {
      event.preventDefault();
      setRevealed(true);
    }
  }

  const circleStyle = REVEAL_MODE === 'circle' && revealed
    ? { clipPath: `circle(115px at ${pointer.x}% ${pointer.y}%)` }
    : undefined;

  return (
    <div
      className={`reveal-image ${revealed ? 'is-revealed' : ''} ${hasHover ? 'has-hover' : ''} reveal-${REVEAL_MODE}`}
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') setRevealed(true); updatePointer(event); }}
      onPointerMove={updatePointer}
      onPointerLeave={(event) => { if (event.pointerType === 'mouse') setRevealed(false); }}
      onClick={handleClick}
    >
      <img
        className="reveal-image-main"
        src={image?.url || '/assets/placeholders/jewelry.svg'}
        srcSet={image?.srcSet}
        sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, 25vw"
        alt={image?.alt || name}
        loading="lazy"
        decoding="async"
      />
      {hasHover && (
        <img
          className="reveal-image-hover"
          src={hoverImage.url}
          srcSet={hoverImage.srcSet}
          sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, 25vw"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          style={circleStyle}
        />
      )}
    </div>
  );
}
