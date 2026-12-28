// Encargos concretos a la IA. Cada respuesta se comprueba aquí antes de enseñarla.
import { contexto, FORMATO_TAREA, REGLAS_TAREA, resumenT } from '../creador';
import { visibles } from '../evolucion';
import { CAMPOS, edadDe, ESTRATEGIAS, MOMENTOS, nuevoId, SITUACIONES, type DiaPlan, type Equipo, type Estado, type FichaP, type Momento, type Plan, type SemanaPlan, type Tarea, type TipoAccion, type TipoCampo, type TipoFicha, type TrazoP } from '../modelo';
import { PRINCIPIOS } from '../contenido/principios';
import { buscar } from '../saber';
import { objeto } from './conexion';
import { ErrorIA } from './motores';

export const sistemaMensaje = (e: Equipo) => `Escribes mensajes breves para un entrenador de fútbol de categoría ${e.categoria}. Español de España, trato cercano y respetuoso, sin exagerar.
No des consejos médicos ni diagnósticos. No inventes datos: deja un hueco entre corchetes si falta algo. Devuelve solo el mensaje.`;

const num = (v: unknown, min: number, max: number, def: number) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n * 10) / 10)) : def; };
const txt = (v: unknown, max = 400) => (typeof v === 'string' ? v : '').trim().slice(0, max);
export const lista = (v: unknown, n = 8, max = 300): string[] => (Array.isArray(v) ? v : typeof v === 'string' && v.trim() ? [v] : []).map((x) => txt(x, max)).filter(Boolean).slice(0, n);
const FI: TipoFicha[] = ['propio', 'rival', 'portero', 'comodin', 'balon', 'cono', 'porteria', 'mini', 'pica', 'chino', 'valla', 'escalera'], AC: TipoAccion[] = ['pase', 'conduccion', 'desmarque', 'tiro', 'presion'], COL = /^#[\da-f]{6}$/i;
const TODOS = new Set(PRINCIPIOS.flatMap((g) => g.xs.map((x) => x[0])));

export function comprobarTarea(j: any): Tarea {
  const titulo = txt(j?.titulo, 90), reglas = txt(j?.reglas ?? j?.descripcion, 1100);
  if (!titulo || !reglas) throw new ErrorIA('La tarea venía incompleta: faltaba el título o las reglas.');
  const fichas: FichaP[] = (Array.isArray(j.fichas) ? j.fichas : []).filter((x: any) => x && FI.includes(x.e)).slice(0, 60).map((x: any) => ({ id: nuevoId(), e: x.e, n: String(x.n ?? '').slice(0, 2), x: num(x.x, 1, 99, 50), y: num(x.y, 2, 98, 50), ...(COL.test(x.color) ? { color: x.color } : {}) }));
  const trazos: TrazoP[] = (Array.isArray(j.trazos) ? j.trazos : []).filter((x: any) => x && ['zona', 'circulo', 'texto'].includes(x.tipo) && Array.isArray(x.pts) && x.pts.length >= 2).slice(0, 8).map((x: any) => { const p = x.pts.slice(0, 4).map((v: unknown) => num(v, 0, 100, 50)); while (p.length < 4) p.push(p[p.length - 2]); return { id: nuevoId(), tipo: x.tipo, pts: p, t: txt(x.t, 30), color: COL.test(x.color) ? x.color : '#ffc800', discontinua: true }; });
  return {
    id: nuevoId(), titulo, reglas, momento: Object.hasOwn(MOMENTOS, String(j.momento)) ? (j.momento as Momento) : 'org_of', edadMin: num(j.edadMin, 5, 18, 8), objetivo: txt(j.objetivo),
    largo: num(j.largo, 5, 110, 30), ancho: num(j.ancho, 5, 75, 20), series: Math.round(num(j.series, 1, 10, 3)), minutos: num(j.minutos, 1, 20, 4), pausa: num(j.pausa, 0, 5, 1), rpe: Math.round(num(j.rpe, 1, 10, 6)),
    material: txt(j.material), conBalon: txt(j.conBalon), sinBalon: txt(j.sinBalon), masFacil: txt(j.masFacil), masDificil: txt(j.masDificil), fichas,
    acciones: (Array.isArray(j.acciones) ? j.acciones : []).filter((x: any) => x && AC.includes(x.tipo)).slice(0, 20).map((x: any) => ({ id: nuevoId(), tipo: x.tipo, x1: num(x.x1, 1, 99, 50), y1: num(x.y1, 2, 98, 50), x2: num(x.x2, 1, 99, 50), y2: num(x.y2, 2, 98, 50) })),
    origen: 'ia', trazos, campo: Object.hasOwn(CAMPOS, String(j.campo)) ? (j.campo as TipoCampo) : 'libre', estrategia: ESTRATEGIAS.includes(j.estrategia) ? j.estrategia : undefined, situacion: SITUACIONES.includes(j.situacion) ? j.situacion : undefined,
    normas: lista(j.normas, 6), errores: lista(j.errores, 5), contenidos: lista(j.contenidos, 6, 30).filter((x) => TODOS.has(x)), petos: (Array.isArray(j.petos) ? j.petos : []).slice(0, 6).map((x: any) => ({ color: txt(x?.color, 12), t: txt(x?.t, 60), quien: txt(Array.isArray(x?.quien) ? x.quien.join(', ') : x?.quien, 120) })).filter((x: any) => x.t || x.quien),
  };
}
export function leerTarea(respuesta: string): Tarea { let j: any; try { j = objeto(respuesta); } catch { throw new ErrorIA('La IA no ha devuelto una tarea que se pueda leer. Prueba otra vez o con otro modelo.'); } return comprobarTarea(j); }

