// Geometría del campo y de las jugadas. Todo se calcula, sin IA.
import { nuevoId, type FichaJ, type Jugada, type Momento, type Punto } from './modelo';

export const CAMPO = { 11: { L: 105, W: 68, meta: 7.32 }, 8: { L: 62, W: 42, meta: 6 }, 7: { L: 62, W: 42, meta: 6 } } as const;

/** Líneas del campo en metros, como trazado SVG. Sirve igual para la pizarra y para el césped en 3D. */
export function trazado(tam: 11 | 8 | 7): string {
  const { L, W } = CAMPO[tam], c = W / 2, g = tam === 11, aL = g ? 16.5 : 10, aW = g ? 40.32 : 24, pL = g ? 5.5 : 4, pW = g ? 18.32 : 12, r = g ? 9.15 : 6, pen = g ? 11 : 8;
  const lado = (x: number, s: 1 | -1) => {
    const d = aL - pen, h = r > d ? Math.sqrt(r * r - d * d) : 0;
    return `M${x} ${c - aW / 2}H${x + s * aL}V${c + aW / 2}H${x}M${x} ${c - pW / 2}H${x + s * pL}V${c + pW / 2}H${x}` + (h ? `M${x + s * aL} ${c - h}A${r} ${r} 0 0 ${s > 0 ? 1 : 0} ${x + s * aL} ${c + h}` : '') + `M${x + s * pen - 0.2} ${c}h.4`;
  };
  return `M0 0H${L}V${W}H0ZM${L / 2} 0V${W}M${L / 2 - r} ${c}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0M${L / 2 - 0.2} ${c}h.4${lado(0, 1)}${lado(L, -1)}M0 1A1 1 0 0 0 1 0M${L - 1} 0A1 1 0 0 0 ${L} 1M${L} ${W - 1}A1 1 0 0 0 ${L - 1} ${W}M1 ${W}A1 1 0 0 0 0 ${W - 1}`;
}

type D = [number, number, number];
const F = (s: string): D[] => s.split(' ').map((x) => { const [n, p] = x.split('@'), [a, b] = p.split(',').map(Number); return [+n, a, b]; });
/** Posiciones atacando hacia la derecha. */
export const SISTEMAS: Record<string, { tam: 11 | 8 | 7; p: D[] }> = {
  '1-4-3-3': { tam: 11, p: F('1@5,50 2@28,85 4@22,62 5@22,38 3@28,15 6@38,50 8@50,68 10@50,32 7@68,85 9@74,50 11@68,15') },
  '1-4-4-2': { tam: 11, p: F('1@5,50 2@26,84 4@22,61 5@22,39 3@26,16 7@50,84 8@46,60 6@46,40 11@50,16 9@66,58 10@66,42') },
  '1-4-2-3-1': { tam: 11, p: F('1@5,50 2@28,85 4@22,61 5@22,39 3@28,15 8@40,60 6@40,40 7@60,82 10@58,50 11@60,18 9@73,50') },
  '1-3-5-2': { tam: 11, p: F('1@5,50 4@22,72 5@20,50 3@22,28 2@46,90 11@46,10 6@38,50 8@50,66 10@50,34 9@70,58 7@70,42') },
  '1-5-3-2': { tam: 11, p: F('1@5,50 2@26,88 4@20,68 5@18,50 6@20,32 3@26,12 8@44,68 7@42,50 10@44,32 9@64,58 11@64,42') },
  'F8 1-3-3-1': { tam: 8, p: F('1@5,50 2@28,78 4@24,50 3@28,22 7@52,80 6@46,50 11@52,20 9@72,50') },
  'F7 1-2-3-1': { tam: 7, p: F('1@5,50 4@26,68 5@26,32 7@50,82 6@46,50 11@50,18 9@72,50') },
};

/** «P4:30,40 R9:50,50 B:20,50» → posiciones. */
export const posDe = (s: string): Record<string, Punto> => Object.fromEntries(s.trim().split(/\s+/).filter(Boolean).map((x) => { const [k, v] = x.split(':'), [a, b] = v.split(',').map(Number); return [k, [a, b] as Punto]; }));

