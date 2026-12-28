// Cálculos de partido. Sin IA y con pruebas.
import { nuevoId, type Categoria, type Estado, type EventoP, type Partido } from './modelo';
import { iso, semana, type DiaSemana } from './reglas';
import { SISTEMAS } from './tactica';

/** Formato habitual por categoría. Cada federación puede variar: se cambia en el partido. */
export const FORMATO: Record<Categoria, { partes: number; minutos: number; sistema: string }> = {
  prebenjamin: { partes: 2, minutos: 20, sistema: 'F7 1-2-3-1' }, benjamin: { partes: 2, minutos: 25, sistema: 'F8 1-3-3-1' }, alevin: { partes: 2, minutos: 30, sistema: 'F8 1-3-3-1' },
  infantil: { partes: 2, minutos: 35, sistema: '1-4-3-3' }, cadete: { partes: 2, minutos: 40, sistema: '1-4-3-3' }, juvenil: { partes: 2, minutos: 45, sistema: '1-4-3-3' }, senior: { partes: 2, minutos: 45, sistema: '1-4-3-3' },
};
export function partidoNuevo(e: Estado, fecha: string): Partido {
  const f = FORMATO[e.equipo.categoria], pueden = e.jugadores.filter((j) => j.estado === 'disponible' || j.estado === 'tocado');
  return { id: nuevoId(), fecha, hora: '11:00', rival: e.equipo.rival, casa: true, tipo: 'liga', lugar: '', cesped: 'artificial', clima: '', equipacion: '', partes: f.partes, minutos: f.minutos, minimo: Math.round(f.partes * f.minutos / 3), sistema: f.sistema, convocados: pueden.map((j) => j.id), motivos: {}, once: {}, capitan: '', arbitro: '', eventos: [], parte: 1, estado: 'previo', ini: null, acum: 0, duraciones: [], plan: '', charla: '', notas: '', prioridades: ['', '', ''], jugadas: [] };
}

/** Segundos jugados en la parte actual. */
export const segundos = (p: Partido, ahora = Date.now()) => p.acum + (p.ini ? Math.max(0, (ahora - p.ini) / 1000) : 0);
const inicioDe = (p: Partido, parte: number) => p.duraciones.slice(0, parte - 1).reduce((a, b) => a + b, 0);
const absoluto = (p: Partido, ev: EventoP) => inicioDe(p, ev.parte) + ev.seg;
export const total = (p: Partido, ahora = Date.now()) => p.estado === 'previo' ? 0 : p.duraciones.reduce((a, b) => a + b, 0) + (p.estado === 'acabado' ? 0 : segundos(p, ahora));
/** Minuto como se dice en el campo: 40+2. */
export function minuto(p: Partido, ev: Pick<EventoP, 'parte' | 'seg'>): string { const n = Math.floor(ev.seg / 60) + 1, b = (ev.parte - 1) * p.minutos; return n > p.minutos ? `${b + p.minutos}+${n - p.minutos}` : String(b + n); }
export const ordenar = (p: Partido) => p.eventos.map((ev, i) => ({ ev, i })).sort((a, b) => absoluto(p, a.ev) - absoluto(p, b.ev) || a.i - b.i).map((x) => x.ev);

