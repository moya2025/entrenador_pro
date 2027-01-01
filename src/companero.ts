// Lo que el compañero sabe de tu día: programa, plantilla por dorsal, material, partido y gestiones. Sin nombres ni salud.
import { llama, type Partido } from './modelo';
import { cuentaLiga, rivalDe, sancionados } from './liga';
import { visibles, todas } from './evolucion';
import type { Estado, Sesion } from './modelo';
import { enPalabras, falta, materialSesion } from './material';
import { aLas, confirman, proximo, pueden, quedada, semanaDe, porQueNo, sinJugar } from './partidos';
import { comparaSistemas, NIVEL, RASGOS, SEGUNSIS, vistos } from './perfil';
import { enPrograma } from './programa';
import { deIso, DIAS, enTexto, iso, suma } from './reglas';
import { revision } from './revision';

export const gente = (e: Estado) => e.equipo.vienen || e.jugadores.filter((j) => j.estado === 'disponible' || j.estado === 'tocado').length || 16;
export const siguiente = (e: Estado, hoy = iso(new Date())) => e.sesiones.filter((s) => !s.hecha && s.fecha >= hoy).sort((a, b) => a.fecha.localeCompare(b.fecha))[0];
const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
export function cuentaSesion(e: Estado, s: Sesion): string {
  const m = materialSesion(s, todas(e), gente(e)), f = falta(e, m);
  return [`${cap(enTexto(s.fecha))}, a las ${s.hora}. ${s.objetivo}. ${suma(s.bloques)} minutos.`, s.bloques.map((b, i) => `${i + 1}. ${b.titulo}, ${b.minutos} minutos.`).join('\n'), `Material: ${enPalabras(m)}.${f.length ? ` Ojo, ${f.join('; ')}.` : ''}`, ...(s.guion ? [`Para empezar: «${s.guion.charla}»`, `Fíjate en esto: ${s.guion.fijate.slice(0, 2).join(' ')}`] : [])].join('\n\n');
}
/** Los partidos que no se juegan o cambian de día, con su motivo. */
export function cuentaCaidos(e: Estado, hoy = iso(new Date()), pregunta = ''): string {
  const xs = [...sinJugar(e, hoy), ...e.partidos.filter((p) => p.estado === 'previo' && p.antes && p.fecha >= hoy)]; const pas = e.partidos.filter((p) => p.estado === 'anulado' && p.fecha < hoy).slice(-2);
  const era = (p: Partido) => (p.estado === 'previo' ? p.antes! : p.fecha), n = Number(pregunta.match(/\b(\d{1,2})\b/)?.[1]), todos = [...pas, ...xs], ese = n ? todos.filter((p) => +era(p).slice(8) === n) : [];
  return (ese.length ? ese : todos).map((p) => `${cap(enTexto(era(p)))}, ${p.casa ? 'en casa contra' : 'fuera, contra'} ${p.rival || 'un rival'}: ${p.estado === 'previo' ? `se aplazó. ${p.motivo ? porQueNo(p).split('. ').slice(1).join('. ') : 'No sé el motivo.'} Ahora es el ${enTexto(p.fecha)}, ${aLas(p)}.` : porQueNo(p).replace(/^./, (c) => c.toLowerCase())}`).join('\n\n') || 'No tengo ningún partido anulado ni aplazado.';
}
export function cuentaPartido(e: Estado, hoy = iso(new Date())): string {
  const p = proximo(e, hoy); if (!p) return 'No tienes ningún partido apuntado.'; const c = confirman(p), hay = Object.keys(p.confirma ?? {}).length;
  return `${p.casa ? 'En casa contra' : 'Fuera, contra'} ${p.rival || 'rival por decidir'}, el ${enTexto(p.fecha)} ${aLas(p)}.${quedada(p) ? ` Llegada a las ${quedada(p)}` : ''}${p.lugar ? `${quedada(p) ? ', en' : ' En'} ${p.lugar}` : ''}${quedada(p) || p.lugar ? '.' : ''} ${p.convocados.length ? `${p.convocados.length} en la lista${hay ? `: ${c.si.length} vienen, ${c.no.length} no pueden, ${c.duda.length} con dudas y ${c.falta.length} sin contestar` : '. Aún no les has pedido confirmación'}.` : 'Todavía no hay lista.'}${Object.keys(p.once).length ? ` Once en ${p.sistema}.` : ' Falta el once.'}`;
}
/** El próximo rival, con los datos de la liga. A la nube va sin nombres de personas. */
export function cuentaRival(e: Estado, hoy = iso(new Date()), sinNombres = false): string {
  const p = proximo({ partidos: e.partidos.filter((x) => x.rivalId) }, hoy), r = p && e.liga && rivalDe(e.liga, p.rivalId!, p.casa); if (!p || !r) return 'No tengo datos del próximo rival. Cárgalos en Liga.';
  const c = sinNombres ? r.claves.filter((x) => !r.goleadores.some((g) => x.includes(g.n))) : r.claves;
  return `${p.rival}, el ${enTexto(p.fecha)} ${aLas(p)}, ${p.casa ? 'en casa' : 'fuera'}. ${c.join(' ')}${r.antes ? ` En la ida: ${r.antes.gf} a ${r.antes.gc}.` : ''}`;
}
export function cuentaSanciones(e: Estado): string { const v = sancionados(e), n = (id: string) => { const j = e.jugadores.find((x) => x.id === id)!; return `${llama(j) || 'dorsal'} (${j.dorsal})`; }; return !e.liga ? 'No tengo las sanciones. Cárgalas en Liga.' : v.length ? `${v.map((x) => `${n(x.id)}: ${x.quedan === 1 ? 'un partido' : `${x.quedan} partidos`}`).join('. ')}. Confírmalo con el club antes de dar la lista.` : 'Nadie tiene partidos pendientes, según los comités cargados.'; }
export function cuentaOnce(e: Estado, hoy = iso(new Date())): string {
  const p = proximo(e, hoy), ids = p?.convocados.length ? p.convocados : pueden(e, p).map((j) => j.id), v = e.jugadores.filter((j) => ids.includes(j.id) && vistos(j) >= 3).length;
  if (ids.length < 7) return 'Todavía no tengo a tus jugadores. Crea las fichas por dorsal en «Conocer y alinear» y márcales el puesto. En la primera sesión valoras lo que veas y te propongo onces.';
  const c = comparaSistemas(e, ids).slice(0, 2);
  return `Con lo que sé, encajan mejor ${c.map((x) => x.s).join(' y después ')}. ${SEGUNSIS[c[0].s] ?? ''} ${v < ids.length / 2 ? `Solo tengo valorados a ${v} de ${ids.length}: tómalo como un punto de partida.` : 'Sale de sus puestos y de lo que has valorado.'} ${c[0].fuera ? `Hay ${c[0].fuera} ${c[0].fuera === 1 ? 'puesto que revisar' : 'puestos que revisar'}.` : ''}`.trim();
}
export const cuentaGestiones = (e: Estado, hoy = iso(new Date())) => { const g = e.gestiones.filter((x) => !x.hecho).sort((a, b) => (a.vence || '9').localeCompare(b.vence || '9')); return g.length ? `${g.length === 1 ? 'Queda una gestión' : `Quedan ${g.length} gestiones`}. ${g.length > 4 ? 'Las primeras' : 'Son'}:\n\n${g.slice(0, 4).map((x) => `- ${x.t}${x.vence ? (x.vence < hoy ? `. Iba para el ${enTexto(x.vence)}` : `, para el ${enTexto(x.vence)}`) : ''}`).join('\n')}` : 'No hay gestiones pendientes.'; };
export function cuentaSemana(e: Estado, hoy = iso(new Date())): string { const l = semanaDe(e, deIso(hoy))[0].fecha, r = revision(e, l, hoy); return [r.cifras.map((c) => `${c.t}: ${c.v}.`).join(' '), ...(r.bien.length ? [`Bien: ${r.bien.join(' ')}`] : []), ...(r.ojo.length ? [`A mejorar: ${r.ojo.join(' ')}`] : []), ...(r.toca.length ? [`Pendiente: ${r.toca.map((x) => x.t).join(' ')}`] : [])].join('\n\n'); }