/** Conversación del creador: crea, cambia o quita tareas numeradas. */
export const sistemaCreador = (e: Estado, ts: Tarea[]) => `Eres el creador de tareas de un entrenador de fútbol. Hablas como un segundo entrenador con experiencia: español de España, claro y breve.
${contexto(e)}
TAREAS SOBRE LA MESA: ${ts.length ? ts.map(resumenT).join('\n') : 'ninguna todavía.'}
Qué puedes hacer: crear tareas nuevas, rehacer una (T1, T2…), añadir más o quitar. Si piden varias, que progresen de fácil a difícil. Explica en la respuesta qué has preparado, por qué encaja con el día, el rival y la edad, y qué has supuesto.
${REGLAS_TAREA}
Responde SOLO con JSON: {"respuesta":"","crear":[TAREA],"cambiar":[{"n":2,"tarea":TAREA COMPLETA}],"quitar":[3]}
TAREA = ${FORMATO_TAREA}`;
export function leerCreador(bruto: string, ts: Tarea[]): { t: string; tareas: Tarea[]; hecho: number } {
  const j = objeto(bruto); let r = [...ts], n = 0; const prueba = (x: any) => { try { return comprobarTarea(x); } catch { return null; } };
  for (const c of Array.isArray(j.cambiar) ? j.cambiar : []) { const i = Math.round(+c?.n) - 1, t = prueba(c?.tarea); if (t && r[i]) { r[i] = { ...t, id: r[i].id }; n++; } }
  const q = new Set((Array.isArray(j.quitar) ? j.quitar : []).map((x: any) => Math.round(+x) - 1)); if (q.size) { r = r.filter((_, i) => !q.has(i)); n += q.size; }
  for (const c of (Array.isArray(j.crear) ? j.crear : []).slice(0, 6)) { const t = prueba(c); if (t) { r.push(t); n++; } }
  return { t: txt(j.respuesta, 2500) || (n ? 'Hecho.' : 'No he podido preparar ninguna tarea con eso. Dime qué quieres trabajar.'), tareas: r.slice(0, 12), hecho: n };
}
export const sistemaRetoque = (e: Estado, t: Tarea, dibujo: boolean) => `Eres el diseñador de tareas de un entrenador de fútbol.
${contexto(e)}
TAREA ACTUAL: ${JSON.stringify({ ...t, id: undefined, origen: undefined, familia: undefined, fichas: t.fichas.map(({ id: _i, ...f }) => f), acciones: t.acciones.map(({ id: _i, ...a }) => a), trazos: t.trazos?.map(({ id: _i, ...z }) => z) })}
${dibujo ? 'Rehaz SOLO el dibujo (fichas, acciones, trazos, campo) para que coincida exactamente con el texto. No cambies lo escrito.' : 'Aplica el cambio que pide y mantén coherentes texto, medidas y dibujo. No toques lo que no haga falta.'}
${REGLAS_TAREA}
Responde SOLO con JSON: {"respuesta":"qué has cambiado, en una frase","tarea":${FORMATO_TAREA}}`;
export function leerRetoque(bruto: string, t: Tarea, dibujo: boolean): { t: Tarea; r: string } { const j = objeto(bruto), n = comprobarTarea(j.tarea ?? j); return { r: txt(j.respuesta, 400) || 'Hecho.', t: dibujo ? { ...t, fichas: n.fichas, acciones: n.acciones, trazos: n.trazos, campo: n.campo } : { ...n, id: t.id } }; }