/** Quién está en el campo y cuántos segundos lleva cada uno. Admite cambios de ida y vuelta. */
export function minutosDe(p: Partido, ahora = Date.now()): { seg: Record<string, number>; campo: string[]; fuera: string[] } {
  const fin = total(p, ahora), seg: Record<string, number> = Object.fromEntries(p.convocados.map((j) => [j, 0])), dentro = new Map<string, number>(), rojas: string[] = [];
  for (const j of Object.values(p.once)) if (j) dentro.set(j, 0);
  const sale = (j: string, t: number) => { const d = dentro.get(j); if (d === undefined) return; seg[j] = (seg[j] ?? 0) + Math.max(0, t - d); dentro.delete(j); };
  for (const ev of ordenar(p)) { const t = Math.min(fin, absoluto(p, ev)); if (ev.tipo === 'cambio') { if (ev.jug) sale(ev.jug, t); if (ev.jug2 && !rojas.includes(ev.jug2) && !dentro.has(ev.jug2)) dentro.set(ev.jug2, t); } else if (ev.tipo === 'roja' && ev.jug) { sale(ev.jug, t); rojas.push(ev.jug); } }
  const campo = [...dentro.keys()]; for (const j of campo) { const d = dentro.get(j)!; seg[j] = (seg[j] ?? 0) + Math.max(0, fin - d); }
  return { seg, campo, fuera: p.convocados.filter((j) => !dentro.has(j) && !rojas.includes(j)) };
}
export const marcador = (p: Partido) => ({ gf: p.eventos.filter((e) => e.tipo === 'gol').length, gc: p.eventos.filter((e) => e.tipo === 'golrival' || e.tipo === 'propia').length });
/** Quien no llegará al mínimo si no juega ya. */
export function justos(p: Partido, ahora = Date.now()): { id: string; faltan: number; urge: boolean }[] {
  const m = minutosDe(p, ahora), queda = Math.max(0, p.partes * p.minutos * 60 - total(p, ahora));
  return p.convocados.map((id) => ({ id, faltan: p.minimo * 60 - (m.seg[id] ?? 0) })).filter((x) => x.faltan > 0 && m.fuera.includes(x.id)).map((x) => ({ ...x, urge: x.faltan >= queda - 120 })).sort((a, b) => b.faltan - a.faltan);
}

