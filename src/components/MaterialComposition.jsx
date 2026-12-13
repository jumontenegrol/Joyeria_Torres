const CIRCUMFERENCE = 2 * Math.PI * 46;

function formatPercent(value) {
  return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(value);
}

function getMetalLaw(material) {
  if (material.kind !== 'metal') return null;
  if (/oro\s*18k/i.test(material.name)) return 'Ley 18K · 75 % de oro';
  if (/oro\s*14k/i.test(material.name)) return 'Ley 14K · 58,5 % de oro';
  if (/plata\s*925/i.test(material.name)) return 'Ley 925 · 92,5 % de plata';
  return null;
}

export default function MaterialComposition({ materials = [], idPrefix = 'materials' }) {
  const titleId = `${idPrefix}-title`;
  const percentageMaterials = materials.filter((material) => material.percentage !== null && material.percentage !== undefined && Number(material.percentage) > 0);
  const total = percentageMaterials.reduce((sum, material) => sum + Number(material.percentage), 0);
  const remainder = Math.max(0, 100 - total);
  const segments = [
    ...percentageMaterials.map((material) => ({ ...material, amount: Number(material.percentage) })),
    ...(remainder > 0 ? [{ id: 'other', name: 'Otros', kind: 'otro', color_hex: null, amount: remainder }] : []),
  ];
  const stones = materials.filter((material) => material.kind === 'piedra');
  const laws = materials.map(getMetalLaw).filter(Boolean);
  const accessibleLabel = segments.length
    ? `Composición: ${segments.map((segment) => `${segment.name} ${formatPercent(segment.amount)} por ciento`).join(', ')}`
    : 'Composición de materiales no especificada';

  let offset = 0;
  return (
    <section className="material-composition" aria-labelledby={titleId}>
      <div className="detail-section-heading"><p className="eyebrow">Conoce sus materiales</p><h2 id={titleId}>Composición</h2></div>
      {segments.length > 0 ? (
        <div className="composition-layout">
          <svg className="composition-chart" viewBox="0 0 120 120" role="img" aria-label={accessibleLabel}>
            <title>{accessibleLabel}</title>
            <circle className="composition-track" cx="60" cy="60" r="46" />
            <g transform="rotate(-90 60 60)">
              {segments.map((segment) => {
                const length = CIRCUMFERENCE * segment.amount / 100;
                const circle = <circle
                  key={segment.id || segment.name}
                  className="composition-segment"
                  cx="60" cy="60" r="46"
                  stroke={segment.color_hex || 'var(--color-emerald)'}
                  strokeDasharray={`${length} ${CIRCUMFERENCE - length}`}
                  strokeDashoffset={-offset}
                />;
                offset += length;
                return circle;
              })}
            </g>
            <text className="composition-center-value" x="60" y="57">{total > 0 ? `${formatPercent(total)}%` : '—'}</text>
            <text className="composition-center-label" x="60" y="72">metales</text>
          </svg>
          <div className="composition-legend">
            {segments.map((segment) => <div className="composition-row" key={segment.id || segment.name}>
              <span className="composition-dot" style={{ backgroundColor: segment.color_hex || 'var(--color-emerald)' }} aria-hidden="true" />
              <span>{segment.name}</span><strong>{formatPercent(segment.amount)} %</strong>
            </div>)}
          </div>
        </div>
      ) : <p className="detail-muted">La composición porcentual no está especificada.</p>}

      {laws.length > 0 && <div className="metal-laws">{[...new Set(laws)].map((law) => <span className="metal-law" key={law}>{law}</span>)}</div>}

      {stones.length > 0 && <div className="stone-details"><h3>Piedras</h3><div className="stone-chips">{stones.map((stone) => <span className="stone-chip" key={stone.id || stone.name}>
        <span className="stone-chip-dot" style={{ backgroundColor: stone.color_hex || 'var(--color-gold)' }} aria-hidden="true" />
        <strong>{stone.name}</strong>{stone.detail && <span>{stone.detail}</span>}
      </span>)}</div></div>}
    </section>
  );
}
