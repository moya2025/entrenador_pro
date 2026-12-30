import { useState } from 'react';
import { jugadoL, mios, nombreL } from '../liga';
import type { Liga } from '../modelo';
import { enTexto } from '../reglas';

/** Goles de cada partido: los nuestros hacia arriba y los suyos hacia abajo. */
export function GolesPorPartido({ L }: { L: Liga }) {
  const xs = mios(L).filter(jugadoL).sort((a, b) => a.f.localeCompare(b.f)).map((x) => ({ x, r: nombreL(L, x.l === L.propio ? x.v : x.l), gf: x.l === L.propio ? x.gl! : x.gv!, gc: x.l === L.propio ? x.gv! : x.gl! })), [k, toca] = useState<number | null>(null);
  if (xs.length < 3) return null; const mf = Math.max(2, ...xs.map((x) => x.gf)), mc = Math.max(2, ...xs.map((x) => x.gc)), W = innerWidth < 700 ? 370 : 640, u = Math.min(16, 200 / (mf + mc)), y0 = 26 + mf * u, H = y0 + mc * u + 46, p = (W - 8) / xs.length, an = Math.min(26, p - 7), s = k === null ? null : xs[k];
  const barra = (x: number, y: number, h: number, sube: boolean) => { const r = Math.min(4, h); return sube ? `M${x} ${y + h}v${-(h - r)}q0 ${-r} ${r} ${-r}h${an - 2 * r}q${r} 0 ${r} ${r}v${h - r}z` : `M${x} ${y}v${h - r}q0 ${r} ${r} ${r}h${an - 2 * r}q${r} 0 ${r} ${-r}v${-(h - r)}z`; };
  return <figure className="graf"><figcaption><h2>Goles en cada partido</h2><span className="ley"><i style={{ background: '#1f4fe0' }} />Vuestros<i style={{ background: '#c2410c' }} />Del rival</span></figcaption>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={xs.map((x) => `${x.r}: ${x.gf} a ${x.gc}`).join('. ')} onPointerLeave={() => toca(null)}>{xs.map((x, i) => { const cx = 4 + p * i + p / 2, l = cx - an / 2; return <g key={i} onPointerEnter={() => toca(i)} onPointerDown={() => toca(i)}><rect x={4 + p * i} y="0" width={p} height={H} fill={k === i ? '#e8edea' : 'transparent'} rx="6" />{x.gf > 0 && <path d={barra(l, y0 - 1 - x.gf * u, x.gf * u, true)} fill="#1f4fe0" />}{x.gc > 0 && <path d={barra(l, y0 + 1, x.gc * u, false)} fill="#c2410c" />}<text x={cx} y={y0 - 7 - x.gf * u} textAnchor="middle">{x.gf}</text><text x={cx} y={y0 + 17 + x.gc * u} textAnchor="middle">{x.gc}</text><text x={cx} y={H - 4} textAnchor="middle" className="eje">J{x.x.j}</text></g>; })}<line x1="4" x2={W - 4} y1={y0} y2={y0} stroke="#8a9a92" /></svg>
    <p className="nota" aria-live="polite">{s ? `${s.r}, ${enTexto(s.x.f).replace(/^\S+ /, '')}, ${s.x.l === L.propio ? 'en casa' : 'fuera'}: ${s.gf} a ${s.gc}.` : 'Toca una barra para ver contra quién fue.'}</p></figure>;
}