export interface Fila { id: string; citado: number; titular: number; min: number; goles: number; pases: number; amarillas: number; rojas: number }
export function temporada(e: Pick<Estado, 'partidos' | 'jugadores'>) {
  const ps = e.partidos.filter((p) => p.estado === 'acabado'), r = { g: 0, e: 0, p: 0, gf: 0, gc: 0 };
  const f = new Map<string, Fila>(e.jugadores.map((j) => [j.id, { id: j.id, citado: 0, titular: 0, min: 0, goles: 0, pases: 0, amarillas: 0, rojas: 0 }]));
  for (const p of ps) {
    const { gf, gc } = marcador(p); r.gf += gf; r.gc += gc; if (gf > gc) r.g++; else if (gf < gc) r.p++; else r.e++;
    const m = minutosDe(p); for (const id of p.convocados) { const x = f.get(id); if (x) { x.citado++; x.min += Math.round((m.seg[id] ?? 0) / 60); } }
    for (const id of Object.values(p.once)) { const x = f.get(id); if (x) x.titular++; }
    for (const ev of p.eventos) { const x = f.get(ev.jug ?? ''), y = f.get(ev.jug2 ?? ''); if (ev.tipo === 'gol') { if (x) x.goles++; if (y) y.pases++; } if (ev.tipo === 'amarilla' && x) x.amarillas++; if (ev.tipo === 'roja' && x) x.rojas++; }
  }
  const posible = ps.reduce((a, p) => a + p.partes * p.minutos, 0);
  return { n: ps.length, r, filas: [...f.values()], posible };
}
export function arbitros(ps: Partido[]) {
  const m = new Map<string, { t: string; n: number; amarillas: number; rojas: number; fechas: string[] }>();
  for (const p of ps) { const t = p.arbitro.trim(); if (!t || p.estado !== 'acabado') continue; const k = t.toLowerCase(), x = m.get(k) ?? { t, n: 0, amarillas: 0, rojas: 0, fechas: [] }; x.n++; x.fechas.push(p.fecha); for (const ev of p.eventos) { if (ev.tipo === 'amarilla') x.amarillas++; if (ev.tipo === 'roja') x.rojas++; } m.set(k, x); }
  return [...m.values()].sort((a, b) => b.n - a.n);
}
/** Lo que conviene revisar antes de dar la lista. */
export function revisarConvocatoria(e: Estado, p: Partido): string[] {
  const r: string[] = [], de = (id: string) => { const j = e.jugadores.find((x) => x.id === id); return j ? j.nombre || `el ${j.dorsal}` : ''; }, tope = SISTEMAS[p.sistema]?.p.length ?? 11;
  for (const id of p.convocados) { const j = e.jugadores.find((x) => x.id === id); if (j?.estado === 'lesionado' || j?.estado === 'ausente') r.push(`${de(id)} está ${j.estado}.`); if (j?.estado === 'tocado') r.push(`${de(id)} tiene molestias: pregunta antes.`); }
  const ant = e.partidos.filter((x) => x.estado === 'acabado' && x.tipo === p.tipo && x.fecha < p.fecha).sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
  for (const ev of ant?.eventos ?? []) if (ev.tipo === 'roja' && ev.jug && p.convocados.includes(ev.jug)) r.push(`${de(ev.jug)} vio la roja en el último partido: comprueba si cumple sanción.`);
  if (p.convocados.length < tope) r.push(`Hay ${p.convocados.length} convocados y hacen falta ${tope}.`);
  if (p.convocados.length && !p.convocados.some((id) => e.jugadores.find((j) => j.id === id)?.puesto === 'Portero')) r.push('No has convocado a ningún portero.');
  const n = Object.values(p.once).filter(Boolean).length; if (n && n < tope) r.push(`Al once le faltan ${tope - n}.`);
  for (const id of Object.values(p.once)) if (id && !p.convocados.includes(id)) r.push(`${de(id)} está en el once y no en la lista.`);
  return r;
}
const cerca: Record<string, string[]> = { '1': ['Portero'], '2': ['Lateral derecho', 'Extremo derecho'], '3': ['Lateral izquierdo', 'Extremo izquierdo'], '4': ['Central', 'Pivote'], '5': ['Central', 'Pivote'], '6': ['Pivote', 'Interior', 'Central'], '7': ['Extremo derecho', 'Interior', 'Mediapunta'], '8': ['Interior', 'Pivote', 'Mediapunta'], '9': ['Delantero', 'Mediapunta'], '10': ['Mediapunta', 'Interior', 'Delantero'], '11': ['Extremo izquierdo', 'Interior', 'Mediapunta'] };
/** Once de partida por puesto. Entre iguales, primero quien menos minutos acumula. */
export function proponerOnce(e: Estado, p: Partido): Record<string, string> {
  const min = Object.fromEntries(temporada(e).filas.map((f) => [f.id, f.min])), libres = e.jugadores.filter((j) => p.convocados.includes(j.id)), r: Record<string, string> = {}, ns = (SISTEMAS[p.sistema] ?? SISTEMAS['1-4-3-3']).p.map((x) => String(x[0]));
  const saca = (f: (j: (typeof libres)[number]) => boolean) => { const c = libres.filter(f).sort((a, b) => (min[a.id] ?? 0) - (min[b.id] ?? 0) || a.dorsal - b.dorsal)[0]; if (c) libres.splice(libres.indexOf(c), 1); return c?.id; };
  for (let k = 0; k < 3; k++) for (const n of ns) if (!r[n] && cerca[n]?.[k]) { const id = saca((j) => j.puesto === cerca[n][k]); if (id) r[n] = id; }
  for (const n of ns) if (!r[n]) { const id = saca((j) => j.puesto !== 'Portero' || n === '1'); if (id) r[n] = id; }
  return r;
}
export const proximo = (e: Pick<Estado, 'partidos'>, hoy: string) => e.partidos.filter((p) => p.estado !== 'acabado' && p.fecha >= hoy).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))[0];
/** La semana, con los partidos reales por encima del día habitual. */
export function semanaDe(e: Pick<Estado, 'equipo' | 'partidos'>, d: Date): DiaSemana[] {
  const s = semana(e.equipo, d), hay = e.partidos.filter((p) => s.some((x) => x.fecha === p.fecha));
  return s.map((x) => { const p = hay.find((y) => y.fecha === x.fecha); if (p) return { ...x, tipo: 'partido', carga: 100, foco: `${p.rival ? `Contra ${p.rival}` : 'Partido'}`, momentos: ['partido'] }; return x.tipo === 'partido' && hay.length ? { ...x, tipo: 'descanso', carga: 0, foco: 'Descanso', momentos: [] } : x; });
}
export const hoyIso = () => iso(new Date());
