// Cálculos de fútbol. Sin IA y con pruebas automáticas.
import type { Bloque, Equipo, Momento, Tarea } from './modelo';
import { nuevoId } from './modelo';

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

const JUEGAN = ['propio', 'rival', 'portero', 'comodin'];
export const jugadoresDe = (t: Tarea) => t.fichas.filter((f) => JUEGAN.includes(f.e)).length;
export const minutosDe = (t: Pick<Tarea, 'series' | 'minutos' | 'pausa'>) => t.series * t.minutos + Math.max(0, t.series - 1) * t.pausa;
export const m2PorJugador = (t: Tarea) => { const n = jugadoresDe(t); return n ? Math.round((t.largo * t.ancho) / n) : 0; };

export interface Aviso { ok: boolean; t: string; d: string }
export function revisar(t: Tarea, edad: number, disponibles: number): Aviso[] {
  const n = jugadoresDe(t), m2 = m2PorJugador(t), min = minutosDe(t), a: Aviso[] = [];
  if (!n) a.push({ ok: false, t: 'Sin jugadores en la pizarra.', d: 'Añade fichas para calcular el espacio.' });
  else {
    const d = m2 < 25 ? 'muy justo: bueno para rondos, difícil para progresar.'
      : m2 < 100 ? 'espacio corto: muchas frenadas y duelos.'
      : m2 <= 220 ? 'espacio amplio: carrera y fatiga parecidas al partido.' : 'demasiado grande para la mayoría de grupos.';
    a.push({ ok: m2 >= 12 && m2 <= 220, t: `${m2} m² por jugador:`, d });
    if (disponibles) a.push(n <= disponibles
      ? { ok: true, t: `${n} jugadores a la vez:`, d: n === disponibles ? 'participan todos.' : `quedan ${disponibles - n}. Duplica el espacio o rota.` }
      : { ok: false, t: `Faltan ${n - disponibles} jugadores:`, d: `la tarea pide ${n} y tienes ${disponibles}.` });
  }
  const tope = edad <= 9 ? 15 : edad <= 13 ? 20 : 25;
  a.push({ ok: min <= tope, t: `${min} minutos con pausas:`, d: min <= tope ? 'duración razonable.' : `largo para esta edad. Prueba con ${tope} o menos.` });
  if (edad < t.edadMin) a.push({ ok: false, t: `Pensada desde ${t.edadMin} años:`, d: 'usa la versión más fácil.' });
  return a;
}

/** Reparte n jugadores de campo en dos equipos iguales. */
export function reparto(n: number): string {
  if (n < 2) return 'Con uno, trabajo individual contigo.';
  const m = Math.floor(n / 2);
  return n % 2 ? `Con ${n}: ${m} contra ${m} y un comodín.` : `Con ${n}: ${m} contra ${m}.`;
}

export function grupos<T>(xs: T[], n: number, azar: () => number = Math.random): T[][] {
  const b = [...xs];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  const g: T[][] = Array.from({ length: n }, () => []);
  b.forEach((x, i) => g[i % n].push(x));
  return g;
}

export const lunesDe = (d: Date) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const deIso = (s: string) => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
export const enTexto = (s: string) => { const d = deIso(s); return `${DIAS[(d.getDay() + 6) % 7].toLowerCase()} ${d.getDate()} de ${['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][d.getMonth()]}`; };

export interface DiaSemana { fecha: string; dia: number; tipo: 'entreno' | 'partido' | 'descanso'; carga: number; foco: string; momentos: Momento[] }
/** Semana según los días reales de entrenamiento: lo exigente, lejos del partido. */
export function semana(e: Equipo, hoy: Date): DiaSemana[] {
  const l = lunesDe(hoy);
  const entrenos = e.dias.filter((d) => d !== e.diaPartido).map((d) => ({ d, faltan: (e.diaPartido - d + 7) % 7 })).sort((a, b) => b.faltan - a.faltan);
  const n = entrenos.length;
  return Array.from({ length: 7 }, (_, dia) => {
    const f = new Date(l); f.setDate(l.getDate() + dia); const fecha = iso(f);
    if (dia === e.diaPartido) return { fecha, dia, tipo: 'partido', carga: 100, foco: e.rival ? `Contra ${e.rival}` : 'Partido', momentos: ['partido'] };
    const k = entrenos.findIndex((x) => x.d === dia);
    if (k < 0) return { fecha, dia, tipo: 'descanso', carga: 0, foco: 'Descanso', momentos: [] };
    const faltan = entrenos[k].faltan;
    if (faltan === 1) return { fecha, dia, tipo: 'entreno', carga: 35, foco: 'Velocidad y balón parado', momentos: ['finalizacion', 'abp'] };
    if (n > 1 && k === n - 1 && faltan === 2) return { fecha, dia, tipo: 'entreno', carga: 50, foco: 'Finalizar y balón parado', momentos: ['finalizacion', 'abp'] };
    if (n >= 3 && k === 0) return { fecha, dia, tipo: 'entreno', carga: 70, foco: 'Duelos y presión', momentos: ['org_def', 'tr_def'] };
    return { fecha, dia, tipo: 'entreno', carga: 88, foco: 'Con balón, espacio amplio', momentos: ['org_of', 'tr_of'] };
  });
}

/** Monta una sesión que suma exactamente la duración. */
export function montarSesion(dur: number, momentos: Momento[], tareas: Tarea[], edad: number, azar: () => number = Math.random): Bloque[] {
  const elige = (ms: Momento[], usadas: string[]) => {
    const c = tareas.filter((t) => ms.includes(t.momento) && t.edadMin <= edad && !usadas.includes(t.id));
    return c.length ? c[Math.floor(azar() * c.length)] : undefined;
  };
  const b = (titulo: string, minutos: number, tareaId?: string, detalle?: string): Bloque => ({ id: nuevoId(), titulo, minutos, tareaId, detalle });
  const act = Math.max(10, Math.round(dur * 0.18)), calma = dur >= 60 ? 8 : 5, partido = dur >= 50 ? Math.round(dur * 0.27) : 0;
  const resto = dur - act - calma - partido;
  const t1 = elige([momentos[0] ?? 'org_of'], []), t2 = resto >= 24 ? elige([momentos[1] ?? 'org_of'], t1 ? [t1.id] : []) : undefined;
  const p = partido ? elige(['partido'], []) : undefined, ac = elige(['activacion'], []);
  const m1 = t2 ? Math.round(resto * 0.45) : resto;
  return [
    b(ac?.titulo ?? 'Activación', act, ac?.id, 'Carrera, movilidad, fuerza y equilibrio.'),
    b(t1?.titulo ?? 'Tarea principal', m1, t1?.id),
    ...(t2 ? [b(t2.titulo, resto - m1, t2.id)] : []),
    ...(partido ? [b(p?.titulo ?? 'Partido', partido, p?.id)] : []),
    b('Vuelta a la calma', calma, undefined, 'Paseo, movilidad y dos preguntas al grupo.'),
  ];
}

export const suma = (bs: Bloque[]) => bs.reduce((s, b) => s + b.minutos, 0);
export const reloj = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
export const media = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
