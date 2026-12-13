import { mkdir, writeFile } from 'node:fs/promises';

const outputDirectory = new URL('../public/assets/hero360/', import.meta.url);
const frameCount = 36;
await mkdir(outputDirectory, { recursive: true });

for (let frame = 0; frame < frameCount; frame += 1) {
  const angle = (frame / frameCount) * Math.PI * 2;
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const width = 92 + Math.abs(cosine) * 74;
  const height = 31 + Math.abs(cosine) * 13;
  const gemX = 400 + Math.round(sine * 22);
  const gemY = 303 + Math.round((1 - Math.abs(cosine)) * 16);
  const rotation = Math.round(sine * 6);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" role="img" aria-labelledby="title">
  <title id="title">Placeholder de anillo, cuadro ${String(frame).padStart(3, '0')}</title>
  <defs>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f1d785"/><stop offset=".42" stop-color="#b88a25"/><stop offset=".7" stop-color="#e5c361"/><stop offset="1" stop-color="#8c6416"/></linearGradient>
    <linearGradient id="stone" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e3f4e8"/><stop offset=".5" stop-color="#14723b"/><stop offset="1" stop-color="#03452a"/></linearGradient>
    <filter id="shadow" x="-.3" y="-.3" width="1.6" height="1.8"><feGaussianBlur stdDeviation="14"/></filter>
  </defs>
  <rect width="800" height="800" fill="#ffffff"/>
  <ellipse cx="400" cy="560" rx="190" ry="28" fill="#1e1e1e" opacity=".09" filter="url(#shadow)"/>
  <g transform="rotate(${rotation} 400 430)">
    <ellipse cx="400" cy="480" rx="${width}" ry="${height}" fill="none" stroke="#705018" stroke-width="48" opacity=".26"/>
    <ellipse cx="400" cy="465" rx="${width}" ry="${height}" fill="none" stroke="url(#gold)" stroke-width="39"/>
    <ellipse cx="400" cy="463" rx="${Math.max(54, width - 20)}" ry="${Math.max(14, height - 14)}" fill="none" stroke="#f2db91" stroke-width="5" opacity=".8"/>
    <path d="M${gemX - 36} ${gemY + 42} Q${gemX} ${gemY + 68} ${gemX + 36} ${gemY + 42}" fill="none" stroke="url(#gold)" stroke-width="13" stroke-linecap="round"/>
    <path d="M${gemX - 27} ${gemY + 26} L${gemX - 18} ${gemY - 8} L${gemX + 18} ${gemY - 8} L${gemX + 27} ${gemY + 26} Z" fill="url(#stone)" stroke="url(#gold)" stroke-width="8" stroke-linejoin="round"/>
    <path d="M${gemX - 18} ${gemY - 8} L${gemX} ${gemY + 25} L${gemX + 18} ${gemY - 8}" fill="none" stroke="#d8efdc" stroke-width="3" opacity=".75"/>
    <path d="M${gemX - 40} ${gemY + 6} L${gemX - 30} ${gemY - 5} M${gemX + 40} ${gemY + 6} L${gemX + 30} ${gemY - 5}" stroke="url(#gold)" stroke-width="8" stroke-linecap="round"/>
  </g>
</svg>`;
  await writeFile(new URL(`frame_${String(frame).padStart(3, '0')}.svg`, outputDirectory), svg);
}
