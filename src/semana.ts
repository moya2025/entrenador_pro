// La semana sin IA: qué toca cada día, de dónde sale y qué tareas encajan.
import { PRINCIPIOS } from './contenido/principios';
import { md } from './creador';
import { visibles } from './evolucion';
import { edadDe, MOMENTOS, nuevoId, type DiaPlan, type Estado, type Momento, type SemanaPlan, type Sesion, type Tarea } from './modelo';
import { proximo, semanaDe } from './partidos';
import { deIso, iso, lunesDe, montarSesion } from './reglas';
import { contar } from './video';

const DEF: Partial<Record<Momento, string[]>> = { org_of: ['progresar', 'apoyos', 'amplitud', 'conservar'], org_def: ['juntos', 'bascular', 'coberturas', 'orientar'], tr_def: ['cinco', 'frenar', 'replegar'], tr_of: ['contra', 'abrirse', 'seguro'], abp: ['papeles', 'rechace', 'cobertura-abp'], finalizacion: ['profundidad', 'amplitud', 'desmarques'] };
const RPE = (carga: number) => (carga >= 85 ? 7 : carga >= 65 ? 6 : carga >= 45 ? 5 : 3);
export const grupoP = (id: string): Momento => PRINCIPIOS.find((g) => g.xs.some((x) => x[0] === id))?.m ?? 'org_of';
/** Veces que se ha trabajado cada contenido en las sesiones cerradas. */
export function trabajado(e: Estado): Record<string, number> { const v = new Map(visibles(e).map((t) => [t.id, t.contenidos ?? []])), r: Record<string, number> = {}; for (const s of e.sesiones.filter((x) => x.hecha)) for (const b of s.bloques) for (const c of v.get(b.tareaId ?? '') ?? []) r[c] = (r[c] ?? 0) + 1; return r; }
export function prioridades(e: Estado, hasta: string): SemanaPlan['prioridades'] {
  const r: SemanaPlan['prioridades'] = [], ju = e.partidos.filter((p) => p.estado === 'acabado' && p.fecha <= hasta).sort((a, b) => b.fecha.localeCompare(a.fecha)), u = ju[0], p = proximo(e, iso(new Date()));
  if (u) for (const t of u.prioridades.filter((x) => x.trim())) r.push({ t, porque: `Lo apuntaste tras el partido contra ${u.rival || 'el último rival'}.`, de: 'propio' });
  const g: Partial<Record<Momento, number>> = {}; for (const q of ju.slice(0, 5)) for (const v of q.eventos) if (v.tipo === 'golrival' && v.como) g[v.como] = (g[v.como] ?? 0) + 1;
  const peor = Object.entries(g).sort((a, b) => b[1] - a[1])[0]; if (peor && peor[1] >= 2) r.push({ t: `Encajar menos en «${MOMENTOS[peor[0] as Momento].toLowerCase()}»`, porque: `${peor[1]} goles recibidos así en los últimos ${Math.min(5, ju.length)} partidos.`, de: 'propio' });
  const vp = e.videos.find((v) => v.de === 'propio' && v.marcas.some((m) => m.ok)); if (vp) { const c = contar(vp, e.etiquetas).filter((x) => x.e.signo === 'mal').sort((a, b) => b.n - a.n)[0]; if (c) r.push({ t: `Corregir: ${c.e.t.toLowerCase()}`, porque: `${c.n} ${c.n === 1 ? 'jugada marcada' : 'jugadas marcadas'} en «${vp.t}».`, de: 'propio' }); }
  const vr = e.videos.find((v) => v.de === 'rival' && (v.partidoId === p?.id || (!!v.rival && v.rival === p?.rival))); if (vr) for (const [k, t] of [['sufre', 'Aprovechar'], ['hace', 'Preparar la respuesta']] as const) if (vr[k].trim()) r.push({ t: `${t}: ${vr[k].trim().split(/[.\n]/)[0].toLowerCase()}`, porque: `Sale de tu análisis de ${vr.rival || vr.t}.`, de: 'rival' });
  if (r.length < 2 && e.principios.length) { const h = trabajado(e), m = [...e.principios].sort((a, b) => (h[a] ?? 0) - (h[b] ?? 0))[0], n = PRINCIPIOS.flatMap((x) => x.xs).find((x) => x[0] === m); if (n) r.push({ t: n[1], porque: h[m] ? 'De tus principios, es el que menos has entrenado.' : 'Es uno de tus principios y aún no lo has entrenado.', de: 'propio' }); }
  return r.slice(0, 5);
}
export function proponerSemana(e: Estado, lunes: Date, propio: number): SemanaPlan {
  const h = trabajado(e), usados: string[] = [], dias: Record<string, DiaPlan> = {}, pr = prioridades(e, iso(new Date(+lunes + 6 * 864e5))), ds = semanaDe(e, lunes).filter((d) => d.tipo === 'entreno');
  const toma = (m: Momento, n: number) => { const mios = PRINCIPIOS.find((g) => g.m === m)?.xs.map((x) => x[0]).filter((x) => e.principios.includes(x)) ?? [], c = [...mios.sort((a, b) => (h[a] ?? 0) - (h[b] ?? 0)), ...(DEF[m] ?? [])].filter((x, i, a) => a.indexOf(x) === i && !usados.includes(x)).slice(0, n); usados.push(...c); return c; };
  ds.forEach((d) => { const [a, b] = d.momentos, c = [...toma(a, 2), ...(b ? toma(b, 1) : [])], q = md(e, d.fecha), lejos = d.carga >= 65; dias[d.fecha] = { objetivo: d.foco, contenidos: c, rpe: RPE(d.carga), porque: d.carga <= 40 ? 'Es la víspera: poco esfuerzo, ritmo alto y pausas largas.' : lejos ? `Queda margen hasta el partido${q ? ` (${q})` : ''}: es el día para exigir.` : 'Esfuerzo medio: detalles y balón parado, sin cargar las piernas.' }; });
  return { lunes: iso(lunes), propio, prioridades: pr.filter((x) => (propio >= 90 ? x.de === 'propio' : propio <= 10 ? x.de === 'rival' : true)).length ? pr.filter((x) => (propio >= 90 ? x.de === 'propio' : propio <= 10 ? x.de === 'rival' : true)) : pr, dias };
}
/** Sesión para un día del plan: las tareas que mejor cubren sus contenidos. */
export function sesionDe(e: Estado, fecha: string, plan?: DiaPlan, azar = Math.random): Sesion {
  const d = semanaDe(e, deIso(fecha)).find((x) => x.fecha === fecha)!, edad = edadDe(e.equipo.categoria), gente = e.equipo.vienen || e.jugadores.filter((j) => j.estado === 'disponible' || j.estado === 'tocado').length || 16, ms = plan?.contenidos.length ? [...new Set(plan.contenidos.map(grupoP))] : d.momentos.length && d.tipo === 'entreno' ? d.momentos : (['org_of', 'tr_of'] as Momento[]);
  const nota = (t: Tarea) => (t.contenidos ?? []).filter((c) => plan?.contenidos.includes(c)).length * 3 + (t.contenidos ?? []).filter((c) => e.principios.includes(c)).length * 0.5 - Math.abs(t.rpe - (plan?.rpe ?? t.rpe)) * 0.6 + azar(), cand = visibles(e).filter((t) => t.familia !== 'Porteros' && t.fichas.filter((f) => ['propio', 'rival', 'portero', 'comodin'].includes(f.e)).length <= Math.max(gente, 8)).map((t) => ({ t, n: nota(t) })).sort((a, b) => b.n - a.n).map((x) => x.t);
  return { id: nuevoId(), fecha, hora: e.equipo.hora, objetivo: plan?.objetivo || (d.tipo === 'entreno' ? d.foco : 'Sesión libre'), bloques: montarSesion(e.equipo.duracion, ms, cand, edad, plan ? () => 0 : azar, e.ajustes), hecha: false, faltan: [], notas: [], valor: {}, rpe: {} };
}
export const lunesMas = (n: number) => { const l = lunesDe(new Date()); l.setDate(l.getDate() + 7 * n); return l; };
