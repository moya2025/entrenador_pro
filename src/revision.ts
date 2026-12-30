// La semana en cifras: lo que ha pasado, lo que falta y lo que toca. Solo con datos guardados.
import { llama } from './modelo';
import { GRUPOS_FASE } from './contenido/fases';
import type { Estado, Momento } from './modelo';
import { todas } from './evolucion';
import { marcador, minutosDe, proximo, semanaDe } from './partidos';
import { deIso, enTexto, iso, media, suma } from './reglas';

const f1 = (n: number) => n.toFixed(1).replace('.', ',');
export interface Revision { lunes: string; cifras: { t: string; v: string }[]; bien: string[]; ojo: string[]; toca: { t: string; h: string }[]; fases: { t: string; min: number }[] }
export function revision(e: Estado, lunes: string, hoy = iso(new Date())): Revision {
  const ds = semanaDe(e, deIso(lunes)), fs = ds.map((d) => d.fecha), ss = e.sesiones.filter((s) => fs.includes(s.fecha)), h = ss.filter((s) => s.hecha), ps = e.partidos.filter((p) => p.estado === 'acabado' && fs.includes(p.fecha)), ts = todas(e), pueden = e.jugadores.filter((j) => j.estado === 'disponible' || j.estado === 'tocado'), nom = (id: string) => { const j = e.jugadores.find((x) => x.id === id); return j ? llama(j) || `el ${j.dorsal}` : ''; };
  const rp = h.flatMap((s) => Object.values(s.rpe)), asis = h.length && pueden.length ? media(h.map((s) => pueden.filter((j) => !s.faltan.includes(j.id)).length / pueden.length)) * 100 : 0;
  const fase = new Map<string, number>(); for (const s of ss) for (const b of s.bloques) { const m = ts.find((t) => t.id === b.tareaId)?.momento as Momento | undefined, g = m && GRUPOS_FASE[m]; if (g) fase.set(g, (fase.get(g) ?? 0) + b.minutos); }
  const cifras = [{ t: 'Sesiones hechas', v: `${h.length} de ${ds.filter((d) => d.tipo === 'entreno').length}` }]; if (h.length) cifras.push({ t: 'Minutos entrenados', v: String(h.reduce((a, s) => a + suma(s.bloques), 0)) }); if (asis) cifras.push({ t: 'Asistencia', v: `${Math.round(asis)} %` }); if (rp.length) cifras.push({ t: 'Esfuerzo medio', v: f1(media(rp)) }); for (const p of ps) { const m = marcador(p); cifras.push({ t: `Contra ${p.rival || 'el rival'}`, v: `${m.gf} - ${m.gc}` }); }
  const bien: string[] = [], ojo: string[] = [], toca: Revision['toca'] = [];
  for (const s of h) for (const b of s.bloques) { if (s.valor[b.id] === 'bien') bien.push(`«${b.titulo}» funcionó.`); if (s.valor[b.id] === 'mal') ojo.push(`«${b.titulo}» no funcionó. Cámbiala o hazla más fácil.`); }
  for (const p of ps) { const m = marcador(p); if (!m.gc) bien.push(`Portería a cero contra ${p.rival || 'el rival'}.`); const t = p.eventos.filter((v) => v.tipo === 'golrival' && v.como), n = (k: Momento) => t.filter((v) => v.como === k).length; if (n('abp')) ojo.push(`${n('abp')} ${n('abp') === 1 ? 'gol encajado' : 'goles encajados'} a balón parado.`); if (n('tr_def')) ojo.push(`${n('tr_def')} ${n('tr_def') === 1 ? 'gol encajado' : 'goles encajados'} tras perder el balón.`); const mi = minutosDe(p), cero = p.convocados.filter((id) => !(mi.seg[id] > 0)); if (cero.length) ojo.push(`Convocados sin jugar: ${cero.map(nom).join(', ')}.`); }
  const dos = pueden.filter((j) => h.length > 1 && h.every((s) => s.faltan.includes(j.id))); if (dos.length) ojo.push(`No han venido en toda la semana: ${dos.map((j) => nom(j.id)).join(', ')}. Llámales.`);
  if (h.length && !rp.length) ojo.push('Nadie ha dicho cuánto le costó la sesión. Pide el esfuerzo al acabar.');
  const alto = h.filter((s) => Object.keys(s.rpe).length && media(Object.values(s.rpe)) >= 8); if (alto.length) ojo.push(`Esfuerzo muy alto el ${enTexto(alto[0].fecha)}. Afloja en la siguiente.`);
  for (const s of ss.filter((x) => !x.hecha && x.fecha < hoy)) toca.push({ t: `Cerrar la sesión del ${enTexto(s.fecha)}.`, h: '#sesion-' + s.fecha });
  const g = e.gestiones.filter((x) => !x.hecho && x.vence && x.vence <= fs[6]); if (g.length) toca.push({ t: g.length === 1 ? `Gestión pendiente: ${g[0].t.toLowerCase()}.` : `${g.length} gestiones pendientes para esta semana.`, h: '#gestiones' });
  const c = e.jugadores.flatMap((j) => (j.charlas ?? []).filter((x) => !x.hecho && x.revisar && x.revisar <= fs[6]).map((x) => ({ j, x }))); for (const { j, x } of c.slice(0, 3)) toca.push({ t: `Revisar con ${nom(j.id)}: ${x.acuerdo || x.tema}.`, h: '#seguimiento-' + j.id });
  const pr = proximo(e, hoy); if (pr && pr.convocados.length && !Object.keys(pr.confirma ?? {}).length) toca.push({ t: `Pedir confirmación para el partido${pr.rival ? ` contra ${pr.rival}` : ''}.`, h: '#partido-' + pr.id });
  if (pr && !Object.keys(pr.once).length) toca.push({ t: 'Preparar el once del próximo partido.', h: '#partido-' + pr.id });
  return { lunes, cifras, bien: [...new Set(bien)], ojo: [...new Set(ojo)], toca, fases: [...fase].map(([t, min]) => ({ t, min })).sort((a, b) => b.min - a.min) };
}
export function textoRevision(e: Estado, r: Revision): string {
  const p = e.repasos.find((x) => x.lunes === r.lunes), b = (t: string, xs: string[]) => (xs.length ? ['', t, ...xs.map((x) => `- ${x}`)] : []);
  return [`${e.equipo.nombre}. Semana del ${enTexto(r.lunes).replace(/^\w+ /, '')}`, ...r.cifras.map((c) => `${c.t}: ${c.v}`), ...b('Minutos por fase', r.fases.map((x) => `${x.t}: ${x.min}`)), ...b('Bien', [...r.bien, ...(p?.bien ? [p.bien] : [])]), ...b('A mejorar', [...r.ojo, ...(p?.mal ? [p.mal] : [])]), ...b('Cambios', p?.cambio ? [p.cambio] : []), ...b('Pendiente', r.toca.map((x) => x.t))].join('\n');
}
