import { useEffect, useRef, useState } from 'react';
import type { FichaJ, Jugada, Punto } from '../modelo';
import { CAMPO, distancia, espacios, lineasDePase, posEn, trazado } from '../tactica';

export interface Ver { pases: boolean; espacios: boolean; nombres: boolean }
export const TINTE = { propio: ['#1f4fe0', '#fff'], rival: ['#ffc800', '#12211b'], portero: ['#12211b', '#fff'], porteroR: ['#8a2c0d', '#fff'] } as const;
export const tinte = (f: FichaJ) => TINTE[f.n === '1' ? (f.e === 'propio' ? 'portero' : 'porteroR') : f.e === 'propio' ? 'propio' : 'rival'];
export const LINEA = { libre: '#fff', justa: '#ffc800', cortada: '#ff8a5c' };

/** Mueve una ficha. Si lleva el balón, el balón va con ella; si sueltas el balón cerca de alguien, se lo queda. */
export function mover(j: Jugada, paso: number, id: string, p: Punto): Jugada {
  const pos = { ...j.pasos[paso].pos }, antes = pos[id]; pos[id] = p;
  if (id !== 'B' && pos.B && antes && distancia(j.tam, antes, pos.B) < 2.5) pos.B = [Math.min(100, Math.max(0, p[0] + pos.B[0] - antes[0])), Math.min(100, Math.max(0, p[1] + pos.B[1] - antes[1]))];
  return { ...j, pasos: j.pasos.map((x, i) => (i === paso ? { ...x, pos } : x)) };
}

