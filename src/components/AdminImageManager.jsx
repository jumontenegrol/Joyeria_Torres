import { useRef, useState } from 'react';
import { deleteProductImage, reorderExtraImages, uploadProductImage } from '../services/productImages.js';

const PHOTO_ROLES = [
  { role: 'principal', label: 'Principal', tip: 'Pieza sola, centrada y sobre fondo blanco. Recomendado.' },
  { role: 'hover', label: 'Hover', tip: 'Escena de marca sobre seda verde, macro o detalle.' },
  { role: 'caja', label: 'En caja', tip: 'La joya dentro de su estuche.' },
  { role: 'puesta', label: 'Puesta', tip: 'La pieza en mano, cuello, muñeca u oreja.' },
  { role: 'extra', label: 'Extras', tip: 'Detalles adicionales; puedes cambiar el orden.' },
];

export default function AdminImageManager({ productId, productName, images, setImages }) {
  const [busyRole, setBusyRole] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const inputRefs = useRef({});

  async function uploadFiles(role, fileList) {
    const selected = Array.from(fileList || []).filter((file) => file.type.startsWith('image/'));
    if (!selected.length) return;
    const roleImages = images.filter((image) => image.role === role).sort((a, b) => a.sort_order - b.sort_order);
    const queue = role === 'extra' ? selected : selected.slice(0, 1);
    setBusyRole(role);
    setError('');
    setNotice('');
    try {
      for (let index = 0; index < queue.length; index += 1) {
        const existingImage = role === 'extra' ? null : roleImages[0] || null;
        const sortOrder = role === 'extra' ? roleImages.length + index : 0;
        const image = await uploadProductImage({ productId, productName, role, file: queue[index], existingImage, sortOrder });
        setImages((current) => {
          const retained = role === 'extra' ? current : current.filter((item) => item.role !== role);
          return [...retained, image].sort((a, b) => a.sort_order - b.sort_order);
        });
      }
      setNotice(`${queue.length} ${queue.length === 1 ? 'imagen cargada' : 'imágenes cargadas'} en WebP.`);
    } catch (uploadError) {
      setError(uploadError.message || 'No pudimos subir la imagen.');
    } finally {
      setBusyRole('');
      if (inputRefs.current[role]) inputRefs.current[role].value = '';
    }
  }

  async function removeImage(image) {
    setBusyRole(image.role);
    setError('');
    setNotice('');
    try {
      await deleteProductImage(image);
      setImages((current) => current.filter((item) => item.id !== image.id));
      setNotice('Imagen eliminada.');
    } catch (deleteError) { setError(deleteError.message || 'No pudimos eliminar la imagen.'); }
    finally { setBusyRole(''); }
  }

  async function moveExtra(image, direction) {
    const extras = images.filter((item) => item.role === 'extra').sort((a, b) => a.sort_order - b.sort_order);
    const from = extras.findIndex((item) => item.id === image.id);
    const to = from + direction;
    if (to < 0 || to >= extras.length) return;
    [extras[from], extras[to]] = [extras[to], extras[from]];
    const reordered = extras.map((item, sort_order) => ({ ...item, sort_order }));
    setBusyRole('extra');
    setError('');
    try {
      await reorderExtraImages(reordered);
      setImages((current) => [...current.filter((item) => item.role !== 'extra'), ...reordered].sort((a, b) => a.sort_order - b.sort_order));
    } catch (orderError) { setError(orderError.message || 'No se pudo cambiar el orden.'); }
    finally { setBusyRole(''); }
  }

  return (
    <section className="admin-panel admin-images-panel" aria-labelledby="images-title">
      <div className="admin-section-heading"><div><p className="eyebrow">Imágenes del producto</p><h2 id="images-title">Fotos por uso</h2></div><span className="admin-panel-note">WebP · máx. 2000 px · ideal &lt; 400 KB</span></div>
      {error && <p className="admin-alert admin-alert-error" role="alert">{error}</p>}{notice && <p className="admin-alert admin-alert-success" role="status">{notice}</p>}
      <div className="admin-image-role-grid">{PHOTO_ROLES.map(({ role, label, tip }) => {
        const roleImages = images.filter((image) => image.role === role).sort((a, b) => a.sort_order - b.sort_order);
        return <div className={`admin-image-role role-${role}`} key={role}>
          <div className="admin-image-role-heading"><h3>{label}{role === 'principal' && <span className="required-mark">*</span>}</h3><span>{role === 'extra' ? `${roleImages.length} fotos` : roleImages.length ? 'Lista' : 'Pendiente'}</span></div>
          <p>{tip}</p>
          {roleImages.length > 0 && <div className="admin-image-previews">{roleImages.map((image, index) => <figure className="admin-image-preview" key={image.id}>
            <img src={image.url || '/assets/placeholders/jewelry.svg'} alt={image.alt || `Foto ${label.toLowerCase()} de ${productName}`} />
            <figcaption>{image.width && image.height ? `${image.width} × ${image.height}` : label}{image.compressedBytes ? ` · ${Math.round(image.compressedBytes / 1024)} KB` : ''}</figcaption>
            <div className="admin-image-actions">
              {role === 'extra' && <><button type="button" aria-label="Mover foto antes" disabled={index === 0 || busyRole === role} onClick={() => moveExtra(image, -1)}>↑</button><button type="button" aria-label="Mover foto después" disabled={index === roleImages.length - 1 || busyRole === role} onClick={() => moveExtra(image, 1)}>↓</button></>}
              <button type="button" disabled={busyRole === role} onClick={() => removeImage(image)}>Eliminar</button>
            </div>
          </figure>)}</div>}
          <label className="admin-dropzone" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); uploadFiles(role, event.dataTransfer.files); }}>
            <input ref={(element) => { inputRefs.current[role] = element; }} type="file" accept="image/*" multiple={role === 'extra'} onChange={(event) => uploadFiles(role, event.target.files)} />
            <span className="dropzone-icon" aria-hidden="true">＋</span><strong>{busyRole === role ? 'Procesando y subiendo…' : roleImages.length && role !== 'extra' ? 'Reemplazar foto' : 'Arrastra o elige una foto'}</strong><small>{role === 'extra' ? 'Puedes seleccionar varias' : 'Una foto · WebP'}</small>
          </label>
        </div>;
      })}</div>
      <p className="admin-form-hint">La foto principal debería tener fondo blanco. La recomendación es visual; no impide guardar.</p>
    </section>
  );
}
