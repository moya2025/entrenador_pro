// El asistente. Sin IA entiende órdenes sencillas y busca en la biblioteca; con IA, conversa y propone.
import { cuentaLiga } from '../liga';
import { proponerDeDatos, propuesta, resumen, sanear, todas } from '../evolucion';
import { MOMENTOS, type Cambio, type Estado, type Momento, type Propuesta, type Sesion, type Tarea } from '../modelo';
import { enlace, ESTIRAR, guiaDe, VIDEO_ESTIRAR, videosDe } from '../contenido/aprende';
import { DIAS, enTexto, iso } from '../reglas';
import { cuentaAgenda } from '../agenda';
import { contexto, cuentaGestiones, cuentaOnce, cuentaPartido, cuentaRival, cuentaSanciones, cuentaSemana, cuentaSesion, gente, siguiente, cuentaCaidos } from '../companero';
import { enPalabras, falta, IDEAS, materialSesion } from '../material';
import { proximo } from '../partidos';
import { buscar, type Trozo } from '../saber';
import { jugadaDe, SISTEMAS, type Receta } from '../tactica';
import { MOMENTOS_FRASE } from '../contenido/frases';
import { comprobarTarea } from './trabajos';
import { cambiar, ver } from '../almacen';
import { activa, consultar } from './conexion';

export interface Respuesta { t: string; fuentes?: { t: string; u?: string }[]; propuestas: Propuesta[]; deDatos?: boolean; ir?: { t: string; h: string }[] }
const llano = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const dias = (s: string) => DIAS.map((d, i) => (new RegExp(`\\b${llano(d).replace(/s$/, '')}s?\\b`).test(s) ? i : -1)).filter((i) => i >= 0);
const citar = (xs: Trozo[]) => [...new Map(xs.flatMap((x) => (x.f.length ? x.f : [{ t: x.t }])).map((f) => [f.u ?? f.t, f])).values()].slice(0, 4);

