// Cálculos de partido. Sin IA y con pruebas.
import { llama, nuevoId, type Categoria, type Estado, type EventoP, type Jugador, type Partido } from './modelo';
import { sancionados } from './liga';
import { enTexto, iso, semana, type DiaSemana } from './reglas';
import { SISTEMAS } from './tactica';

/** Formato habitual por categoría. Cada federación puede variar: se cambia en el partido. */
export const FORMATO: Record<Categoria, { partes: number; minutos: number; sistema: string }> = {
  prebenjamin: { partes: 2, minutos: 20, sistema: 'F7 1-2-3-1' }, benjamin: { partes: 2, minutos: 25, sistema: 'F8 1-3-3-1' }, alevin: { partes: 2, minutos: 30, sistema: 'F8 1-3-3-1' },
  infantil: { partes: 2, minutos: 35, sistema: '1-4-3-3' }, cadete: { partes: 2, minutos: 40, sistema: '1-4-3-3' }, juvenil: { partes: 2, minutos: 45, sistema: '1-4-3-3' }, senior: { partes: 2, minutos: 45, sistema: '1-4-3-3' },
};
export function partidoNuevo(e: Estado, fecha: string): Partido {
  const f = FORMATO[e.equipo.categoria];
  return { id: nuevoId(), fecha, hora: '11:00', rival: e.equipo.rival, casa: true, tipo: 'liga', lugar: '', cesped: 'artificial', clima: '', equipacion: '', partes: f.partes, minutos: f.minutos, minimo: Math.round(f.partes * f.minutos / 3), sistema: e.equipo.sistema && SISTEMAS[e.equipo.sistema]?.tam === SISTEMAS[f.sistema].tam ? e.equipo.sistema : f.sistema, convocados: pueden(e).map((j) => j.id), motivos: {}, once: {}, capitan: '', arbitro: '', eventos: [], parte: 1, estado: 'previo', ini: null, acum: 0, duraciones: [], plan: '', charla: '', notas: '', prioridades: ['', '', ''], jugadas: [] };
}