// --- Semana
export const sistemaSemana = (e: Estado, dias: { fecha: string; md: string; tipo: string }[], propio: number, notas: string) => `Planificas la semana de un equipo de fútbol.
${contexto(e)}
DÍAS: ${dias.map((d) => `${d.fecha} ${d.md} ${d.tipo}`).join('; ')}
REPARTO: ${propio} % trabajo propio y ${100 - propio} % preparar al rival.
LO QUE CUENTA EL ENTRENADOR: ${notas || 'nada más.'}
${e.partidos.filter((p) => p.estado === 'acabado').slice(-2).map((p) => `Partido ${p.fecha}: ${p.notas} Prioridades: ${p.prioridades.filter(Boolean).join('; ')}`).join('\n')}
Pon lo exigente lejos del partido y lo ligero el día antes. En fútbol base, primero lo propio. Contenidos válidos: ${PRINCIPIOS.flatMap((g) => g.xs.map((x) => x[0])).join(', ')}.
Responde SOLO con JSON: {"prioridades":[{"t":"","porque":"","de":"propio|rival"}],"dias":{"AAAA-MM-DD":{"objetivo":"","contenidos":["id"],"rpe":6,"porque":""}}}. Solo días de entreno.`;
export function leerSemana(bruto: string, lunes: string, fechas: string[], propio: number): SemanaPlan { const j = objeto(bruto), dias: Record<string, DiaPlan> = {}; for (const f of fechas) { const d = j.dias?.[f]; if (d) dias[f] = { objetivo: txt(d.objetivo, 120), contenidos: lista(d.contenidos, 5, 30).filter((x) => TODOS.has(x)), rpe: Math.round(num(d.rpe, 1, 10, 6)), porque: txt(d.porque, 300) }; } if (!Object.keys(dias).length) throw new ErrorIA('La semana llegó vacía. Pídela otra vez.'); return { lunes, propio, dias, prioridades: (Array.isArray(j.prioridades) ? j.prioridades : []).slice(0, 5).map((x: any) => ({ t: txt(x?.t, 120), porque: txt(x?.porque, 300), de: x?.de === 'rival' ? 'rival' as const : 'propio' as const })).filter((x: any) => x.t) }; }
export const sistemaSesion = (e: Estado, d: DiaPlan, mdia: string) => `Eliges las tareas de una sesión de ${e.equipo.duracion} minutos para el ${mdia || 'día'}. Objetivo: ${d.objetivo}. Contenidos: ${d.contenidos.join(', ')}. Esfuerzo previsto: ${d.rpe}.
${contexto(e)}
BANCO (id | título | momento | minutos): ${visibles(e).filter((t) => t.edadMin <= edadDe(e.equipo.categoria)).slice(0, 190).map((t) => `${t.id}|${t.titulo}|${t.momento}`).join('; ')}
Responde SOLO con JSON: {"objetivo":"","bloques":[{"id":"id del banco","minutos":15}],"claves":["consigna para dirigir"]}. Entre 3 y 5 bloques, empieza por una activación y no superes los minutos.`;

// --- Plan de partido
export const sistemaPlan = (e: Estado, p: { contexto: string; propio: number; rival: string; nuestro: string }) => `Preparas el plan de partido de un equipo de fútbol.
${contexto(e)}
LO QUE SE SABE: ${p.contexto || 'nada más.'}
ANÁLISIS DEL RIVAL: ${p.rival || 'no hay.'}
ANÁLISIS PROPIO: ${p.nuestro || 'no hay.'}
REPARTO: ${p.propio} % lo nuestro y ${100 - p.propio} % el rival.
No inventes datos del rival: si algo es una suposición, dilo. Frases cortas. La charla se adapta a la edad (${edadDe(e.equipo.categoria)} años): tres ideas como mucho, en positivo y sin miedo.
Responde SOLO con JSON: {"titulo":"","sistema":"","sistemaRival":"","objetivos":["2 o 3"],"conBalon":[""],"sinBalon":[""],"danar":["cómo hacerles daño"],"neutralizar":[""],"abp":["a favor y en contra"],"planB":["si perdemos…","si nos quedamos con uno menos…"],"claves":["puesto o dorsal: qué le pides"],"charla":["idea 1","idea 2","idea 3","frase de cierre"]}`;
export function leerPlan(bruto: string, base: Plan): Plan { const j = objeto(bruto), l = (k: string, n = 6) => lista(j[k], n, 260); const p: Plan = { ...base, titulo: txt(j.titulo, 90) || base.titulo, sistema: txt(j.sistema, 20) || base.sistema, sistemaR: txt(j.sistemaRival, 20) || base.sistemaR, objetivos: l('objetivos', 4), con: l('conBalon'), sin: l('sinBalon'), danar: l('danar'), neutralizar: l('neutralizar'), abp: l('abp'), planB: l('planB'), claves: l('claves', 8), charla: l('charla', 5), origen: 'ia' }; if (!p.con.length && !p.sin.length) throw new ErrorIA('El plan llegó vacío. Pídelo otra vez.'); return p; }