/** Pizarra plana. En pantallas estrechas el campo se pone de pie, atacando hacia arriba. */
export function CampoTactico({ j, t, ver, nombre, mini, sel, elige, pon, zona = 'todo' }: { j: Jugada; t: number; ver?: Ver; nombre?: (n: string) => string | undefined; mini?: boolean; sel?: string; elige?: (id: string) => void; pon?: (id: string, p: Punto, primero: boolean) => void; zona?: 'todo' | 'ataque' | 'defensa' }) {
  const { L, W, meta } = CAMPO[j.tam], svg = useRef<SVGSVGElement>(null), caja = useRef<HTMLDivElement>(null), [pie, depie] = useState(false), [cog, coge] = useState<string | null>(null), primero = useRef(true);
  useEffect(() => { if (mini || !caja.current) return; const o = new ResizeObserver(([e]) => depie(e.contentRect.width < 560)); o.observe(caja.current); return () => o.disconnect(); }, [mini]);
  const paso = Math.max(0, Math.min(j.pasos.length - 1, Math.floor(t))), quieto = t === paso, pos = posEn(j, t), ant = quieto && paso > 0 ? j.pasos[paso - 1].pos : null;
  const X = (p: Punto) => (pie ? p[1] / 100 * W : p[0] / 100 * L), Y = (p: Punto) => (pie ? L - p[0] / 100 * L : p[1] / 100 * W);
  const r = mini ? 2.5 : pie ? 2.55 : j.tam === 11 ? 1.95 : 1.55, k = r / 1.95;
  const [x0, x1] = zona === 'ataque' ? [L / 2 - 6, L] : zona === 'defensa' ? [0, L / 2 + 6] : [0, L];
  const vb = pie ? [-2.5, L - x1 - 3, W + 5, x1 - x0 + 6] : [x0 - 3, -2.5, x1 - x0 + 6, W + 5];
  const punto = (e: React.PointerEvent): Punto => { const b = svg.current!.getBoundingClientRect(), sx = vb[0] + (e.clientX - b.left) / b.width * vb[2], sy = vb[1] + (e.clientY - b.top) / b.height * vb[3], c = (v: number) => Math.round(Math.min(100, Math.max(0, v)) * 10) / 10; return pie ? [c((L - sy) / L * 100), c(sx / W * 100)] : [c(sx / L * 100), c(sy / W * 100)]; };
  const lp = ver?.pases ? lineasDePase(j, pos) : null, es = ver?.espacios ? espacios(j, pos) : null;
  const gid = 'c' + j.id;
  const flecha = (a: Punto, b: Punto, col: string, w: number, dash?: string, key?: string) => { const ax = X(a), ay = Y(a), bx = X(b), by = Y(b), l = Math.hypot(bx - ax, by - ay); if (l < 1.6) return null; const dx = (bx - ax) / l, dy = (by - ay) / l, q = 1.5 * k; return <g key={key}><path d={`M${ax} ${ay}L${bx - dx * q} ${by - dy * q}`} stroke={col} strokeWidth={w * k} strokeDasharray={dash} fill="none" /><path d={`M${bx} ${by}L${bx - dx * q * 1.3 - dy * q * 0.6} ${by - dy * q * 1.3 + dx * q * 0.6}L${bx - dx * q * 1.3 + dy * q * 0.6} ${by - dy * q * 1.3 - dx * q * 0.6}Z`} fill={col} /></g>; };
  const llevaba = ant ? lineasDePase(j, ant)?.de.id : undefined, lleva = lineasDePase(j, pos)?.de.id;
  return <div ref={caja} className={'tactico' + (mini ? ' mini' : '')}>
    <svg ref={svg} viewBox={vb.join(' ')} role={pon ? 'group' : 'img'} aria-label={`Campo: ${j.titulo}. ${j.pasos[paso].texto}`} style={mini ? { pointerEvents: 'none' } : { maxHeight: pie ? undefined : '62dvh', touchAction: pon ? 'none' : undefined }}
      onPointerMove={(e) => { if (cog && pon) { pon(cog, punto(e), primero.current); primero.current = false; } }} onPointerUp={() => coge(null)} onPointerCancel={() => coge(null)}>
      <defs><pattern id={gid} width={pie ? W : L / 10} height={pie ? L / 10 : W} patternUnits="userSpaceOnUse"><rect width={pie ? W : L / 10} height={pie ? L / 10 : W} fill="#1f8059" /><rect width={pie ? W : L / 20} height={pie ? L / 20 : W} fill="#1b7a55" /></pattern></defs>
      <rect x={vb[0]} y={vb[1]} width={vb[2]} height={vb[3]} fill="#176a49" /><rect width={pie ? W : L} height={pie ? L : W} fill={`url(#${gid})`} />
      {es && <g opacity=".42">{es.g.map((g, i) => { const cx = i % es.nx, cy = Math.floor(i / es.nx), w = L / es.nx, h = W / es.ny; return <rect key={i} x={pie ? cy * h : cx * w} y={pie ? L - (cx + 1) * w : cy * h} width={(pie ? h : w) + 0.06} height={(pie ? w : h) + 0.06} fill={g === 'propio' ? '#1f4fe0' : '#ffc800'} />; })}</g>}
      <g transform={pie ? `translate(0 ${L}) rotate(-90)` : undefined} fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth={mini ? 0.45 : 0.28}><path d={trazado(j.tam)} />{[[-1.8, 1.8], [L, 1.8]].map(([x, w]) => <rect key={x} x={x} y={W / 2 - meta / 2} width={w} height={meta} fill="rgba(255,255,255,.35)" />)}</g>
      {ant && j.fichas.map((f) => f.e !== 'balon' && flecha(ant[f.id], pos[f.id], f.e === 'propio' ? '#dfe8ff' : '#ffe27a', f.id === lleva && lleva === llevaba ? 0.55 : 0.3, f.id === lleva && lleva === llevaba ? undefined : '1.1 .9', f.id))}
      {ant && lleva !== llevaba && flecha(ant.B, pos.B, '#fff', 0.55)}
      {lp?.xs.map((l) => <path key={l.a} d={`M${X(pos.B)} ${Y(pos.B)}L${X(pos[l.a])} ${Y(pos[l.a])}`} stroke={LINEA[l.estado]} strokeWidth={l.estado === 'libre' ? 0.6 * k : 0.35 * k} strokeDasharray={l.estado === 'libre' ? undefined : l.estado === 'justa' ? '1.6 .8' : '.3 1.2'} opacity=".95" />)}
      {j.fichas.map((f) => { const p = pos[f.id]; if (!p) return null; const x = X(p), y = Y(p), nom = f.e === 'propio' && ver?.nombres ? nombre?.(f.n) : undefined;
        return <g key={f.id} tabIndex={pon ? 0 : undefined} role={pon ? 'button' : undefined} aria-label={f.e === 'balon' ? 'Balón' : `${f.e === 'propio' ? 'Jugador' : 'Rival'} ${f.n}`} style={pon ? { cursor: 'grab' } : undefined}
          onPointerDown={(e) => { if (!pon) return; e.stopPropagation(); svg.current!.setPointerCapture(e.pointerId); primero.current = true; coge(f.id); elige?.(f.id); }}
          onKeyDown={(e) => { const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key]; if (!d || !pon) return; e.preventDefault(); elige?.(f.id); const [a, b] = pie ? [-d[1], d[0]] : d; pon(f.id, [Math.min(100, Math.max(0, p[0] + a)), Math.min(100, Math.max(0, p[1] + b * 1.5))], !e.repeat); }}>
          {f.e === 'balon' ? <>{pon && <circle cx={x} cy={y} r={r * 1.15} fill="transparent" />}<circle cx={x} cy={y} r={r * 0.48} fill="#fff" stroke="#12211b" strokeWidth={0.3 * k} /></> : <>
            {pon && <circle cx={x} cy={y} r={r * 1.45} fill="transparent" />}{sel === f.id && <circle cx={x} cy={y} r={r * 1.35} fill="none" stroke="#fff" strokeWidth={0.35 * k} strokeDasharray=".8 .5" />}
            <circle className="cuerpo-f" cx={x} cy={y} r={r} fill={tinte(f)[0]} stroke="#fff" strokeWidth={0.28 * k} /><text x={x} y={y + r * 0.36} textAnchor="middle" fontSize={r * 1.08} fontWeight="700" fill={tinte(f)[1]}>{f.n}</text>
            {nom && <text x={x} y={y + r * 2.05} textAnchor="middle" fontSize={r * 0.95} fontWeight="700" fill="#fff" stroke="#0e4d3a" strokeWidth={r * 0.2} paintOrder="stroke">{nom}</text>}</>}
        </g>; })}
    </svg></div>;
}
