// Avisos y calendario. El calendario del móvil avisa aunque la aplicación esté cerrada.
import type { Estado } from './modelo';
import { porVenir } from './agenda';
import { proximo, quedada, seJuega, semanaDe } from './partidos';
import { deIso, enTexto, iso } from './reglas';

export interface Aviso { id: string; tipo: string; fecha: string; hora?: string; min?: number; t: string; h: string }
export const TIPOS: Record<string, string> = { entreno: 'Entrenamientos', partido: 'Partidos', cita: 'Mi agenda', gestion: 'Gestiones', curso: 'Plazos del curso', permiso: 'Permisos de imagen' };
const mas = (f: string, n: number) => { const d = deIso(f); d.setDate(d.getDate() + n); return iso(d); };
export function avisos(e: Estado, hoy: string, dias = 14): Aviso[] {
  const r: Aviso[] = [], fin = mas(hoy, dias);
  for (let k = 0; k <= dias; k += 7) for (const d of semanaDe(e, deIso(mas(hoy, k)))) if (d.tipo === 'entreno' && d.fecha >= hoy && d.fecha <= fin && !r.some((x) => x.id === 's' + d.fecha)) { const s = e.sesiones.find((x) => x.fecha === d.fecha); if (s?.hecha) continue; r.push({ id: 's' + d.fecha, tipo: 'entreno', fecha: d.fecha, hora: (s ? s.hora : e.equipo.hora) || undefined, min: e.equipo.duracion, t: `Entrenamiento${s && !s.hora ? ', hora por confirmar' : ''}: ${(s?.objetivo ?? d.foco).toLowerCase()}`, h: '#sesion-' + d.fecha }); }
  for (const p of e.partidos) if (p.estado !== 'acabado' && seJuega(p) && p.fecha >= hoy && p.fecha <= fin) r.push({ id: 'p' + p.id, tipo: 'partido', fecha: p.fecha, hora: quedada(p) || undefined, min: 60 + p.partes * p.minutos + 20, t: `${p.hora ? 'Partido' : 'Partido, hora por confirmar,'}${p.rival ? ` contra ${p.rival}` : ''}${p.lugar ? `, en ${p.lugar}` : ''}`, h: '#partido-' + p.id });
  for (const x of [...e.curso.plazos.filter((x) => !x.hecho).map((x) => ({ id: x.id, t: x.t, f: x.fecha })), ...e.curso.piezas.filter((x) => !x.hecha && x.vence).map((x) => ({ id: x.id, t: `Entregar: ${x.t.toLowerCase()}`, f: x.vence }))]) if (x.f >= hoy && x.f <= fin) r.push({ id: 'c' + x.id, tipo: 'curso', fecha: x.f, t: x.t, h: '#curso' });
  for (const c of porVenir(e, hoy)) if (c.f >= hoy && c.f <= fin) r.push({ id: 'a' + c.id, tipo: 'cita', fecha: c.f, hora: c.h, min: c.dura ?? 120, t: `${c.t}${c.h ? '' : ', hora por confirmar'}${c.lugar ? `, en ${c.lugar}` : ''}`, h: '#agenda' });
  for (const g of e.gestiones) if (!g.hecho && g.vence && g.vence <= fin) r.push({ id: 'g' + g.id, tipo: 'gestion', fecha: g.vence < hoy ? hoy : g.vence, t: g.t, h: '#gestiones' });
  const cad = e.jugadores.filter((j) => j.imagen && j.imagenHasta && j.imagenHasta <= fin); if (cad.length) r.push({ id: 'perm', tipo: 'permiso', fecha: cad.map((j) => j.imagenHasta!).sort()[0] < hoy ? hoy : cad.map((j) => j.imagenHasta!).sort()[0], t: cad.length === 1 ? 'Caduca un permiso de imagen' : `Caducan ${cad.length} permisos de imagen`, h: '#equipo' });
  return r.filter((x) => !e.avisosOff.includes(x.tipo)).sort((a, b) => (a.fecha + (a.hora ?? '')).localeCompare(b.fecha + (b.hora ?? '')));
}
const escapa = (s: string) => s.replace(/\\/g, '\\\\').replace(/([;,])/g, '\\$1').replace(/\n/g, '\\n');
const plega = (l: string) => { const r: string[] = []; let a = ''; for (const c of l) { if (new TextEncoder().encode(a + c).length > (r.length ? 73 : 74)) { r.push(a); a = ''; } a += c; } r.push(a); return r.join('\r\n '); };
/** Archivo de calendario. Las horas van sin zona: valen para el lugar donde estés. */
export function ics(xs: Aviso[], ahora = new Date()): string {
  const d = (f: string) => f.replaceAll('-', ''), sello = ahora.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const ev = xs.flatMap((x) => {
    const ini = x.hora ? `DTSTART:${d(x.fecha)}T${x.hora.replace(':', '')}00` : `DTSTART;VALUE=DATE:${d(x.fecha)}`, dur = x.hora ? [`DURATION:PT${x.min ?? 60}M`] : [];
    const alarma = (t: string) => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escapa(x.t)}`, `TRIGGER:${t}`, 'END:VALARM'];
    return ['BEGIN:VEVENT', `UID:${x.id}@entrenador-pro`, `DTSTAMP:${sello}`, ini, ...dur, `SUMMARY:${escapa(x.t)}`, ...(x.hora ? alarma('-PT2H') : [...alarma('-P7D'), ...alarma('-P1D')]), 'END:VEVENT'];
  });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Entrenador Pro//ES', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR'].map(plega).join('\r\n') + '\r\n';
}
export const cuando = (x: Aviso, hoy: string) => `${x.fecha === hoy ? 'Hoy' : x.fecha === mas(hoy, 1) ? 'Mañana' : enTexto(x.fecha).replace(/^./, (c) => c.toUpperCase())}${x.hora ? `, a las ${x.hora}` : ''}`;
export { proximo };