export interface Receta { titulo: string; momento: Momento; sistema: string; rival: string; nota?: string; pasos: { t: string; m: Record<string, Punto>; s?: number }[] }
export function jugadaDe(r: Receta, origen: Jugada['origen'], id = nuevoId()): Jugada {
  const a = SISTEMAS[r.sistema] ?? SISTEMAS['1-4-3-3'], b = r.rival === 'sin' ? null : SISTEMAS[r.rival]?.tam === a.tam ? SISTEMAS[r.rival] : Object.values(SISTEMAS).find((x) => x.tam === a.tam)!;
  const pos: Record<string, Punto> = {}, fichas: FichaJ[] = [];
  for (const [n, x, y] of a.p) { fichas.push({ id: 'P' + n, e: 'propio', n: String(n) }); pos['P' + n] = [x, y]; }
  for (const [n, x, y] of b?.p ?? []) { fichas.push({ id: 'R' + n, e: 'rival', n: String(n) }); pos['R' + n] = [100 - x, 100 - y]; }
  fichas.push({ id: 'B', e: 'balon', n: '' }); pos.B = [pos.P6 ? pos.P6[0] + 1.5 : 50, 50];
  let act = pos;
  const pasos = (r.pasos.length ? r.pasos : [{ t: '', m: {} }]).map((p, i) => {
    act = { ...act }; for (const [k, v] of Object.entries(p.m)) if (k in pos) act[k] = v;
    return { id: 'p' + i, pos: act, texto: p.t, seg: p.s ?? 2 };
  });
  return { id, titulo: r.titulo, momento: r.momento, tam: a.tam, fichas, pasos, nota: r.nota ?? '', origen };
}

const suave = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
/** Posiciones en el instante t: 1,5 es la mitad del camino entre el paso 1 y el 2. */
export function posEn(j: Jugada, t: number): Record<string, Punto> {
  const i = Math.max(0, Math.min(j.pasos.length - 1, Math.floor(t))), a = j.pasos[i], b = j.pasos[i + 1], k = t - i;
  if (!b || k <= 0) return a.pos;
  const q = suave(Math.min(1, k)), qb = Math.min(1, k * 1.25);
  return Object.fromEntries(Object.entries(a.pos).map(([id, p]) => { const f = b.pos[id] ?? p, z = id === 'B' ? qb : q; return [id, [p[0] + (f[0] - p[0]) * z, p[1] + (f[1] - p[1]) * z] as Punto]; }));
}