/** Qué tiene delante el entrenador, para que «esto» signifique algo. */
export function aqui(e: Estado, r: string): string {
  const [k, id] = [r.split('-')[0], r.slice(r.indexOf('-') + 1)];
  if (k === 'sesion') { const s = e.sesiones.find((x) => x.fecha === id); return s ? `La sesión del ${cuentaSesion(e, s)}` : `El día ${id}, sin sesión.`; }
  if (r === 'campo') { const s = e.sesiones.find((x) => x.id === e.campo?.sesionId), b = s?.bloques[e.campo!.bloque], t = b && todas(e).find((x) => x.id === b.tareaId); return s && b ? `Está dirigiendo en el campo «${b.titulo}» (${b.minutos} min). ${t ? `Reglas: ${t.reglas} Más fácil: ${t.masFacil} Más difícil: ${t.masDificil}` : b.detalle ?? ''}` : 'El modo campo.'; }
  if (k === 'partido' && e.partidos.some((p) => p.id === id)) { const p = e.partidos.find((x) => x.id === id)!; return `El partido ${p.casa ? 'en casa' : 'fuera'} contra ${p.rival || 'rival por decidir'}, el ${p.fecha}. Plan: ${p.plan || 'sin escribir'}.`; }
  if (k === 'tarea') { const t = todas(e).find((x) => x.id === id); return t ? `La tarea «${t.titulo}» (${t.id}): ${t.reglas}` : 'Una tarea.'; }
  if (k === 'ficha' || k === 'informe' || (k === 'seguimiento' && r !== k)) { const j = e.jugadores.find((x) => x.id === id); return j ? `La ficha del dorsal ${j.dorsal}, ${j.puesto.toLowerCase()}.` : 'Una ficha.'; }
  return `La pantalla «${r}».`;
}
/** Contexto para la IA. Los jugadores van por dorsal. */
export function contexto(e: Estado, q: string, r: string, hoy = iso(new Date())): string {
  const s = siguiente(e, hoy), ps = enPrograma(e), ws = q.toLowerCase().split(/[^a-záéíóúñ]+/).filter((w) => w.length > 4).map((w) => w.slice(0, 6)), rel = ws.length ? visibles(e).map((t) => ({ t, n: ws.filter((w) => `${t.titulo} ${t.objetivo} ${t.familia ?? ''}`.toLowerCase().includes(w)).length })).filter((x) => x.n).sort((a, b) => b.n - a.n).slice(0, 14).map((x) => `${x.t.id} | ${x.t.titulo} | ${x.t.momento}`) : [];
  const js = e.jugadores.map((j) => `${j.dorsal} ${j.porVer ? 'puesto por ver' : j.puesto.toLowerCase()}${j.puesto2 ? `/${j.puesto2.toLowerCase()}` : ''}, pie ${j.pie}, ${j.estado === 'disponible' ? 'disponible' : 'no disponible del todo'}${vistos(j) ? ` (${Object.entries(j.rasgos ?? {}).filter(([, v]) => v).map(([k, v]) => `${RASGOS[k]?.t.toLowerCase() ?? k}: ${NIVEL[v!].toLowerCase()}`).join(', ')})` : ''}`);
  return [`Hoy es ${enTexto(hoy)} (${hoy}). Tiene delante: ${aqui(e, r)}`, `Equipo: ${e.equipo.competicion || e.equipo.categoria}. Sistema: ${e.equipo.sistema ?? 'sin decidir'}. Vienen unos ${gente(e)}. Entrena ${e.equipo.dias.map((d) => DIAS[d].toLowerCase()).join(' y ')}.`,
    s ? `Próxima sesión: ${cuentaSesion(e, s)}` : 'Sin próxima sesión preparada.', ...(ps.length ? [`Programa: ${ps.map((x) => `${x.fecha} ${x.objetivo}${x.hecha ? ' (hecha)' : ''}`).join(' ; ')}`] : []), `Próximo partido: ${cuentaPartido(e, hoy)}`, ...(e.liga ? [`Liga: ${cuentaLiga(e.liga)}`, `Próximo rival: ${cuentaRival(e, hoy, true)}`] : []), `Plantilla: ${js.join(' ; ') || 'todavía sin fichas'}`, `Gestiones: ${cuentaGestiones(e, hoy)}`, ...(rel.length ? [`Tareas que encajan con la pregunta: ${rel.join(' ; ')}`] : [])].join('\n');
}
