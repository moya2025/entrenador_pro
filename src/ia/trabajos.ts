// Encargos concretos a la IA. La respuesta se comprueba aquí antes de enseñarla.
import { MOMENTOS, nuevoId, type Equipo, type FichaP, type Momento, type Tarea, type TipoAccion, type TipoFicha } from '../modelo';
import { ErrorIA } from './motores';

export const sistemaTarea = (e: Equipo, disponibles: number, edad: number) => `Eres ayudante de un entrenador de fútbol. Diseñas una tarea de entrenamiento segura y adecuada para jugadores de unos ${edad} años.
Contexto: categoría ${e.categoria}, ${disponibles} jugadores disponibles, sesión de ${e.duracion} minutos.
Responde SOLO con un objeto JSON, sin texto alrededor, con estas claves:
titulo, momento (uno de: ${Object.keys(MOMENTOS).join(', ')}), edadMin (número), objetivo, largo (metros), ancho (metros), series, minutos, pausa, rpe (1-10), material, reglas, conBalon, sinBalon, masFacil, masDificil,
fichas: lista de {e: propio|rival|portero|comodin|cono|porteria|balon, n: dorsal en texto, x: 0-100, y: 0-100} (x a lo largo, y a lo ancho),
acciones: lista de {tipo: pase|conduccion|desmarque|tiro, x1, y1, x2, y2} en la misma escala.
Frases cortas, en español de España. No uses nombres de personas. No uses más jugadores de los disponibles.`;

export const sistemaMensaje = (e: Equipo) => `Escribes mensajes breves para un entrenador de fútbol de categoría ${e.categoria}. Español de España, trato cercano y respetuoso, sin exagerar.
No des consejos médicos ni diagnósticos. No inventes datos: deja un hueco entre corchetes si falta algo. Devuelve solo el mensaje.`;

const num = (v: unknown, min: number, max: number, def: number) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n * 10) / 10)) : def; };
const txt = (v: unknown, max = 400) => (typeof v === 'string' ? v : '').trim().slice(0, max);
const FI: TipoFicha[] = ['propio', 'rival', 'portero', 'comodin', 'balon', 'cono', 'porteria'];
const AC: TipoAccion[] = ['pase', 'conduccion', 'desmarque', 'tiro'];

export function leerTarea(respuesta: string): Tarea {
  const i = respuesta.indexOf('{'), f = respuesta.lastIndexOf('}');
  let j: Record<string, unknown>;
  try { j = JSON.parse(respuesta.slice(i, f + 1)); } catch { throw new ErrorIA('La IA no ha devuelto una tarea que se pueda leer. Prueba otra vez o con otro modelo.'); }
  const titulo = txt(j.titulo, 80), reglas = txt(j.reglas, 600);
  if (!titulo || !reglas) throw new ErrorIA('La tarea venía incompleta: faltaba el título o las reglas.');
  const fichas: FichaP[] = (Array.isArray(j.fichas) ? j.fichas : []).filter((x) => x && FI.includes(x.e)).slice(0, 40).map((x) => ({ id: nuevoId(), e: x.e, n: String(x.n ?? '').slice(0, 2), x: num(x.x, 1, 99, 50), y: num(x.y, 3, 97, 50) }));
  return {
    id: nuevoId(), titulo, reglas, momento: Object.hasOwn(MOMENTOS, String(j.momento)) ? (j.momento as Momento) : 'org_of', edadMin: num(j.edadMin, 5, 18, 8), objetivo: txt(j.objetivo),
    largo: num(j.largo, 5, 110, 30), ancho: num(j.ancho, 5, 75, 20), series: Math.round(num(j.series, 1, 10, 3)), minutos: num(j.minutos, 1, 20, 4), pausa: num(j.pausa, 0, 5, 1), rpe: Math.round(num(j.rpe, 1, 10, 6)),
    material: txt(j.material), conBalon: txt(j.conBalon), sinBalon: txt(j.sinBalon), masFacil: txt(j.masFacil), masDificil: txt(j.masDificil), fichas,
    acciones: (Array.isArray(j.acciones) ? j.acciones : []).filter((x) => x && AC.includes(x.tipo)).slice(0, 20).map((x) => ({ id: nuevoId(), tipo: x.tipo, x1: num(x.x1, 1, 99, 50), y1: num(x.y1, 3, 97, 50), x2: num(x.x2, 1, 99, 50), y2: num(x.y2, 3, 97, 50) })),
    origen: 'ia',
  };
}
