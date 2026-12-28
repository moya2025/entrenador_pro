// El asistente. Sin IA entiende órdenes sencillas y busca en la biblioteca; con IA, conversa y propone.
import { proponerDeDatos, propuesta, resumen, sanear, todas } from '../evolucion';
import { MOMENTOS, type Cambio, type Estado, type Momento, type Propuesta } from '../modelo';
import { DIAS } from '../reglas';
import { buscar, type Trozo } from '../saber';
import { jugadaDe, SISTEMAS, type Receta } from '../tactica';
import { MOMENTOS_FRASE } from '../contenido/frases';
import { leerTarea } from './trabajos';
import { cambiar, ver } from '../almacen';
import { filtrar } from './filtro';
import { confDe, esLocal, MOTORES, preguntar } from './motores';

export interface Respuesta { t: string; fuentes?: { t: string; u?: string }[]; propuestas: Propuesta[]; deDatos?: boolean }
const llano = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const dias = (s: string) => DIAS.map((d, i) => (new RegExp(`\\b${llano(d).replace(/s$/, '')}s?\\b`).test(s) ? i : -1)).filter((i) => i >= 0);
const citar = (xs: Trozo[]) => [...new Map(xs.flatMap((x) => (x.f.length ? x.f : [{ t: x.t }])).map((f) => [f.u ?? f.t, f])).values()].slice(0, 4);

/** Respuesta sin motor de IA. */
export function responderSinIA(e: Estado, q: string): Respuesta {
  const s = llano(q), prop = (titulo: string, cambio: Cambio, t = 'He preparado el cambio. Mira el antes y el después, y decide.'): Respuesta => ({ t, propuestas: [propuesta({ titulo, porque: 'Me lo has pedido tú.', cambio, origen: 'tu' })] });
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

export function sistemaAgente(e: Estado, q: string, filtra: (t: string) => string): { texto: string; xs: Trozo[] } {
  const xs = buscar(e, q, 4);
  return { xs, texto: `Eres el asistente de un entrenador de fútbol. Respondes en español, con frases cortas y concretas, como un segundo entrenador con experiencia.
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
{"tipo":"mejora","t":"algo que exige programar"}
Días: 0=Lunes … 6=Domingo. Momentos: ${Object.keys(MOMENTOS).join(', ')}. Sistemas: ${Object.keys(SISTEMAS).join(', ')}.
En las jugadas, x va de 0 (portería propia) a 100 (rival); y, de 0 (izquierda) a 100 (derecha). P es propio, R rival y B el balón. Cada paso indica solo lo que se mueve. El balón va pegado a quien lo tiene.

DATOS DEL EQUIPO
${filtra(resumen(e))}

FUENTES (cítalas por su título)
${xs.map((x) => `[${x.t}] ${filtra(x.texto).slice(0, 900)}`).join('\n') || 'Ninguna sobre esto.'}` };
}

const punto = (v: unknown): [number, number] | null => (Array.isArray(v) && v.length >= 2 && v.slice(0, 2).every((n) => Number.isFinite(Number(n))) ? [Math.min(100, Math.max(0, Number(v[0]))), Math.min(100, Math.max(0, Number(v[1])))] : null);
function leerCambio(e: Estado, c: any): Cambio | null {
  if (!c || typeof c !== 'object') return null;
  if (c.tipo === 'tarea') { try { return { tipo: 'tarea', tarea: leerTarea(JSON.stringify(c.tarea ?? {})) }; } catch { return null; } }
  if (c.tipo === 'jugada') {
    const j = c.jugada ?? {}, pasos = (Array.isArray(j.pasos) ? j.pasos : []).slice(0, 10).map((p: any) => ({ t: String(p?.t ?? '').slice(0, 200), m: Object.fromEntries(Object.entries(p?.m ?? {}).map(([k, v]) => [k, punto(v)]).filter(([, v]) => v)) }));
    if (!String(j.titulo ?? '').trim() || pasos.length < 2) return null;
    const r: Receta = { titulo: String(j.titulo).slice(0, 80), momento: (Object.hasOwn(MOMENTOS, String(j.momento)) ? j.momento : 'org_of') as Momento, sistema: String(j.sistema), rival: String(j.rival), nota: String(j.nota ?? '').slice(0, 300), pasos };
    return { tipo: 'jugada', jugada: jugadaDe(r, 'ia') };
  }
  // Una propuesta sobre una tarea que no existe no sirve.
  if ((c.tipo === 'tareaCambio' || c.tipo === 'ocultar') && !todas(e).some((t) => t.id === c.id)) return null;
  if (c.tipo === 'ajustes' && c.datos) delete c.datos.mirar;
  return ['equipo', 'ajustes', 'tareaCambio', 'ocultar', 'frase', 'saber', 'mejora'].includes(c.tipo) ? sanear(c as Cambio) : null;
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
  const e = ver(), m = MOTORES.find((x) => x.id === e.ia.activo), c = m && confDe(m, e.ia.motores[m.id]); if (!e.gobierno.solo || !m || !c?.modelo) return;
  const nube = !esLocal(c.url); if (nube && e.ia.soloLocal) return;
  try {
    const q = 'Mira mis últimas sesiones y propón como máximo dos cambios que ayuden al equipo.', s = sistemaAgente(e, q, (t) => (nube ? filtrar(t, e.jugadores).texto : t)), r = leerRespuesta(e, await preguntar(m, c, e.ia.soloLocal, s.texto, q), s.xs);
    // Las mismas ideas no se acumulan sesión tras sesión.
    if (r.propuestas.length) cambiar((x) => ({ ...x, propuestas: [...r.propuestas.filter((p) => !x.propuestas.some((y) => JSON.stringify(y.cambio) === JSON.stringify(p.cambio))), ...x.propuestas].slice(0, 120) }));
  } catch { /* sin conexión: ya mirará la próxima vez */ }
}