/** Sigue en pie: ni anulado ni aplazado sin fecha. */
export const seJuega = (p: Pick<Partido, 'estado'>) => p.estado !== 'anulado' && p.estado !== 'aplazado';
/** El partido de un día. Si hay uno anulado y otro que sí se juega, manda el que se juega. */
export const delDia = (e: Pick<Estado, 'partidos'>, f: string) => { const xs = e.partidos.filter((p) => p.fecha === f); return xs.find(seJuega) ?? xs[0]; };
/** Por qué no se juega, o de qué día viene. */
export const porQueNo = (p: Partido) => `${p.estado === 'anulado' ? 'No se juega' : p.estado === 'aplazado' ? 'Aplazado, sin fecha nueva' : `Aplazado: era el ${enTexto(p.antes ?? p.fecha)}`}. ${p.motivo?.trim().replace(/([^.!?…])$/, '$1.') || 'No sé el motivo. Escríbelo tú cuando te lo digan.'}`;
/** Los que no se juegan o han cambiado de día, desde hoy. */
export const sinJugar = (e: Pick<Estado, 'partidos'>, hoy: string, hasta = '9999') => e.partidos.filter((p) => !seJuega(p) && (p.estado === 'aplazado' || p.fecha >= hoy) && p.fecha <= hasta).sort((a, b) => a.fecha.localeCompare(b.fecha));
/** Segundos jugados en la parte actual. */
export const segundos = (p: Partido, ahora = Date.now()) => p.acum + (p.ini ? Math.max(0, (ahora - p.ini) / 1000) : 0);
const inicioDe = (p: Partido, parte: number) => p.duraciones.slice(0, parte - 1).reduce((a, b) => a + b, 0);
const absoluto = (p: Partido, ev: EventoP) => inicioDe(p, ev.parte) + ev.seg;
export const total = (p: Partido, ahora = Date.now()) => p.estado === 'previo' || !seJuega(p) ? 0 : p.duraciones.reduce((a, b) => a + b, 0) + (p.estado === 'acabado' ? 0 : segundos(p, ahora));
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
export const marcador = (p: Partido) => (p.final && !p.eventos.length ? { gf: p.final[0], gc: p.final[1] } : { gf: p.eventos.filter((e) => e.tipo === 'gol').length, gc: p.eventos.filter((e) => e.tipo === 'golrival' || e.tipo === 'propia').length });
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
  const posible = ps.filter((p) => !p.final || p.eventos.length).reduce((a, p) => a + p.partes * p.minutos, 0);
  return { n: ps.length, r, filas: [...f.values()], posible };
}
export function arbitros(ps: Partido[]) {
  const m = new Map<string, { t: string; n: number; amarillas: number; rojas: number; fechas: string[] }>();
  for (const p of ps) { const t = p.arbitro.trim(); if (!t || p.estado !== 'acabado') continue; const k = t.toLowerCase(), x = m.get(k) ?? { t, n: 0, amarillas: 0, rojas: 0, fechas: [] }; x.n++; x.fechas.push(p.fecha); for (const ev of p.eventos) { if (ev.tipo === 'amarilla') x.amarillas++; if (ev.tipo === 'roja') x.rojas++; } m.set(k, x); }
  return [...m.values()].sort((a, b) => b.n - a.n);
}
/** Lo que conviene revisar antes de dar la lista. */
export function revisarConvocatoria(e: Estado, p: Partido): string[] {
  const r: string[] = [], de = (id: string) => { const j = e.jugadores.find((x) => x.id === id); return j ? llama(j) || `el ${j.dorsal}` : ''; }, tope = SISTEMAS[p.sistema]?.p.length ?? 11;
  for (const id of p.convocados) { const j = e.jugadores.find((x) => x.id === id); if (j?.estado === 'lesionado' || j?.estado === 'ausente') r.push(`${de(id)} está ${j.estado}.`); if (j?.estado === 'tocado') r.push(`${de(id)} tiene molestias: pregunta antes.`); }
  const ant = e.partidos.filter((x) => x.estado === 'acabado' && x.tipo === p.tipo && x.fecha < p.fecha).sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
  for (const ev of ant?.eventos ?? []) if (ev.tipo === 'roja' && ev.jug && p.convocados.includes(ev.jug)) r.push(`${de(ev.jug)} vio la roja en el último partido: comprueba si cumple sanción.`);
  for (const s of sancionados(e, p.fecha)) if (p.convocados.includes(s.id)) r.push(`${de(s.id)} tiene ${s.quedan === 1 ? 'un partido' : `${s.quedan} partidos`} de sanción sin cumplir. Confírmalo con el club antes de citarle.`);
  if (!p.hora) r.push('Falta la hora del partido: confírmala con el club o en la federación.');
  if (p.convocados.length < tope) r.push(`Hay ${p.convocados.length} convocados y hacen falta ${tope}.`);
  if (p.convocados.length && !p.convocados.some((id) => e.jugadores.find((j) => j.id === id)?.puesto === 'Portero')) r.push('No has convocado a ningún portero.');
  const n = Object.values(p.once).filter(Boolean).length; if (n && n < tope) r.push(`Al once le faltan ${tope - n}.`);
  for (const id of Object.values(p.once)) if (id && !p.convocados.includes(id)) r.push(`${de(id)} está en el once y no en la lista.`);
  return r;
}
/** Con quién puedes contar para jugar: ni lesionados, ni ausentes, ni sancionados. */
export const pueden = (e: Pick<Estado, 'jugadores' | 'partidos' | 'liga'>, p?: Partido) => { const no = new Set(p && p.tipo !== 'liga' ? [] : sancionados(e, p?.fecha).map((s) => s.id)); return e.jugadores.filter((j) => (j.estado === 'disponible' || j.estado === 'tocado') && !no.has(j.id)); };
/** Nombre para la pizarra: el de pila y, si se repite, la inicial del apellido. */
export const corto = (j: Jugador, js: Jugador[]) => { if (j.mote?.trim()) return j.mote.trim(); const [a, ...r] = j.nombre.trim().split(/\s+/); return r.length && js.some((x) => x.id !== j.id && x.nombre.trim().split(/\s+/)[0] === a) ? `${a} ${r.at(-1)![0]}.` : a ?? ''; };
/** «a las 12:00», o que aún no se sabe. */
export const aLas = (p: Pick<Partido, 'hora'>) => (p.hora ? `a las ${p.hora}` : 'con la hora por confirmar');
/** La hora de llegada: la que pongas o una hora antes. */
export const quedada = (p: Partido) => { if (p.quedada || !p.hora) return p.quedada ?? ''; const [h, m] = p.hora.split(':').map(Number), t = Math.max(0, h * 60 + m - 60); return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
const linea = (e: Estado, ids: string[]) => ids.map((id) => e.jugadores.find((j) => j.id === id)).filter((j) => !!j).sort((a, b) => a.dorsal - b.dorsal).map((j) => `${j.dorsal}${llama(j) ? ` ${llama(j)}` : ''}`);
/** Aviso de convocatoria listo para el grupo. */
export function textoConvocatoria(e: Estado, p: Partido): string {
  const q = e.equipo;
  return [`CONVOCATORIA. ${q.nombre}`, '', `${p.casa ? 'Contra' : 'En el campo de'} ${p.rival || '[rival]'}`, `${enTexto(p.fecha).replace(/^./, (c) => c.toUpperCase())}, ${aLas(p)}`, `Llegada: ${quedada(p) || '[hora]'}`, `Campo: ${p.lugar || '[campo]'}`, ...(p.equipacion ? [`Ropa: ${p.equipacion}`] : []), '', 'Convocados:', ...(linea(e, p.convocados).length ? linea(e, p.convocados) : ['[lista]']), '', 'Contestad hoy: VOY o NO PUEDO. Traed agua, espinilleras y las botas para ese césped.', ...(q.entrenador ? ['', q.entrenador] : [])].join('\n');
}
/** Mensaje para el grupo cuando un partido se cae o cambia de día. */
export const textoNoSeJuega = (e: Estado, p: Partido) => [p.estado === 'previo' ? `CAMBIO DE DÍA. ${e.equipo.nombre}` : `NO SE JUEGA. ${e.equipo.nombre}`, '', `El partido ${p.casa ? 'contra' : 'en el campo de'} ${p.rival || 'nuestro rival'} del ${enTexto(p.antes ?? p.fecha)} ${p.estado === 'anulado' ? 'no se juega' : 'se aplaza'}.`, ...(p.motivo?.trim() ? [`Motivo: ${p.motivo.trim()}`] : []), ...(p.estado === 'previo' ? ['', `Nueva fecha: ${enTexto(p.fecha)}, ${aLas(p)}.`] : p.estado === 'aplazado' ? ['', 'Os aviso cuando haya fecha nueva.'] : []), ...(e.equipo.entrenador ? ['', e.equipo.entrenador] : [])].join('\n');
export const confirman = (p: Partido) => { const c = p.confirma ?? {}, de = (k: string) => p.convocados.filter((id) => c[id] === k); return { si: de('si'), no: de('no'), duda: de('duda'), falta: p.convocados.filter((id) => !c[id]) }; };
export const textoRecordatorio = (e: Estado, p: Partido) => `Me falta saber si venís ${p.rival ? `contra ${p.rival}` : 'al partido'} el ${enTexto(p.fecha)}.${quedada(p) ? ` Llegada a las ${quedada(p)}.` : ''}\n\n${linea(e, [...confirman(p).falta, ...confirman(p).duda]).join('\n')}\n\nContestad hoy, por favor. Si no podéis, no pasa nada: necesito saberlo para avisar a otro.`;
export const proximo = (e: Pick<Estado, 'partidos'>, hoy: string) => e.partidos.filter((p) => p.estado !== 'acabado' && seJuega(p) && p.fecha >= hoy).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))[0];
/** La semana, con los partidos reales por encima del día habitual. */
export function semanaDe(e: Pick<Estado, 'equipo' | 'partidos'> & Partial<Pick<Estado, 'libres' | 'sesiones'>>, d: Date): DiaSemana[] {
  const s = semana(e.equipo, d), cargado = e.partidos.filter((p) => p.estado === 'previo').length > 2, semanal = e.partidos.filter((p) => s.some((x) => x.fecha === p.fecha)), hay = semanal.filter(seJuega), no = semanal.filter((p) => !seJuega(p));
  return s.map((x) => { const p = hay.find((y) => y.fecha === x.fecha); if (p) return { ...x, tipo: 'partido', carga: 100, foco: `${p.rival ? `Contra ${p.rival}` : 'Partido'}`, momentos: ['partido'] }; const ses = e.sesiones?.find((y) => y.fecha === x.fecha); if (ses && x.tipo !== 'entreno') return { ...x, tipo: 'entreno', carga: 60, foco: ses.objetivo }; if (!ses && e.libres?.includes(x.fecha)) return { ...x, tipo: 'descanso', carga: 0, foco: 'Día libre', momentos: [] }; const q = no.find((y) => y.fecha === x.fecha); if (q && !ses && x.tipo !== 'entreno') return { ...x, tipo: 'descanso', carga: 0, foco: `${q.estado === 'anulado' ? 'No se juega' : 'Aplazado'}: ${q.rival || 'partido'}`, momentos: [] }; return x.tipo === 'partido' && (hay.length || cargado) ? { ...x, tipo: 'descanso', carga: 0, foco: 'Descanso', momentos: [] } : x; });
}
export const hoyIso = () => iso(new Date());
