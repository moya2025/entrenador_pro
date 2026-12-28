import { useRef, useState } from 'react';
import { nuevoId, type FichaP, type Tarea, type TipoAccion, type TipoFicha } from '../modelo';

const COL: Record<string, [string, string]> = { propio: ['#1f4fe0', '#fff'], rival: ['#ffc800', '#12211b'], portero: ['#12211b', '#fff'], comodin: ['#fff', '#12211b'] };
const NOMBRE: Record<TipoFicha, string> = { propio: 'Jugador', rival: 'Rival', portero: 'Portero', comodin: 'Comodín', balon: 'Balón', cono: 'Cono', porteria: 'Portería' };
const ACC: Record<TipoAccion, string> = { pase: 'Pase', conduccion: 'Conducción', desmarque: 'Desmarque', tiro: 'Tiro' };
type Util = 'mover' | 'borrar' | TipoFicha | TipoAccion;
const esAccion = (u: Util): u is TipoAccion => u in ACC;

export function Pizarra({ t, pon, mini }: { t: Tarea; pon?: (t: Tarea) => void; mini?: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const [u, elige] = useState<Util>('mover');
  const [cog, coge] = useState<string | null>(null);
  const [traza, dibuja] = useState<null | { x1: number; y1: number; x2: number; y2: number }>(null);
  const W = 1000, H = Math.round(W / Math.min(2, Math.max(1.1, t.largo / t.ancho))), m = 24;
  const px = (x: number) => m + (x / 100) * (W - 2 * m), py = (y: number) => m + (y / 100) * (H - 2 * m);
  const lim = (v: number, a: number, b: number) => Math.round(Math.min(b, Math.max(a, v)) * 10) / 10;
  const punto = (e: React.PointerEvent) => { const r = svg.current!.getBoundingClientRect(); return { x: lim(((e.clientX - r.left) / r.width * W - m) / (W - 2 * m) * 100, 1, 99), y: lim(((e.clientY - r.top) / r.height * H - m) / (H - 2 * m) * 100, 3, 97) }; };
  const mueve = (id: string, x: number, y: number) => pon?.({ ...t, fichas: t.fichas.map((f) => f.id === id ? { ...f, x, y } : f) });
  const siguiente = (e: TipoFicha) => { const n = t.fichas.filter((f) => f.e === e).map((f) => +f.n || 0); if (e === 'comodin') return 'C'; if (!['propio', 'rival', 'portero'].includes(e)) return ''; let i = e === 'portero' ? 1 : 2; while (n.includes(i)) i++; return String(i); };
  const baja = (e: React.PointerEvent) => {
    if (!pon) return; const p = punto(e);
    if (esAccion(u)) { svg.current!.setPointerCapture(e.pointerId); dibuja({ x1: p.x, y1: p.y, x2: p.x, y2: p.y }); }
    else if (u !== 'mover' && u !== 'borrar') pon({ ...t, fichas: [...t.fichas, { id: nuevoId(), e: u, n: siguiente(u), ...p }] });
  };
  const sigue = (e: React.PointerEvent) => { if (cog) { const p = punto(e); mueve(cog, p.x, p.y); } else if (traza) { const p = punto(e); dibuja({ ...traza, x2: p.x, y2: p.y }); } };
  const sube = () => { coge(null); if (traza && esAccion(u)) { if (Math.hypot(traza.x2 - traza.x1, traza.y2 - traza.y1) > 4) pon?.({ ...t, acciones: [...t.acciones, { id: nuevoId(), tipo: u, ...traza }] }); dibuja(null); } };

  const flecha = (a: { x1: number; y1: number; x2: number; y2: number }, tipo: TipoAccion, k: string) => {
    const x1 = px(a.x1), y1 = py(a.y1), x2 = px(a.x2), y2 = py(a.y2), L = Math.hypot(x2 - x1, y2 - y1) || 1, dx = (x2 - x1) / L, dy = (y2 - y1) / L;
    const fx = x2 - dx * 14, fy = y2 - dy * 14; let d = `M${x1} ${y1}L${fx} ${fy}`;
    if (tipo === 'conduccion') { d = `M${x1} ${y1}`; const n = Math.max(2, Math.round(L / 26)); for (let i = 1; i <= n; i++) { const q = i / n * (L - 14), s = i === n ? 0 : (i % 2 ? 9 : -9); d += `L${x1 + dx * q - dy * s} ${y1 + dy * q + dx * s}`; } }
    return <g key={k} onPointerDown={(e) => { if (u === 'borrar' && pon) { e.stopPropagation(); pon({ ...t, acciones: t.acciones.filter((z) => z.id !== k) }); } }}>
      {pon && <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke="transparent" strokeWidth="34" />}
      <path d={d} fill="none" stroke="#fff" strokeWidth={tipo === 'tiro' ? 9 : 5} strokeDasharray={tipo === 'desmarque' ? '14 12' : undefined} strokeLinejoin="round" />
      <path d={`M${x2} ${y2}L${x2 - dx * 26 - dy * 13} ${y2 - dy * 26 + dx * 13}L${x2 - dx * 26 + dy * 13} ${y2 - dy * 26 - dx * 13}Z`} fill="#fff" /></g>;
  };
  const dibujo = (f: FichaP) => {
    const x = px(f.x), y = py(f.y), R = mini ? 27 : 25;
    if (f.e === 'balon') return <><circle cx={x} cy={y} r="13" fill="#fff" stroke="#12211b" strokeWidth="4" /><circle cx={x} cy={y} r="26" fill="transparent" /></>;
    if (f.e === 'cono') return <><path d={`M${x - 14} ${y + 12}L${x} ${y - 15}L${x + 14} ${y + 12}Z`} fill="#ff8a5c" /><circle cx={x} cy={y} r="24" fill="transparent" /></>;
    if (f.e === 'porteria') return <rect x={x - 11} y={y - (t.ancho > 26 ? 46 : 32)} width="22" height={t.ancho > 26 ? 92 : 64} fill="rgba(255,255,255,.35)" stroke="#fff" strokeWidth="5" />;
    const [a, b] = COL[f.e];
    return <><circle cx={x} cy={y} r={R} fill={a} stroke="#fff" strokeWidth="3.5" /><text x={x} y={y + 9} textAnchor="middle" fontSize="26" fontWeight="700" fill={b}>{f.n}</text></>;
  };
  return <div className="pila">
    {pon && <div className="pila noimp" style={{ gap: 8 }}>
      <div className="fila" style={{ gap: 6 }} role="group" aria-label="Herramientas">
        {([['mover', 'Mover'], ['propio', 'Jugador'], ['rival', 'Rival'], ['portero', 'Portero'], ['comodin', 'Comodín'], ['pase', 'Pase'], ['conduccion', 'Conducción'], ['desmarque', 'Desmarque'], ['tiro', 'Tiro'], ['cono', 'Cono'], ['balon', 'Balón'], ['porteria', 'Portería'], ['borrar', 'Borrar']] as [Util, string][]).map(([k, n]) => <button key={k} className={'b p' + (u === k ? ' on' : '')} aria-pressed={u === k} onClick={() => elige(k)}>{n}</button>)}
      </div>
      <p className="nota">{u === 'mover' ? 'Arrastra las fichas. Con teclado, usa las flechas.' : u === 'borrar' ? 'Toca lo que quieras quitar.' : esAccion(u) ? `Arrastra en el campo para dibujar: ${ACC[u].toLowerCase()}.` : `Toca el campo para colocar: ${NOMBRE[u].toLowerCase()}.`}</p>
    </div>}
    <svg ref={svg} className={'piz' + (mini ? ' mini' : '')} viewBox={`0 0 ${W} ${H}`} role={pon ? 'group' : 'img'} aria-label={`Pizarra: ${t.titulo}`} onPointerDown={baja} onPointerMove={sigue} onPointerUp={sube} onPointerCancel={sube} style={{ maxWidth: `max(280px, calc(${mini ? 47 : 50}dvh * ${(W / H).toFixed(3)}))`, pointerEvents: mini ? 'none' : undefined }}>
      <rect x={m} y={m} width={W - 2 * m} height={H - 2 * m} fill="rgba(255,255,255,.07)" stroke="#fff" strokeOpacity=".7" strokeWidth="4" />
      {t.acciones.map((a) => flecha(a, a.tipo, a.id))}
      {traza && esAccion(u) && flecha(traza, u, 'traza')}
      {t.fichas.map((f) => <g key={f.id} tabIndex={pon ? 0 : undefined} role={pon ? 'button' : undefined} aria-label={`${NOMBRE[f.e]} ${f.n}`}
        onPointerDown={(e) => { if (!pon) return; if (u === 'borrar') { e.stopPropagation(); pon({ ...t, fichas: t.fichas.filter((z) => z.id !== f.id) }); } else if (u === 'mover') { e.stopPropagation(); svg.current!.setPointerCapture(e.pointerId); coge(f.id); } }}
        onKeyDown={(e) => { const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1.5], ArrowDown: [0, 1.5] } as Record<string, number[]>)[e.key]; if (d && pon) { e.preventDefault(); mueve(f.id, lim(f.x + d[0], 1, 99), lim(f.y + d[1], 3, 97)); } if ((e.key === 'Delete' || e.key === 'Backspace') && pon) pon({ ...t, fichas: t.fichas.filter((z) => z.id !== f.id) }); }}>{dibujo(f)}</g>)}
    </svg>
  </div>;
}
