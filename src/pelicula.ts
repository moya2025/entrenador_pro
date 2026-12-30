// Convierte una tarea dibujada en una película corta: qué se mueve en cada paso y qué hay que mirar.
import type { FichaP, Tarea } from './modelo';
import { claveDe } from './contenido/aprende';

type P = [number, number];
/** Un paso: el texto, adónde va cada ficha y, si hace falta, de qué color se pinta. Lo que no se nombra se queda como estaba. */
export interface Paso { t: string; a: Record<string, P>; c?: Record<string, string>; s: number }
export interface Pelicula { fichas: FichaP[]; pasos: Paso[]; leyenda?: [string, string][] }
export const BALON = 'bola-p', SALE = '#ffc800', CUBRE = '#1c9c5b';
const juega = (f: FichaP) => ['propio', 'rival', 'portero', 'comodin'].includes(f.e), lejos = (a: P, b: P) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * 0.8), lim = (n: number, a = 2, b = 98) => Math.min(b, Math.max(a, n));
const cerca = <T extends { id: string; p: P }>(fs: T[], q: P, no: string[] = []): T | undefined => fs.filter((f) => !no.includes(f.id)).sort((a, b) => lejos(a.p, q) - lejos(b.p, q))[0];
const TINTA: Record<string, string> = { '#1f4fe0': 'azul', '#ff7a1a': 'naranja', '#ffc800': 'amarillo', '#d3222a': 'rojo', '#1c9c5b': 'verde', '#7a3ec8': 'morado', '#12211b': 'negro', '#ffffff': 'blanco' };
export const quien = (f: FichaP) => (f.e === 'portero' ? 'el portero' : f.e === 'comodin' ? 'el comodín' : `el ${f.n} ${TINTA[f.color ?? (f.e === 'rival' ? '#ff7a1a' : '#1f4fe0')] ?? ''}`.trim());
const Mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1), frases = (s: string) => s.split(/(?<=[.!?])\s+/).filter((x) => x.length > 3);
const dura = (t: string, m = 0) => Math.round((m + Math.max(2.2, t.length / 17)) * 10) / 10;

function arranca(t: Tarea) {
  const bola = t.fichas.find((f) => f.e === 'balon'), xs = t.fichas.filter(juega).map((f) => ({ id: f.id, f, p: [f.x, f.y] as P }));
  const a1 = t.acciones.find((a) => ['pase', 'tiro', 'conduccion'].includes(a.tipo)), pr = !a1 && t.acciones.find((a) => a.tipo === 'presion'), suyo = pr && cerca(xs.filter((x) => x.f.e === 'rival'), [pr.x2, pr.y2]), sin = !bola && !a1 && !pr && t.acciones.length > 0, ini: P = suyo && !bola ? [suyo.p[0] + 3, suyo.p[1]] : bola ? [bola.x, bola.y] : a1 ? [a1.x1, a1.y1] : xs.length ? [xs[0].p[0] + 3, xs[0].p[1]] : [50, 50];
  const fichas: FichaP[] = bola ? t.fichas.map((f) => (f === bola ? { ...f, id: BALON } : f)) : sin ? t.fichas : [...t.fichas, { id: BALON, e: 'balon', n: '', x: ini[0], y: ini[1] }];
  return { xs, ini, fichas, sin };
}

/** Todo el equipo se mueve con el balón: uno sale, los de al lado cubren y el resto cierra. */
export function bloque(base: { id: string; p: P }[], b: P, lado: 1 | -1, sale: boolean): { a: Record<string, P>; c: Record<string, string> } {
  const cx = base.reduce((s, f) => s + f.p[0], 0) / base.length, a: Record<string, P> = {}, c: Record<string, string> = {}, van = Math.max(-14, Math.min(14, (b[0] - lado * 34 - cx) * 0.25));
  for (const f of base) a[f.id] = [lim(f.p[0] + van), lim(50 + (f.p[1] - 50) * 0.74 + (b[1] - 50) * 0.42, 5, 95)];
  if (sale) {
    // Sale el que está en su calle, no el que está cerca por dentro.
    const y = base.map((f) => ({ id: f.id, p: a[f.id] })).sort((p, q) => Math.abs(p.p[1] - b[1]) * 1.6 + Math.abs(p.p[0] - b[0]) * 0.6 - Math.abs(q.p[1] - b[1]) * 1.6 - Math.abs(q.p[0] - b[0]) * 0.6)[0], x0 = base.find((q) => q.id === y.id)!.p[0], d = lejos(y.p, b), k = Math.min(0.72, Math.max(0, (d - 7) / d));
    const cerca2 = base.filter((f) => f.id !== y.id).sort((p, q) => lejos(a[p.id], a[y.id]) - lejos(a[q.id], a[y.id])), dentro = cerca2.find((f) => Math.abs(f.p[0] - x0) < 9), atras = cerca2.filter((f) => (x0 - f.p[0]) * lado >= 9).sort((p, q) => Math.abs(a[p.id][1] - a[y.id][1]) - Math.abs(a[q.id][1] - a[y.id][1]))[0], linea = [...new Set([dentro, atras, ...cerca2].filter((f) => !!f))].slice(0, 2), va = a[y.id];
    a[y.id] = [va[0] + (b[0] - va[0]) * k, va[1] + (b[1] - va[1]) * k]; c[y.id] = SALE;
    for (const f of linea) { a[f.id] = f === atras ? [lim(a[f.id][0] + lado * 9), a[f.id][1] + (va[1] - a[f.id][1]) * 0.3 + (a[f.id][1] < 50 ? 4 : -4)] : [lim(a[f.id][0] - lado * 1), a[f.id][1] + (va[1] - a[f.id][1]) * 0.25]; c[f.id] = CUBRE; }
  }
  return { a, c };
}
const LEY: [string, string][] = [[SALE, 'Sale al balón'], [CUBRE, 'Le cubre'], ['#1f4fe0', 'Cierra']];