// --- Conversaciones y charlas
export const sistemaConversacion = (e: Estado, q: { con: 'jugador' | 'familia'; tema: string; datos: string; situacion: string }) => `Ayudas a un entrenador a preparar una conversación con ${q.con === 'jugador' ? `un${e.equipo.genero === 'jugadoras' ? 'a jugadora' : ' jugador'} de unos ${edadDe(e.equipo.categoria)} años` : 'la familia de un menor de su equipo'}. Tema: ${q.tema}.
DATOS QUE SÍ SE PUEDEN USAR: ${q.datos}
LO QUE CUENTA EL ENTRENADOR: ${q.situacion || 'nada más.'}
GUÍAS: ${buscar(e, `${q.tema} ${q.con}`, 3).map((x) => `[${x.t}] ${x.texto.slice(0, 500)}`).join('\n')}
Adapta las palabras a la edad. Respeto, preguntas y un acuerdo concreto. Nunca diagnostiques, ni compares con otros, ni prometas titularidad. Si algo apunta a un riesgo (daño, abuso, no comer, tristeza que dura), di con claridad que hay que hablar con la familia, el delegado de protección o un profesional, y que ante un peligro inmediato se llama al 112.
Responde SOLO con JSON: {"abrir":"primera frase","preguntas":["3"],"decir":["2 o 3"],"evitar":["2 o 3"],"acuerdo":"compromiso pequeño y comprobable","siguiente":"cuándo y cómo revisarlo"}`;
export interface Guion { abrir: string; preguntas: string[]; decir: string[]; evitar: string[]; acuerdo: string; siguiente: string }
export function leerGuion(bruto: string): Guion { const j = objeto(bruto); return { abrir: txt(j.abrir, 300), preguntas: lista(j.preguntas, 5), decir: lista(j.decir, 5), evitar: lista(j.evitar, 5), acuerdo: txt(j.acuerdo, 300), siguiente: txt(j.siguiente, 300) }; }
export const sistemaCharla = (e: Estado, cuando: string, idea: string) => `Escribes la charla de un entrenador a su equipo: ${cuando}.
${contexto(e)}
LO QUE QUIERE TRANSMITIR: ${idea || 'lo que mejor encaje.'}
Edad: ${edadDe(e.equipo.categoria)}. ${edadDe(e.equipo.categoria) <= 11 ? 'Son niños: un minuto, divertido, una sola idea y ninguna presión por ganar.' : 'Entre uno y dos minutos, tres ideas como mucho.'} Palabras de vestuario, naturales, nada de frases hechas ni citas de nadie. Incluye una pregunta al grupo.
Devuelve solo la charla, en frases cortas separadas por saltos de línea.`;
export const sistemaInformeV = (e: Estado, d: string) => `Eres analista de fútbol. Redactas el informe de un análisis de vídeo ya etiquetado por un entrenador.
${contexto(e)}
RECUENTO: ${d}
Usa solo esos datos. Con menos de cinco jugadas habla de indicio, no de costumbre. Para cada fase responde a tres preguntas: qué hace, dónde sufre y qué haríamos nosotros.
Responde SOLO con JSON: {"resumen":"dos frases","fases":[{"t":"nombre de la fase","hace":"","sufre":"","haria":""}],"ideas":["tres ideas para el partido"]}`;
export function leerInformeV(bruto: string): { resumen: string; fases: { t: string; hace: string; sufre: string; haria: string }[]; ideas: string[] } { const j = objeto(bruto), fases = (Array.isArray(j.fases) ? j.fases : []).slice(0, 7).map((x: any) => ({ t: txt(x?.t, 60), hace: txt(x?.hace), sufre: txt(x?.sufre), haria: txt(x?.haria) })).filter((x: any) => x.t); if (!fases.length) throw new ErrorIA('El informe llegó vacío. Pídelo otra vez.'); return { resumen: txt(j.resumen, 600), fases, ideas: lista(j.ideas, 4) }; }
export function leerSesion(bruto: string, e: Estado): { objetivo: string; bloques: { id: string; minutos: number }[]; claves: string[] } { const j = objeto(bruto), ids = new Set(visibles(e).map((t) => t.id)), bloques = (Array.isArray(j.bloques) ? j.bloques : []).filter((b: any) => ids.has(b?.id)).slice(0, 6).map((b: any) => ({ id: String(b.id), minutos: Math.round(num(b.minutos, 4, 45, 15)) })); if (!bloques.length) throw new ErrorIA('La IA no ha elegido tareas del banco. Pídelo otra vez.'); return { objetivo: txt(j.objetivo, 120), bloques, claves: lista(j.claves, 4, 200) }; }