const m = (tam: 11 | 8 | 7, p: Punto): Punto => [p[0] / 100 * CAMPO[tam].L, p[1] / 100 * CAMPO[tam].W];
export const distancia = (tam: 11 | 8 | 7, a: Punto, b: Punto) => { const p = m(tam, a), q = m(tam, b); return Math.hypot(p[0] - q[0], p[1] - q[1]); };
/** Quién tiene el balón: el más cercano, a menos de 2,5 metros. */
export function portador(j: Jugada, pos: Record<string, Punto>): FichaJ | null {
  if (!pos.B) return null; let mejor: FichaJ | null = null, d = 2.5;
  for (const f of j.fichas) if (f.e !== 'balon' && pos[f.id]) { const x = distancia(j.tam, pos[f.id], pos.B); if (x < d) { d = x; mejor = f; } }
  return mejor;
}
const aRecta = (p: Punto, a: Punto, b: Punto) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)); return Math.hypot(p[0] - a[0] - k * dx, p[1] - a[1] - k * dy); };
export interface Linea { a: string; estado: 'libre' | 'justa' | 'cortada'; metros: number }
/** Pases posibles de quien tiene el balón, según lo cerca que queda un contrario de la trayectoria. */
export function lineasDePase(j: Jugada, pos: Record<string, Punto>): { de: FichaJ; xs: Linea[] } | null {
  const de = portador(j, pos); if (!de) return null;
  const o = m(j.tam, pos.B), contra = j.fichas.filter((f) => f.e !== 'balon' && f.e !== de.e && pos[f.id]).map((f) => m(j.tam, pos[f.id]));
  return { de, xs: j.fichas.filter((f) => f.e === de.e && f.id !== de.id && pos[f.id]).map((f) => {
    const q = m(j.tam, pos[f.id]), d = Math.min(99, ...contra.map((c) => aRecta(c, o, q))), l = Math.hypot(q[0] - o[0], q[1] - o[1]);
    // Cuanto más largo el pase, más tiempo tiene el contrario para llegar.
    const lim = 1.2 + l * 0.045; return { a: f.id, metros: Math.round(l), estado: d < lim * 0.7 ? 'cortada' as const : d < lim * 1.35 ? 'justa' as const : 'libre' as const };
  }).filter((x) => x.metros <= 45) };
}
/** Largo y ancho que ocupan los jugadores de campo de un equipo, en metros. */
export function bloque(j: Jugada, pos: Record<string, Punto>, e: 'propio' | 'rival') {
  const xs = j.fichas.filter((f) => f.e === e && f.n !== '1' && pos[f.id]).map((f) => m(j.tam, pos[f.id])); if (xs.length < 2) return null;
  const X = xs.map((p) => p[0]), Y = xs.map((p) => p[1]); return { largo: Math.round(Math.max(...X) - Math.min(...X)), ancho: Math.round(Math.max(...Y) - Math.min(...Y)) };
}
/** Para cada casilla, qué equipo llega antes si todos corren igual. */
export function espacios(j: Jugada, pos: Record<string, Punto>, nx = 42, ny = 27) {
  const { L, W } = CAMPO[j.tam], xs = j.fichas.filter((f) => f.e !== 'balon' && pos[f.id]).map((f) => ({ e: f.e, p: m(j.tam, pos[f.id]) })); const g: ('propio' | 'rival')[] = []; let n = 0;
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const cx = (x + 0.5) / nx * L, cy = (y + 0.5) / ny * W; let d = 1e9, e: 'propio' | 'rival' = 'propio'; for (const q of xs) { const z = (q.p[0] - cx) ** 2 + (q.p[1] - cy) ** 2; if (z < d) { d = z; e = q.e as 'propio' | 'rival'; } } g.push(e); if (e === 'propio') n++; }
  return { g, nx, ny, propio: Math.round(n / g.length * 100) };
}
/** Fuera de juego en el pase que va del paso i al i+1. Solo geometría: no valora si interviene. */
export function fueraDeJuego(j: Jugada, i: number): FichaJ | null {
  const a = j.pasos[i]?.pos, b = j.pasos[i + 1]?.pos; if (!a || !b) return null;
  const da = portador(j, a), llega = portador(j, b); if (!da || !llega || da.id === llega.id || da.e !== llega.e) return null;
  if (i === 0 && (a.B[0] > 98 || a.B[0] < 2) && (a.B[1] < 4 || a.B[1] > 96)) return null; // saque de esquina
  const s = da.e === 'propio' ? (x: number) => x : (x: number) => 100 - x, x = s(a[llega.id][0]);
  const def = j.fichas.filter((f) => f.e !== 'balon' && f.e !== da.e && a[f.id]).map((f) => s(a[f.id][0])).sort((p, q) => q - p); if (def.length < 2) return null;
  return x > 50.3 && x > s(a.B[0]) + 0.3 && x > def[1] + 0.3 ? llega : null;
}
/** Lo que el campo dice de este paso, en frases. */
export function lectura(j: Jugada, i: number): { t: string; ok: boolean }[] {
  const pos = j.pasos[i].pos, r: { t: string; ok: boolean }[] = [], l = lineasDePase(j, pos), fj = fueraDeJuego(j, i), b = bloque(j, pos, 'propio');
  if (l) { const n = l.xs.filter((x) => x.estado === 'libre').length; r.push({ ok: l.de.e === 'propio' ? n >= 2 : n <= 3, t: l.de.e === 'propio' ? `El ${l.de.n} tiene ${n} ${n === 1 ? 'pase libre' : 'pases libres'}.` : `Su ${l.de.n} tiene ${n} ${n === 1 ? 'pase libre' : 'pases libres'}.` }); }
  else r.push({ ok: true, t: 'El balón va suelto.' });
  if (fj) r.push({ ok: false, t: `${fj.e === 'propio' ? 'El' : 'Su'} ${fj.n} está en fuera de juego cuando sale el próximo pase.` });
  if (b) r.push({ ok: j.tam !== 11 || l?.de.e !== 'rival' || b.largo <= 45, t: `Tu equipo ocupa ${b.largo} metros de largo y ${b.ancho} de ancho.${l?.de.e === 'rival' && j.tam === 11 && b.largo > 45 ? ' Sin balón, juntaos.' : ''}` });
  const c = l?.de ? j.fichas.filter((f) => f.e !== 'balon' && f.e !== l.de.e && pos[f.id]).map((f) => distancia(j.tam, pos[f.id], pos.B)) : [];
  if (c.length) { const d = Math.min(...c); r.push({ ok: l!.de.e === 'propio' ? d >= 3 : d < 4, t: `${l!.de.e === 'propio' ? 'El contrario' : 'Tu jugador'} más cercano está a ${d.toFixed(1).replace('.', ',')} metros del balón.` }); }
  return r;
}