function bascula(t: Tarea): Pelicula | null {
  const { xs, fichas } = arranca(t), mios = xs.filter((x) => x.f.e === 'propio'), ellos = xs.filter((x) => x.f.e === 'rival'); if (mios.length < 4 || ellos.length < 2) return null;
  const mx = (q: typeof xs) => q.reduce((s, f) => s + f.p[0], 0) / q.length, lado = mx(mios) < mx(ellos) ? 1 : -1, hondo = [...ellos].sort((a, b) => lado * (b.p[0] - a.p[0])), n = Math.max(2, Math.min(4, Math.ceil(ellos.length / 2)));
  const fila = hondo.slice(0, n).sort((a, b) => a.p[1] - b.p[1]), pie = (f: (typeof xs)[0]): P => [f.p[0] - lado * 3.5, f.p[1]], c0 = fila[Math.floor((n - 1) / 2)], c1 = fila[Math.floor(n / 2)], arr = fila[0], aba = fila[n - 1];
  const paso = (tx: string, b: P, sale: boolean, m = 1.3): Paso => { const r = bloque(mios, b, lado, sale); return { t: tx, a: { [BALON]: b, ...r.a }, c: r.c, s: dura(tx, m) }; };
  return { fichas: fichas.map((f) => (f.id === BALON ? { ...f, x: pie(c0)[0], y: pie(c0)[1] } : f)), leyenda: LEY, pasos: [
    paso('Balón en el centro. El equipo, junto: unos diez metros con el compañero de al lado.', pie(c0), false, 0.6), paso('El balón va a una banda. Todos hacia ese lado, mientras viaja.', pie(arr), false),
    paso('Ahora sí: el más cercano sale. Le cubren dos: el de dentro y el de detrás. El resto cierra el centro.', pie(arr), true, 0.8), paso('Vuelve atrás. El que salió regresa a su línea y el equipo respira.', pie(c1), false),
    paso('Cambio de lado: esta es la carrera que cuesta. Corren todos, también el más lejano.', pie(aba), false, 1.5), paso('Otra vez igual: uno sale, dos le cubren y el resto cierra.', pie(aba), true, 0.8)] };
}
function colores(t: Tarea): Pelicula | null {
  const { xs, fichas } = arranca(t), mios = xs.filter((x) => x.f.e === 'propio'), conos = t.fichas.filter((f) => f.e === 'cono').sort((a, b) => a.y - b.y); if (mios.length < 6 || conos.length < 3) return null;
  const ps = conos.map((c): P => [c.x - 3.5, c.y]), nom = conos.map((c) => TINTA[c.color ?? ''] ?? 'color'), u = ps.length - 1, paso = (tx: string, b: P, sale: boolean, m = 1.3): Paso => { const r = bloque(mios, b, 1, sale); return { t: tx, a: { [BALON]: b, ...r.a }, c: r.c, s: dura(tx, m) }; };
  return { fichas: fichas.map((f) => (f.id === BALON ? { ...f, x: 72, y: 50 } : f)), leyenda: LEY, pasos: [
    paso('Cada uno en su chino. Tú, enfrente, con los cuatro conos de colores a la vista.', [72, 50], false, 0.4), paso(`Gritas «¡${nom[0]}!». Todos se mueven hacia ese lado a la vez.`, ps[0], false), paso('El más cercano sale al cono. Le cubren dos: el de dentro y el de detrás.', ps[0], true, 0.8),
    paso('«¡Quietos!» Mira al del lado contrario: tiene que estar cerca del centro.', ps[0], true, 0.3), paso(`«¡${Mayus(nom[1])}!» El que salió vuelve a su línea. Ahora sale otro.`, ps[1], true), paso(`«¡${Mayus(nom[u])}!» Cambio de lado completo. Aquí se ve si vais juntos.`, ps[u], false, 1.6), paso('Uno sale, dos cubren y el resto cierra. Igual que antes, al otro lado.', ps[u], true, 0.8)] };
}
function enY(t: Tarea): Pelicula | null {
  const { fichas } = arranca(t), p = t.fichas.filter((f) => f.e === 'propio').map((f) => f.id); if (p.length !== 5) return null;
  const [a, b, c, d] = p, B = BALON, S = (tx: string, x: Record<string, P>, m = 0.9): Paso => ({ t: tx, a: x, s: dura(tx, m) });
  return { fichas: fichas.map((f) => (f.id === B ? { ...f, x: 11.5, y: 46 } : f)), pasos: [
    S('El primero pasa fuerte al del centro, que antes de recibir ya ha mirado.', { [B]: [42.5, 50] }), S('Control orientado: el primer toque sale hacia el lado del siguiente pase.', { [B]: [61, 33], [c]: [57.5, 35], [a]: [44, 50] }), S('Pase a la banda. Y corre detrás de su pase.', { [B]: [86.5, 23], [c]: [78, 26] }),
    S('El de la banda vuelve conduciendo a la fila. Cada uno ya está en el sitio al que pasó.', { [d]: [4, 40], [B]: [7.5, 40], [c]: [90, 22], [b]: [8, 52] }, 1.8), S('Sale el siguiente y ahora se juega al otro lado.', { [B]: [40.5, 50] }), S('Control orientado hacia abajo. Siempre lejos de la pica, que hace de rival.', { [B]: [61, 67], [a]: [57.5, 65], [b]: [44, 50] }),
    S('Pase a la otra banda, y vuelta a empezar.', { [B]: [86.5, 77], [a]: [78, 74] })] };
}
function activacion(t: Tarea): Pelicula | null {
  const { xs, fichas } = arranca(t); if (xs.length < 4) return null;
  const mueve = (dx: number, dy = 0): Record<string, P> => Object.fromEntries(xs.map((x) => [x.id, [lim(x.p[0] + dx), lim(x.p[1] + (x.p[1] < 50 ? dy : -dy))]])), S = (tx: string, a: Record<string, P>, m = 1.4): Paso => ({ t: tx, a, s: dura(tx, m) });
  return { fichas: fichas.filter((f) => f.id !== BALON), pasos: [S('Carrera suave hasta el último cono. Dos veces.', mueve(18)), S('La vuelta, abriendo la cadera en cada cono.', mueve(-14)), S('Zancadas largas y lentas: seis con cada pierna.', mueve(2), 2.4), S('Al suelo: plancha de veinte segundos y diez puentes de glúteo. Dos veces.', mueve(2), 0.2), S('Por parejas, a una pierna y pasándose un balón. Treinta segundos con cada una.', mueve(2, 9)), S('Cinco saltos: caen blando y con las rodillas separadas.', mueve(8, 9)), S('Dos carreras subiendo el ritmo poco a poco.', mueve(20), 0.8)] };
}
/** Cualquier otra tarea con flechas: primero la regla, luego cada acción. Los demás se recolocan un poco con el balón. */
function flechas(t: Tarea): Pelicula {
  const { xs, fichas, ini, sin } = arranca(t), pasos: Paso[] = [], ya: string[] = [], fijos = t.momento === 'abp' || xs.length < 4; let b = ini;
  const deQuien = () => { const y = cerca(xs.filter((f) => f.f.e !== 'portero'), b); return y && (y.f.e === 'rival' ? 'rival' : 'propio'); }, equipo = (f: FichaP) => (f.e === 'rival' ? 'rival' : 'propio');
  const regla = frases(t.reglas)[0]; if (regla) pasos.push({ t: regla, a: {}, s: dura(regla) });
  for (const a of t.acciones) {
    const o: P = [a.x1, a.y1], q: P = [a.x2, a.y2], con = deQuien(), otros = a.tipo === 'presion' ? xs.filter((f) => equipo(f.f) !== con && lejos(f.p, o) < 25) : [], pasa = ['pase', 'tiro'].includes(a.tipo), y = cerca(otros.length ? otros : xs, o), f = y && lejos(y.p, o) < (pasa ? 14 : 45) ? y.f : undefined, x: Record<string, P> = {}, N = f ? Mayus(quien(f)) : '';
    const suyos = f ? xs.filter((z) => z.id !== f.id && (equipo(z.f) === equipo(f) || z.f.e === 'comodin' || f.e === 'comodin')) : [], r = cerca(xs.filter((z) => z.id !== f?.id && (t.momento !== 'abp' || z.f.e !== 'portero')), q), vale = !!r && suyos.includes(r) && lejos(r.p, q) < 12; let tx = '';
    if (pasa) { b = q; x[BALON] = q; tx = a.tipo === 'tiro' ? `${N || 'El que llega'} tira a portería.` : !f ? 'El balón cambia de sitio.' : vale ? `${N} pasa ${`a ${quien(r!.f)}`.replace('a el ', 'al ')}.` : t.momento === 'abp' ? `${N} pone el balón en esa zona.` : `${N} mete el balón ahí.`; }
    else if (y && f) { const lleva = a.tipo === 'conduccion' || (!sin && a.tipo === 'desmarque' && lejos(y.p, b) < 6); x[y.id] = q; y.p = q; if (lleva) { b = [lim(q[0] + 3), q[1]]; x[BALON] = b; } tx = `${N} ${lleva ? 'conduce el balón' : a.tipo === 'presion' ? 'sale a apretar' : sin ? 'arranca' : 'se mueve para recibir'}.`; }
    else tx = 'Se mueve el más cercano.';
    if (!fijos) for (const z of xs) if (!x[z.id] && z.f.e !== 'comodin' && lejos(z.p, b) > 9) { const k = z.f.e === 'portero' ? 0.03 : equipo(z.f) === con ? 0.05 : 0.13; z.p = [z.p[0] + (b[0] - z.p[0]) * k * 0.6, z.p[1] + (b[1] - z.p[1]) * k]; x[z.id] = z.p; }
    const extra = a.tipo === 'presion' ? t.sinBalon : t.conBalon; if (extra && !ya.includes(extra)) { ya.push(extra); tx += ` ${extra}`; } pasos.push({ t: tx, a: x, s: dura(tx, 1.1) });
  }
  for (const z of [t.conBalon, t.sinBalon]) if (z && !ya.includes(z)) pasos.push({ t: z, a: {}, s: dura(z) }); return { fichas, pasos };
}
/** Sin flechas: el balón circula por un equipo y el otro se mueve con él. El texto son las reglas. */
function juego(t: Tarea): Pelicula {
  const { xs, fichas, ini } = arranca(t), tx = [...frases(t.reglas), t.conBalon, t.sinBalon].filter(Boolean).slice(0, 7), eq = xs.filter((x) => x.f.e === 'propio'), ri = xs.filter((x) => x.f.e === 'rival'), con = eq.length > 1 ? eq : xs, pasos: Paso[] = [];
  let b = ini, antes: string[] = []; for (const s of tx) { const d = con.length > 1 ? cerca(con, [b[0] + 14, 100 - b[1]], antes.slice(-3)) ?? con[0] : con[0], a: Record<string, P> = {}; if (d) { b = [lim(d.p[0] + 3.5), d.p[1]]; antes.push(d.id); a[BALON] = b; for (const r of ri) { const k = lejos(r.p, b) < 22 ? 0.3 : 0.12; a[r.id] = [lim(r.p[0] + (b[0] - r.p[0]) * k), lim(r.p[1] + (b[1] - r.p[1]) * k)]; } } pasos.push({ t: s, a, s: dura(s, 1) }); }
  return { fichas, pasos };
}
export function pelicula(t: Tarea): Pelicula {
  const k = claveDe(t); return (/blo-colores$/.test(k) ? colores(t) : /act-y$/.test(k) ? enY(t) : /act-preventiva$/.test(k) ? activacion(t) : /blo-balon$|bas-\d$|b-bascula$|def-linea$|blo-franjas$/.test(k) ? bascula(t) : null) ?? (t.acciones.length ? flechas(t) : juego(t));
}
/** Dónde está cada ficha al empezar y al acabar un paso. `q` va de 0 a 1 y solo cuenta el tiempo de moverse. */
export function escena(p: Pelicula, i: number, q: number): FichaP[] {
  const en = new Map(p.fichas.map((f) => [f.id, [f.x, f.y] as P])); for (let k = 0; k < i; k++) for (const [id, x] of Object.entries(p.pasos[k].a)) en.set(id, x);
  const h = p.pasos[i], z = Math.min(1, Math.max(0, q)), s = z * z * (3 - 2 * z);
  return p.fichas.map((f) => { const o = en.get(f.id)!, d = h?.a[f.id], c = h?.c?.[f.id]; return { ...f, x: d ? o[0] + (d[0] - o[0]) * s : o[0], y: d ? o[1] + (d[1] - o[1]) * s : o[1], ...(c ? { color: c } : {}) }; });
}
