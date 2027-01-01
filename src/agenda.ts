// Los planes de quien entrena, fuera del equipo, y si chocan con entrenamientos o partidos. Sin IA.
import type { Cita, Estado } from './modelo';
import { quedada, semanaDe, seJuega } from './partidos';
import { deIso, enTexto } from './reglas';

export type Nivel = 'libre' | 'justo' | 'choca' | 'duda';
export const NIVELES: Record<Nivel, string> = { libre: 'Puedes ir', justo: 'Llegas justo', choca: 'Coincide', duda: 'Depende del día y la hora' };
const min = (h: string) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; }, hora = (n: number) => `${String(Math.floor(n / 60) % 24).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
/** Con menos margen que esto, cualquier retraso te deja fuera. */
const MARGEN = 75;
export interface Compromiso { t: string; h: string; ini?: number; fin?: number }
/** Qué hay ese día con el equipo. Un partido cuenta desde la llegada hasta después de la ducha. */
export function compromisos(e: Estado, f: string): Compromiso[] {
  const ps = e.partidos.filter((p) => p.fecha === f && seJuega(p) && p.estado !== 'acabado'), r: Compromiso[] = ps.map((p) => ({ t: `el partido contra ${p.rival || 'un rival por decidir'}`, h: '#partido-' + p.id, ...(p.hora ? { ini: min(quedada(p)), fin: min(p.hora) + p.partes * p.minutos + 35 } : {}) }));
  const s = e.sesiones.find((x) => x.fecha === f && !x.hecha), d = semanaDe(e, deIso(f)).find((x) => x.fecha === f), h = s ? s.hora : e.equipo.hora;
  if (s || (!ps.length && d?.tipo === 'entreno')) r.push({ t: 'el entrenamiento', h: '#sesion-' + f, ...(h ? { ini: min(h), fin: min(h) + e.equipo.duracion } : {}) });
  return r;
}
export function cruce(e: Estado, f: string, h: string, dura = 120, viaje = 30): { n: Nivel; t: string; con?: Compromiso } {
  const ini = min(h), fin = ini + dura, out = compromisos(e, f).map((c) => {
    if (c.ini === undefined) return { n: 'duda' as Nivel, t: `Ese día tienes ${c.t}, todavía sin hora.`, con: c };
    if (ini < c.ini) { const llegas = fin + viaje, m = c.ini - llegas; return { n: (m < 0 ? 'choca' : m < MARGEN ? 'justo' : 'libre') as Nivel, con: c, t: m < 0 ? `Saldrías hacia las ${hora(fin)} y ${c.t} te pide estar a las ${hora(c.ini)}.` : `Acaba hacia las ${hora(fin)}, llegas hacia las ${hora(llegas)} y ${c.t} te pide estar a las ${hora(c.ini)}.` }; }
    const llegas = c.fin! + viaje, m = ini - llegas; return { n: (m < 0 ? 'choca' : m < 30 ? 'justo' : 'libre') as Nivel, con: c, t: m < 0 ? `${c.t.replace(/^./, (x) => x.toUpperCase())} acaba hacia las ${hora(c.fin!)}: llegarías hacia las ${hora(llegas)}.` : `Antes tienes ${c.t}, y te da tiempo.` };
  });
  const orden: Nivel[] = ['choca', 'duda', 'justo', 'libre']; return out.sort((a, b) => orden.indexOf(a.n) - orden.indexOf(b.n))[0] ?? { n: 'libre', t: 'Ese día no tienes nada con el equipo.' };
}
const y = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}` : xs[0] ?? ''), mayus = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
/** El veredicto de una cita. Sin hora fija, mira cada día y cada hora en que puede caer. */
export function miraCita(e: Estado, c: Cita): { n: Nivel; xs: string[] } {
  if (c.h) { const r = cruce(e, c.f, c.h, c.dura, c.viaje); return { n: r.n, xs: [r.t] }; }
  const op = c.opciones?.length ? c.opciones : [], xs: string[] = [], ns: Nivel[] = []; if (!op.length) { const k = compromisos(e, c.f); return k.length ? { n: 'duda', xs: [`Ese día tienes ${y(k.map((x) => (x.ini === undefined ? x.t : `${x.t} a partir de las ${hora(x.ini)}`)))}.`] } : { n: 'libre', xs: ['Ese día no tienes nada con el equipo.'] }; }
  const libres: string[] = []; for (const { f, hs } of op) {
    const rs = hs.map((h) => ({ h, r: cruce(e, f, h, c.dura, c.viaje) })); ns.push(...rs.map((x) => x.r.n)); if (rs.every((x) => x.r.n === 'libre')) { libres.push(f); continue; }
    const de = (n: Nivel) => rs.filter((x) => x.r.n === n).map((x) => x.h), con = rs.find((x) => x.r.con)?.r.con, p: string[] = []; if (de('choca').length) p.push(`coincide a las ${y(de('choca'))}`); if (de('justo').length) p.push(`llegas justo a las ${y(de('justo'))}`); if (de('libre').length) p.push(`puedes a las ${y(de('libre'))}`); if (de('duda').length) p.push('falta la hora de lo tuyo');
    xs.push(`${mayus(enTexto(f))}: tienes ${con?.t ?? 'algo con el equipo'}. Si se juega ese día, ${p.join('; ')}.`);
  }
  if (libres.length) xs.unshift(`${xs.length ? 'Sin problema' : 'Caiga como caiga, puedes'}: ${y(libres.map((f) => enTexto(f)))}.`);
  return { n: ns.every((n) => n === 'libre') ? 'libre' : ns.every((n) => n === 'choca') ? 'choca' : 'duda', xs };
}
export const ultimoDia = (c: Cita) => [c.f, ...(c.h ? [] : (c.opciones ?? []).map((o) => o.f))].sort().at(-1)!;
export const porVenir = (e: Pick<Estado, 'citas'>, hoy: string) => (e.citas ?? []).filter((c) => ultimoDia(c) >= hoy).sort((a, b) => (a.f + (a.h ?? '')).localeCompare(b.f + (b.h ?? '')));
export const cuandoCita = (c: Cita) => `${mayus(enTexto(c.f))}${c.h ? `, ${c.h}` : ', hora por confirmar'}`;
/** Respuesta corta para el asistente. */
export function cuentaAgenda(e: Estado, hoy: string): string {
  const xs = porVenir(e, hoy); if (!xs.length) return 'No tienes nada apuntado en tu agenda. Añádelo en «Mi agenda» y te digo si coincide con el equipo.';
  return xs.slice(0, 4).map((c) => { const r = miraCita(e, c); return `${c.t}. ${cuandoCita(c)}. ${NIVELES[r.n]}. ${r.xs.join(' ')}`; }).join('\n\n');
}
const FECHA = /^\d{4}-\d{2}-\d{2}$/, HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
/** Pone al día las citas que vienen de fuera. Solo cambia fecha y hora de las que ya conoce. */
export function ponHoras(cs: Cita[] | undefined, xs: unknown): { citas: Cita[] | undefined; dice: string[] } {
  const dice: string[] = []; if (!cs || !Array.isArray(xs)) return { citas: cs, dice };
  const citas = cs.map((c) => { const x = xs.find((q) => q && typeof q === 'object' && q.id === c.id); if (!x || !FECHA.test(x.f) || (x.h && !HORA.test(x.h)) || (x.f === c.f && (x.h ?? c.h) === c.h)) return c; const n: Cita = { ...c, f: x.f, h: x.h || (x.f === c.f ? c.h : undefined) }; if (n.h) delete n.opciones; dice.push(`${c.t}: ${enTexto(n.f)}${n.h ? `, ${n.h}` : ''}.`); return n; });
  return { citas: dice.length ? citas : cs, dice };
}