const dentroDe = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
/** De qué día habla: hoy, mañana o el próximo martes. */
export function queDia(s: string): string { if (/\bmanana\b/.test(s) && !/por la manana/.test(s)) return dentroDe(1); if (/\bhoy\b/.test(s)) return dentroDe(0); const d = dias(s)[0]; if (d === undefined) return ''; return dentroDe((d - (new Date().getDay() + 6) % 7 + 7) % 7); }
/** «¿Cómo se hace la basculación?» Busca el ejercicio, primero en la sesión, y lo enseña con vídeo. */
export function ensena(e: Estado, s: string, ses?: Sesion): Respuesta | null {
  const raiz = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z]{5,}|\by\b/g)?.map((w) => w.slice(0, 6)) ?? [], NO = new Set(['video', 'videos', 'youtub', 'hacer', 'sesion', 'ensena', 'explic', 'quiero', 'ejerci', 'activi', 'puedes', 'jueves', 'martes', 'contra']), qs = raiz(s).filter((w) => !NO.has(w) && w !== 'y'), ts = todas(e);
  const nota = (t: Tarea) => { const a = raiz(t.titulo), c = raiz((t.contenidos ?? []).join(' ')); return qs.reduce((n, w) => n + (a.includes(w) ? 3 : c.includes(w) ? 1 : 0), 0); }, mejor = (xs: Tarea[]) => xs.map((t) => { const n = nota(t); return [n && guiaDe(t) ? n + 0.5 : n, t] as const; }).sort((a, b) => b[0] - a[0])[0], dia = ses ? [{ t: 'Abrir la sesión', h: '#sesion-' + ses.fecha }] : [];
  if (/estira/.test(s)) return { t: `Seis estiramientos, veinte o treinta segundos cada uno:\n${ESTIRAR.map(([a, b]) => `- ${a}. ${b}`).join('\n')}`, propuestas: [], ir: [...VIDEO_ESTIRAR.map((v) => ({ t: `Vídeo: ${v.t}`, h: enlace(v.id) })), ...dia] };
  const mias = (ses?.bloques ?? []).map((b) => ts.find((t) => t.id === b.tareaId)).filter(Boolean) as Tarea[], a = qs.length ? mejor(mias) : undefined, b = qs.length && !(a && a[0] >= 3) ? mejor(ts) : undefined, t = a && a[0] >= 3 ? a[1] : b && b[0] > 0 ? b[1] : undefined;
  const pide = /video|youtube|verlo|movimiento/.test(s);
  if (t && (pide || nota(t) >= 3)) { const g = guiaDe(t); return { t: `${t.titulo}\n\n${g ? `Así se hace:\n${g.hazlo.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\nDiles: «${g.di}»` : `${t.reglas}\n\n${t.sinBalon}`}`, propuestas: [], ir: [...videosDe(t).slice(0, 3).map((v) => ({ t: `Vídeo: ${v.t}`, h: enlace(v.id) })), ...(mias.includes(t) ? dia : [])] }; }
  if (!mias.length || !(pide || /ejercici|activid|tarea/.test(s))) return null; return { t: `Los ejercicios del ${enTexto(ses!.fecha)}, en vídeo. En la sesión, además, se mueven solos paso a paso.`, propuestas: [], ir: [...mias.flatMap((x) => videosDe(x).slice(0, 1).map((v) => ({ t: x.titulo, h: enlace(v.id) }))), ...dia] };
}
/** Preguntas sobre tu día a día. Salen de tus datos: ni IA ni conexión. */
function deMiDia(e: Estado, q: string, s: string, pantalla: string): Respuesta | null {
  const di = (t: string, ir: Respuesta['ir'] = []): Respuesta => ({ t, ir, propuestas: [] }), pregunta = /\?|^(que|cual|cuando|con quien|contra|quien|cuant|dime|cuentame|como|a que|ensename|leeme|repasa)/.test(s.trim());
  const rec = q.match(/^\s*(?:recu[eé]rdame|ap[uú]ntame (?:como )?(?:gesti[oó]n|pendiente|tarea)?|tengo que)\s*:?\s*(?:que\s+)?([\s\S]{4,})/i);
  if (rec) { const v = queDia(s), t = rec[1].replace(/\s*(?:el|para el|este|antes del)?\s*(?:pr[oó]ximo\s+)?(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|mañana|hoy)\s*[.!]?\s*$/i, '').trim(); return { t: 'Lo apunto en Gestiones si me das el visto bueno.', propuestas: [propuesta({ titulo: 'Apuntar una gestión', porque: 'Me lo has pedido tú.', cambio: { tipo: 'gestion', t: (t || rec[1]).replace(/^./, (c) => c.toUpperCase()), vence: v }, origen: 'tu' })] }; }
  if (!pregunta) return null;
  const f = queDia(s), ses = pantalla.startsWith('sesion-') && /\b(esta|esto|aqui)\b/.test(s) ? e.sesiones.find((x) => x.fecha === pantalla.slice(7)) : f ? e.sesiones.find((x) => x.fecha === f) : siguiente(e);
  if (/\bvideos?\b|youtube|como (se )?(hacen?|hago|monto|montan?|dirijo|explico)\b|\bverlo\b|en movimiento/.test(s) && !/mis videos|grab|clip|etiquet/.test(s)) { const x = ensena(e, s, ses); if (x) return x; }
  if (/materia|llev|cono|peto|chino|pica|marcador|vallas/.test(s)) {
    const i = IDEAS.find((x) => new RegExp(`\\b${x.id === 'mini' ? 'mini' : x.id}s?`).test(s) || (x.id === 'chino' && /marcadores|chinos/.test(s))); if (i && /idea|uso|usar|hago|hacer|sirve|aprovech/.test(s)) return di(`${i.t}. ${i.para}\n\n${i.ideas.map((x) => `- ${x}`).join('\n')}\n\nOjo: ${i.ojo}`, [{ t: 'Ver más ideas', h: '#material' }]);
    if (ses) { const m = materialSesion(ses, todas(e), gente(e)), fa = falta(e, m); return di(`Para el ${enTexto(ses.fecha)}: ${enPalabras(m)}.${fa.length ? ` Te falta: ${fa.join('; ')}.` : ''}`, [{ t: 'Abrir la sesión', h: '#sesion-' + ses.fecha }, { t: 'Ideas con material', h: '#material' }]); }
  }
  if (/(entren|sesion|toca|trabaj)/.test(s) && !/como (se )?entren|cambiarias/.test(s) && (ses || f)) return ses ? di(cuentaSesion(e, ses), [{ t: 'Abrir la sesión', h: '#sesion-' + ses.fecha }]) : di(`No hay sesión para el ${enTexto(f)}.`, [{ t: 'Prepararla', h: '#sesion-' + f }]);
  if (/(digo|decir|charla|hablo).*(hoy|martes|jueves|empezar|principio|sesion|entren)/.test(s) && ses?.guion) return di(`«${ses.guion.charla}»\n\nY al acabar: ${ses.guion.cierre}`, [{ t: 'Abrir la sesión', h: '#sesion-' + ses.fecha }]);
  if (/alinea|\bonce\b|que sistema|quien juega|formacion/.test(s)) return di(cuentaOnce(e), [{ t: 'Conocer y alinear', h: '#conocer' }]);
  if (e.citas?.length && (/mi agenda|mis planes|abono|me coincide|puedo ir al/.test(s) || e.citas.some((c) => { const w = llano(c.t).split(/[^a-z]+/)[0]; return w.length > 5 && s.includes(w); }))) return di(cuentaAgenda(e, iso(new Date())), [{ t: 'Abrir mi agenda', h: '#agenda' }]);
  if (/partid|\bjornada\b|contra /.test(s) && /cancel|anul|aplaz|posterg|suspend|retir|no se juega|no jugamos|que paso con/.test(s)) return di(cuentaCaidos(e, undefined, s), [{ t: 'Ver los partidos', h: '#partidos' }]);
  if (/sancion|suspendid/.test(s)) return di(cuentaSanciones(e), [{ t: 'Ver sanciones', h: '#liga' }]);
  if (e.liga && /clasificacion|\bliga\b|\btabla\b|que puesto|puntos (tenemos|llevamos)|como vamos/.test(s) && !/semana/.test(s)) return di(cuentaLiga(e.liga), [{ t: 'Abrir la liga', h: '#liga' }]);
  if (e.liga && /(como (es|juega|son|viene)|que sabes|hablame|datos|info).*(rival|contrario|proximo)/.test(s)) return di(cuentaRival(e), [{ t: 'Ver la liga', h: '#liga' }]);
  if (/(proximo|siguiente|cuando|contra quien|domingo|donde).*(partid|jug)|contra quien|proximo rival|quien (viene|falta|ha contestado)/.test(s)) { const p = proximo(e, iso(new Date())); return di(cuentaPartido(e), p ? [{ t: 'Abrir el partido', h: '#partido-' + p.id }] : [{ t: 'Partidos', h: '#partidos' }]); }
  if (/gestion|papeleo|pendiente|me falta|me queda/.test(s)) return di(cuentaGestiones(e), [{ t: 'Abrir gestiones', h: '#gestiones' }]);
  if (/como (vamos|va|ha ido)|resumen|repaso|revision|semana/.test(s) && !/preparo|planific/.test(s)) return di(cuentaSemana(e), [{ t: 'Revisión semanal', h: '#revision' }]);
  return null;
}
/** Respuesta sin motor de IA. */
export function responderSinIA(e: Estado, q: string, pantalla = ''): Respuesta {
  const s = llano(q), prop = (titulo: string, cambio: Cambio, t = 'He preparado el cambio. Mira el antes y el después, y decide.'): Respuesta => ({ t, propuestas: [propuesta({ titulo, porque: 'Me lo has pedido tú.', cambio, origen: 'tu' })] });
  const mio = deMiDia(e, q, s, pantalla); if (mio) return mio;
  const apunte = q.match(/^\s*(?:apunta|recuerda|aprende|anota)(?: que)?\s*:?\s+([\s\S]{8,})/i);
  if (apunte) return prop('Aprender un apunte tuyo', { tipo: 'saber', t: apunte[1].split(/[.\n:]/)[0].slice(0, 70), texto: apunte[1], fuente: 'Escrito por ti' });
  const frase = q.match(/^\s*(?:añade|guarda|nueva)?\s*(?:la |una )?frase\s*:\s*([\s\S]{5,})/i);
  if (frase) return prop('Añadir una frase', { tipo: 'frase', m: 'inicio', t: frase[1] });
  if (/que (cambiarias|mejorarias|propones)|propon(me)? (algo|cambios|ideas)|^(propon|ideas|sugiere)|que has aprendido/.test(s)) {
    const n = proponerDeDatos(e).propuestas.filter((p) => !e.propuestas.some((x) => x.id === p.id)), ya = e.propuestas.filter((p) => p.estado === 'pendiente').length;
    return { t: n.length ? `He mirado tus sesiones y tengo ${n.length === 1 ? 'una idea' : `${n.length} ideas`}. Cada una lleva sus pruebas.` : ya ? `No veo nada nuevo. Tienes ${ya === 1 ? 'una propuesta pendiente' : `${ya} propuestas pendientes`} de decidir.` : 'Todavía no tengo pruebas suficientes para proponer nada. Cierra unas cuantas sesiones valorando cada bloque y vuelvo a mirar.', propuestas: n, deDatos: true };
  }
  const orden = /\b(pon|cambia|quiero|haz|deja|sube|baja|pasa|entreno|entrenamos|entrenar|jugamos|ajusta|usa)\b/.test(s);
  if (/letra|texto|se lee|no veo/.test(s) && /(grande|mas|no veo|peque|normal)/.test(s)) { const n = /peque|normal|menos/.test(s) ? 'normal' : 'grande'; return prop(`Letra ${n}`, { tipo: 'ajustes', datos: { texto: n } }); }
  const n = s.match(/(\d{1,3})\s*(?:min|')/), hora = s.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/), ds = dias(s);
  if (orden && n) {
    const v = +n[1]; if (/calent|activacion/.test(s)) return prop(`Activación de ${v} minutos`, { tipo: 'ajustes', datos: { activacion: Math.round(v / e.equipo.duracion * 100) } });
    if (/partid/.test(s)) return prop(`Partido final de ${v} minutos`, { tipo: 'ajustes', datos: { partido: Math.round(v / e.equipo.duracion * 100) } });
    if (/agua|organiz|margen/.test(s)) return prop(`${v} minutos para agua y organización`, { tipo: 'ajustes', datos: { margen: v } });
    if (/sesion|entren|dura/.test(s) && v >= 30) return prop(`Sesiones de ${v} minutos`, { tipo: 'equipo', datos: { duracion: v } });
  }
  if (orden && (ds.length || hora) && /entren|partid|jug|sesion|hora/.test(s)) {
    const p = /partid|jugamos|jugar/.test(s) && ds.length === 1;
    const datos = p ? { diaPartido: ds[0] } : { ...(ds.length ? { dias: ds } : {}), ...(hora ? { hora: `${hora[1].padStart(2, '0')}:${hora[2]}` } : {}) };
    return prop(p ? `Partido los ${DIAS[ds[0]].toLowerCase()}` : 'Cambiar cuándo entrenas', { tipo: 'equipo', datos });
  }
  if (/(quiero|gustaria|falta|necesito|podrias?).*(aplicacion|app|boton|pantalla|funcion|opcion|que haga)/.test(s)) return prop('Pedir una mejora', { tipo: 'mejora', t: q.trim() }, 'Eso necesita programarse: yo no puedo cambiar mi propio código. Si lo apruebas, lo guardo en la lista de mejoras.');
  const xs = buscar(e, q, 2);
  if (xs.length) return { t: xs.map((x) => `${x.t}. ${x.texto}`).join('\n\n'), fuentes: citar(xs), propuestas: [] };
  return { t: 'No he encontrado nada sobre eso en mis fuentes, y sin un motor de IA no improviso. Puedes enseñármelo: escribe «Apunta:» y el texto. O conecta un motor en «Elegir IA».', propuestas: [] };
}

export function sistemaAgente(e: Estado, q: string, filtra: (t: string) => string, pantalla = 'inicio', voz = false): { texto: string; xs: Trozo[] } {
  const xs = buscar(e, q, 4);
  return { xs, texto: `Eres el segundo entrenador de quien te habla: su compañero en el cuerpo técnico. Sabes de táctica, metodología, preparación física, psicología del grupo, gestión y reglamento. Respondes en español, con frases cortas y concretas.
Cómo trabajas:
- Partes de lo que tiene delante, de su próxima sesión y de su plantilla. Si dice «esto» o «esta tarea», se refiere a la pantalla abierta.
- Das una recomendación clara y su motivo. Si hay riesgo en lo que pide, lo dices y ofreces una alternativa.
- Para explicar un ejercicio: espacio, gente, material, regla, qué decir y cómo hacerlo más fácil o difícil.
- Si te falta un dato que cambia la respuesta, haces una sola pregunta.${voz ? '\n- Te va a escuchar por el altavoz: máximo 90 palabras, sin listas ni símbolos.' : ''}
Reglas:
- Solo propones. Quien decide es el entrenador. Nunca digas que has cambiado algo.
- Cada propuesta lleva un porqué concreto, apoyado en los datos o las fuentes de abajo. Si no tienes base, dilo.
- No diagnostiques a jugadores ni hables de salud. Ante dolor, golpe en la cabeza o señales de riesgo, remite a un profesional.
- No inventes estudios, cifras ni citas.
Responde SOLO con JSON: {"respuesta": "texto", "propuestas": [{"titulo": "", "porque": "", "cambio": {…}}]}. Máximo 3 propuestas; ninguna si no hace falta.
Cambios posibles:
{"tipo":"equipo","datos":{"duracion":75,"dias":[1,3],"hora":"19:00","diaPartido":6,"focos":{"1":["org_def","tr_def"]}}}
{"tipo":"ajustes","datos":{"activacion":18,"partido":27,"margen":5,"avisoCharla":45,"texto":"grande"}}
{"tipo":"tareaCambio","id":"id existente","datos":{"largo":30,"ancho":20,"series":3,"minutos":4,"pausa":1,"reglas":""}}
{"tipo":"ocultar","id":"id existente"}
{"tipo":"tarea","tarea":{"titulo":"","momento":"org_of","edadMin":8,"objetivo":"","largo":30,"ancho":20,"series":3,"minutos":4,"pausa":1,"rpe":6,"material":"","reglas":"","conBalon":"","sinBalon":"","masFacil":"","masDificil":"","fichas":[{"e":"propio|rival|portero|comodin|balon|cono|porteria","n":"4","x":20,"y":50}],"acciones":[{"tipo":"pase|conduccion|desmarque|tiro","x1":0,"y1":0,"x2":0,"y2":0}]}}
{"tipo":"jugada","jugada":{"titulo":"","momento":"org_of","sistema":"1-4-3-3","rival":"1-4-4-2","nota":"","pasos":[{"t":"qué pasa","m":{"P6":[30,50],"R9":[34,42],"B":[31,50]}}]}}
{"tipo":"frase","m":"${Object.keys(MOMENTOS_FRASE).join('|')}","t":""}
{"tipo":"saber","t":"título","texto":"","fuente":""}
{"tipo":"sesion","fecha":"2027-01-12","objetivo":"","bloques":[{"id":"id existente","minutos":15}]}  (sustituye la sesión de ese día)
{"tipo":"gestion","t":"recado o papeleo","vence":"2027-01-12"}
{"tipo":"mejora","t":"algo que exige programar"}
Días: 0=Lunes … 6=Domingo. Momentos: ${Object.keys(MOMENTOS).join(', ')}. Sistemas: ${Object.keys(SISTEMAS).join(', ')}.
En las jugadas, x va de 0 (portería propia) a 100 (rival); y, de 0 (izquierda) a 100 (derecha). P es propio, R rival y B el balón. Cada paso indica solo lo que se mueve. El balón va pegado a quien lo tiene.

SU DÍA A DÍA
${filtra(contexto(e, q, pantalla))}

DATOS DEL EQUIPO
${filtra(resumen(e))}

FUENTES (cítalas por su título)
${xs.map((x) => `[${x.t}] ${filtra(x.texto).slice(0, 900)}`).join('\n') || 'Ninguna sobre esto.'}` };
}

const punto = (v: unknown): [number, number] | null => (Array.isArray(v) && v.length >= 2 && v.slice(0, 2).every((n) => Number.isFinite(Number(n))) ? [Math.min(100, Math.max(0, Number(v[0]))), Math.min(100, Math.max(0, Number(v[1])))] : null);
function leerCambio(e: Estado, c: any): Cambio | null {
  if (!c || typeof c !== 'object') return null;
  if (c.tipo === 'tarea') { try { return { tipo: 'tarea', tarea: comprobarTarea(c.tarea ?? {}) }; } catch { return null; } }
  if (c.tipo === 'jugada') {
    const j = c.jugada ?? {}, pasos = (Array.isArray(j.pasos) ? j.pasos : []).slice(0, 10).map((p: any) => ({ t: String(p?.t ?? '').slice(0, 200), m: Object.fromEntries(Object.entries(p?.m ?? {}).map(([k, v]) => [k, punto(v)]).filter(([, v]) => v)) }));
    if (!String(j.titulo ?? '').trim() || pasos.length < 2) return null;
    const r: Receta = { titulo: String(j.titulo).slice(0, 80), momento: (Object.hasOwn(MOMENTOS, String(j.momento)) ? j.momento : 'org_of') as Momento, sistema: String(j.sistema), rival: String(j.rival), nota: String(j.nota ?? '').slice(0, 300), pasos };
    return { tipo: 'jugada', jugada: jugadaDe(r, 'ia') };
  }
  // Una propuesta sobre una tarea que no existe no sirve.
  if ((c.tipo === 'tareaCambio' || c.tipo === 'ocultar') && !todas(e).some((t) => t.id === c.id)) return null;
  if (c.tipo === 'sesion') { const n = sanear(c as Cambio); return n?.tipo === 'sesion' && n.bloques.some((b) => todas(e).some((t) => t.id === b.id)) && !e.sesiones.some((s) => s.fecha === n.fecha && s.hecha) ? n : null; }
  if (c.tipo === 'ajustes' && c.datos) delete c.datos.mirar;
  return ['equipo', 'ajustes', 'tareaCambio', 'ocultar', 'frase', 'saber', 'gestion', 'mejora'].includes(c.tipo) ? sanear(c as Cambio) : null;
}
/** Lee la respuesta de la IA. Lo que no encaja en la lista cerrada de cambios se descarta. */
export function leerRespuesta(e: Estado, bruto: string, xs: Trozo[]): Respuesta {
  const i = bruto.indexOf('{'), f = bruto.lastIndexOf('}'); let j: any = null;
  if (i >= 0 && f > i) try { j = JSON.parse(bruto.slice(i, f + 1)); } catch { /* texto suelto */ }
  if (!j || typeof j.respuesta !== 'string') return { t: bruto.trim().slice(0, 3000) || 'El motor no ha respondido nada.', propuestas: [], fuentes: [] };
  const ps = (Array.isArray(j.propuestas) ? j.propuestas : []).slice(0, 3).flatMap((p: any) => { const c = leerCambio(e, p?.cambio), porque = String(p?.porque ?? '').trim().slice(0, 500); return c && porque ? [propuesta({ titulo: String(p.titulo ?? 'Cambio propuesto').slice(0, 110), porque, cambio: c, origen: 'ia' })] : []; });
  const usadas = xs.filter((x) => j.respuesta.toLowerCase().includes(x.t.toLowerCase())); return { t: j.respuesta.slice(0, 4000), propuestas: ps, fuentes: citar(usadas) };
}

/** Si lo has activado, la IA mira las cifras al cerrar cada sesión y deja propuestas. Nunca aplica nada. */
export async function pensarSola(): Promise<void> {
  const e = ver(); if (!e.gobierno.solo || !activa(e).listo) return;
  try {
    const q = 'Mira mis últimas sesiones y propón como máximo dos cambios que ayuden al equipo.', s = sistemaAgente(e, q, (t) => t), r = leerRespuesta(e, await consultar(s.texto, q), s.xs);
    // Las mismas ideas no se acumulan sesión tras sesión.
    if (r.propuestas.length) cambiar((x) => ({ ...x, propuestas: [...r.propuestas.filter((p) => !x.propuestas.some((y) => JSON.stringify(y.cambio) === JSON.stringify(p.cambio))), ...x.propuestas].slice(0, 120) }));
  } catch { /* sin conexión: ya mirará la próxima vez */ }
}
