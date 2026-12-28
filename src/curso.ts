// Curso de entrenador. Nada fijo: cada federación publica sus horas y sus piezas.
import { nuevoId, type Curso, type Estado, type PiezaC } from './modelo';
import { suma } from './reglas';

const parte = (t: string, meta: number) => ({ id: nuevoId(), t, meta });
export const pieza = (t: string, meta = 1): PiezaC => ({ id: nuevoId(), t, meta, vence: '', hecha: false, nota: '', tareas: [], imagenes: [] });
export const PLANTILLAS: Record<string, { t: string; d: string; crea: () => Pick<Curso, 'partes' | 'piezas'> }> = {
  rfef: { t: 'España, 250 horas', d: 'Como en las convocatorias RFEF y catalana consultadas.', crea: () => ({ partes: [parte('Fuera del campo', 35), parte('En el campo, con prácticas', 130), parte('Trabajo autónomo', 85)], piezas: [pieza('Contexto del club y del equipo'), pieza('Objetivos de la temporada'), pieza('Mi liderazgo y mi forma de enseñar'), pieza('Tareas diseñadas por mí', 8), pieza('Análisis individual de un jugador, con imágenes', 9)] }) },
  uefa: { t: 'Mínimo UEFA, 60 horas', d: 'El mínimo que UEFA pide a cualquier federación.', crea: () => ({ partes: [parte('Contenido guiado', 50), parte('Experiencia práctica', 10)], piezas: [pieza('Registro de prácticas'), pieza('Evaluación final')] }) },
  vacia: { t: 'En blanco', d: 'Pones tú las horas y las piezas de tu convocatoria.', crea: () => ({ partes: [parte('Teoría', 0), parte('Prácticas', 0)], piezas: [] }) },
};
export const horasDe = (c: Curso, id: string) => Math.round(c.registro.filter((r) => r.parte === id).reduce((a, r) => a + r.horas, 0) * 100) / 100;
export const totales = (c: Curso) => ({ hechas: Math.round(c.partes.reduce((a, p) => a + horasDe(c, p.id), 0) * 100) / 100, meta: c.partes.reduce((a, p) => a + p.meta, 0) });
export const avance = (p: PiezaC) => (p.hecha ? 1 : p.meta > 1 ? Math.min(1, (p.tareas.length + p.imagenes.length) / p.meta) : 0);
/** Sesiones dirigidas que aún no cuentan como práctica. */
export const sinApuntar = (e: Estado) => e.sesiones.filter((s) => s.hecha && !e.curso.registro.some((r) => r.sesionId === s.id) && (!e.curso.inicio || s.fecha >= e.curso.inicio)).sort((a, b) => b.fecha.localeCompare(a.fecha));
export const horasSesion = (s: Estado['sesiones'][number]) => { const real = Object.values(s.real ?? {}).reduce((a, b) => a + b, 0) / 3600; return Math.round(Math.max(real, suma(s.bloques) / 60) * 100) / 100; };
/** Ritmo necesario para llegar a tiempo. */
export function ritmo(c: Curso, hoy: string): { semanas: number; porSemana: number } | null { if (!c.fin || c.fin <= hoy) return null; const semanas = Math.max(1, Math.round((Date.parse(c.fin) - Date.parse(hoy)) / 6048e5)), t = totales(c); return { semanas, porSemana: Math.round(Math.max(0, t.meta - t.hechas) / semanas * 10) / 10 }; }
export const csv = (filas: (string | number)[][]) => '\ufeff' + filas.map((f) => f.map((x) => { const s = String(x); /* Una celda que empieza por = + - @ la ejecutaría la hoja de cálculo. */ return `"${(typeof x === 'string' && /^[=+\-@]/.test(s) ? `'${s}` : s).replaceAll('"', '""')}"`; }).join(';')).join('\r\n');
