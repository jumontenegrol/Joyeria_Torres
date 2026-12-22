import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import BackButton from './BackButton.jsx';
import { siteConfig } from '../config/site.config.js';
import '../styles/hero360.css';

const MANIFEST_URL = '/assets/hero360/manifest.json';
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function frameKey(row, frame) { return `${row}:${frame}`; }

function frameUrl(manifest, row, frame) {
  const digits = Number(manifest.digits) || 3;
  return manifest.framePattern
    .replaceAll('{row}', String(row).padStart(digits, '0'))
    .replaceAll('{frame}', String(frame).padStart(digits, '0'));
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`No se pudo cargar ${url}`));
    image.src = url;
  });
}

export default function Hero360({ scrollScrub = false }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const imageCache = useRef(new Map());
  const position = useRef({ frame: 0, row: 0 });
  const scrollProgressRef = useRef(0);
  const dragging = useRef(false);
  const previousPointer = useRef({ x: 0, y: 0, time: 0 });
  const velocity = useRef(0);
  const animationFrame = useRef(0);
  const [manifest, setManifest] = useState(null);
  const [mode, setMode] = useState('loading');
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(0);
  const [total, setTotal] = useState(36);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [currentRow, setCurrentRow] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(query.matches);
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    let cancelled = false;
    imageCache.current = new Map();
    setManifest(null);
    setError('');
    setLoaded(0);
    setMode('loading');

    async function loadSequence() {
      try {
        const response = await fetch(MANIFEST_URL);
        if (!response.ok) throw new Error('No encontramos el manifiesto del hero 360.');
        const config = await response.json();
        const frames = Math.max(1, Number(config.frames) || 36);
        const rows = Math.max(1, Number(config.rows) || 1);
        const framePattern = config.framePattern || '/assets/hero360/frame_{frame}.webp';
        const nextManifest = { ...config, frames, rows, framePattern };
        if (cancelled) return;
        setManifest(nextManifest);
        setTotal(frames * rows);
        let canvasSupported = false;
        try { canvasSupported = Boolean(document.createElement('canvas').getContext('2d')); } catch { canvasSupported = false; }
        if (reducedMotion || !canvasSupported) {
          setLoaded(frames * rows);
          setMode('static');
          return;
        }

        const allFrames = Array.from({ length: rows }, (_, row) => Array.from({ length: frames }, (_, frame) => ({ row, frame }))).flat();
        const priorityFrames = allFrames.filter(({ frame }) => frame % 4 === 0);
        const remainingFrames = allFrames.filter(({ frame }) => frame % 4 !== 0);
        let completed = 0;
        let firstError = '';

        async function preload(items) {
          await Promise.all(items.map(async ({ row, frame }) => {
            try {
              const image = await loadImage(frameUrl(nextManifest, row, frame));
              if (!cancelled) imageCache.current.set(frameKey(row, frame), image);
            } catch (loadError) {
              firstError ||= loadError.message;
            } finally {
              completed += 1;
              if (!cancelled) setLoaded(completed);
            }
          }));
        }

        await preload(priorityFrames);
        if (cancelled) return;
        if (imageCache.current.size === 0) {
          setError(firstError || 'No se pudieron cargar los cuadros del hero.');
          setMode('static');
          return;
        }
        setMode('canvas');
        await preload(remainingFrames);
        if (cancelled) return;
        if (firstError) {
          setError(firstError);
          setMode('static');
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError.message || 'No se pudo preparar el hero 360.');
          setMode('static');
        }
      }
    }

    loadSequence();
    return () => { cancelled = true; };
  }, [reducedMotion]);

  useEffect(() => {
    if (!scrollScrub) {
      scrollProgressRef.current = 1;
      setScrollProgress(1);
      return undefined;
    }
    let scheduled = false;
    function updateProgress() {
      scheduled = false;
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      const progress = clamp(-rect.top / travel, 0, 1);
      scrollProgressRef.current = progress;
      setScrollProgress(progress);
      if (manifest) {
        const value = progress * (manifest.frames * manifest.rows - 1);
        position.current.frame = value % manifest.frames;
        position.current.row = Math.floor(value / manifest.frames);
      }
    }
    function onScroll() {
      if (!scheduled) {
        scheduled = true;
        window.requestAnimationFrame(updateProgress);
      }
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [scrollScrub, manifest]);

  useEffect(() => {
    if (mode !== 'canvas' || !manifest || reducedMotion) return undefined;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) { setMode('static'); return undefined; }
    let previousTime = 0;
    let resizeObserver;
    let lastReportedFrame = -1;
    let lastReportedRow = -1;

    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * ratio));
      canvas.height = Math.max(1, Math.round(rect.height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function draw() {
      const rect = canvas.getBoundingClientRect();
      context.clearRect(0, 0, rect.width, rect.height);
      const frame = ((Math.round(position.current.frame) % manifest.frames) + manifest.frames) % manifest.frames;
      const row = clamp(Math.round(position.current.row), 0, manifest.rows - 1);
      let image = imageCache.current.get(frameKey(row, frame));
      if (!image) {
        for (let distance = 1; distance < manifest.frames && !image; distance += 1) {
          const left = (frame - distance + manifest.frames) % manifest.frames;
          const right = (frame + distance) % manifest.frames;
          image = imageCache.current.get(frameKey(row, left)) || imageCache.current.get(frameKey(row, right));
        }
      }
      if (image) {
        const scale = Math.min((rect.width * .9) / image.width, (rect.height * .9) / image.height);
        const width = image.width * scale;
        const height = image.height * scale;
        context.drawImage(image, (rect.width - width) / 2, (rect.height - height) / 2, width, height);
      }
      if (frame !== lastReportedFrame) {
        lastReportedFrame = frame;
        setCurrentFrame(frame);
      }
      if (row !== lastReportedRow) {
        lastReportedRow = row;
        setCurrentRow(row);
      }
    }

    function animate(time) {
      const delta = previousTime ? Math.min(40, time - previousTime) : 16;
      previousTime = time;
      if (!dragging.current && (!scrollScrub || scrollProgressRef.current === 0)) {
        if (Math.abs(velocity.current) > .00012) {
          position.current.frame += velocity.current * delta;
          velocity.current *= Math.pow(.94, delta / 16);
        } else {
          position.current.frame += delta * .00065;
        }
      }
      draw();
      animationFrame.current = window.requestAnimationFrame(animate);
    }

    resizeCanvas();
    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(resizeCanvas);
      resizeObserver.observe(canvas);
    } else window.addEventListener('resize', resizeCanvas);
    animationFrame.current = window.requestAnimationFrame(animate);
    return () => {
      window.cancelAnimationFrame(animationFrame.current);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [mode, manifest, reducedMotion, scrollScrub]);

  function onPointerDown(event) {
    if (mode !== 'canvas') return;
    dragging.current = true;
    setIsDragging(true);
    velocity.current = 0;
    previousPointer.current = { x: event.clientX, y: event.clientY, time: performance.now() };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function onPointerMove(event) {
    if (!dragging.current || !manifest) return;
    const now = performance.now();
    const dx = event.clientX - previousPointer.current.x;
    const dy = event.clientY - previousPointer.current.y;
    const elapsed = Math.max(1, now - previousPointer.current.time);
    const rect = event.currentTarget.getBoundingClientRect();
    const frameDelta = -(dx / Math.max(1, rect.width)) * manifest.frames * 1.5;
    position.current.frame += frameDelta;
    velocity.current = frameDelta / elapsed;
    if (manifest.rows > 1) {
      position.current.row = clamp(position.current.row + (dy / Math.max(1, rect.height)) * manifest.rows, 0, manifest.rows - 1);
    }
    previousPointer.current = { x: event.clientX, y: event.clientY, time: now };
  }

  function onPointerUp(event) {
    dragging.current = false;
    setIsDragging(false);
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  function onKeyDown(event) {
    if (!manifest || mode !== 'canvas') return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      position.current.frame += event.key === 'ArrowLeft' ? -1 : 1;
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      position.current.row = clamp(position.current.row + (event.key === 'ArrowUp' ? -1 : 1), 0, manifest.rows - 1);
    }
  }

  const totalFrames = manifest ? manifest.frames * manifest.rows : total;
  const progress = total ? Math.round((loaded / total) * 100) : 0;
  const textOpacity = scrollScrub ? clamp(.75 + scrollProgress * .25, 0, 1) : 1;
  const fallback = manifest?.staticFallback || '/assets/hero360/frame_000.svg';

  return (
    <section ref={sectionRef} className={`hero360-section ${scrollScrub ? 'hero360-scroll-scrub' : ''}`} style={scrollScrub ? { minHeight: '190vh' } : undefined}>
      <div className="hero360-sticky" style={{ '--hero-text-opacity': textOpacity, '--hero-text-offset': `${(1 - textOpacity) * 28}px` }}>
        <BackButton className="hero360-back-button" to="/" />
        <div className="hero360-copy">
          <p className="eyebrow">{siteConfig.brand.tagline}</p>
          <h1>{siteConfig.brand.name}<br /><em>{siteConfig.brand.slogan}</em></h1>
          <Link className="button button-primary hero360-cta" to="/catalogo">Ver colección <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="hero360-visual">
          <div className="hero360-canvas-wrap">
            {mode === 'canvas' && <canvas
              ref={canvasRef}
              className={`hero360-canvas ${isDragging ? 'is-dragging' : ''} ${scrollScrub ? 'has-scroll-scrub' : ''}`}
              role="slider"
              aria-label="Vista 360 de una joya. Usa las flechas o arrastra para girar."
              aria-valuemin={0}
              aria-valuemax={totalFrames - 1}
              aria-valuenow={currentRow * (manifest?.frames || 1) + currentFrame}
              tabIndex={0}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onKeyDown={onKeyDown}
            />}
            {mode === 'static' && <img className="hero360-static-image" src={fallback} alt={manifest?.staticAlt || `Joya de ${siteConfig.brand.name}`} />}
            {mode === 'loading' && <img className="hero360-static-image is-loading" src={fallback} alt="" aria-hidden="true" />}
            {mode === 'loading' && <div className="hero360-loading" role="status"><span>Cargando la pieza</span><div className="hero360-progress"><i style={{ width: `${progress}%` }} /></div><small>{progress}%</small></div>}
          </div>
          {mode === 'canvas' && <p className="hero360-instruction">Arrastra para girar <span aria-hidden="true">↔</span>{manifest?.rows > 1 && ' · Arrastra arriba o abajo para cambiar el ángulo'}</p>}
          {scrollScrub && <div className="hero360-scroll-hint" aria-hidden="true"><span>Desliza para descubrir</span><i style={{ transform: `scaleY(${scrollProgress})` }} /></div>}
          {error && <p className="hero360-fallback-note" role="status">Mostrando la imagen fija mientras se revisa la secuencia.</p>}
          {reducedMotion && <p className="hero360-fallback-note">Imagen fija para respetar tu preferencia de movimiento reducido.</p>}
        </div>
      </div>
    </section>
  );
}
