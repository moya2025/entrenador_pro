// Tipos de datos y valores iniciales. Todo se guarda en el dispositivo.

export const CATEGORIAS = [
  { id: 'prebenjamin', t: 'Prebenjamín (6-7)', edad: 7 }, { id: 'benjamin', t: 'Benjamín (8-9)', edad: 9 },
  { id: 'alevin', t: 'Alevín (10-11)', edad: 11 }, { id: 'infantil', t: 'Infantil (12-13)', edad: 13 },
  { id: 'cadete', t: 'Cadete (14-15)', edad: 15 }, { id: 'juvenil', t: 'Juvenil (16-18)', edad: 18 },
  { id: 'senior', t: 'Sénior', edad: 25 },
] as const;
export type Categoria = (typeof CATEGORIAS)[number]['id'];
export const edadDe = (c: Categoria) => CATEGORIAS.find((x) => x.id === c)!.edad;

export const MOMENTOS = {
  activacion: 'Activación', org_of: 'Con balón', org_def: 'Sin balón', tr_of: 'Al recuperar', tr_def: 'Al perder',
  finalizacion: 'Finalización', abp: 'Balón parado', partido: 'Partido', calma: 'Vuelta a la calma',
} as const;
export type Momento = keyof typeof MOMENTOS;

export type TipoFicha = 'propio' | 'rival' | 'portero' | 'comodin' | 'balon' | 'cono' | 'porteria';
export type TipoAccion = 'pase' | 'conduccion' | 'desmarque' | 'tiro';
export interface FichaP { id: string; e: TipoFicha; n: string; x: number; y: number }
export interface AccionP { id: string; tipo: TipoAccion; x1: number; y1: number; x2: number; y2: number }

export interface Tarea {
  id: string; titulo: string; momento: Momento; edadMin: number; objetivo: string;
  largo: number; ancho: number; series: number; minutos: number; pausa: number; rpe: number;
  material: string; reglas: string; conBalon: string; sinBalon: string; masFacil: string; masDificil: string;
  fichas: FichaP[]; acciones: AccionP[]; origen: 'base' | 'propia' | 'ia';
}

export type Valor = 'bien' | 'medias' | 'mal';
export interface Bloque { id: string; titulo: string; minutos: number; tareaId?: string; detalle?: string }
export interface Nota { id: string; texto: string; bloque: string; cuando: string }
export interface Sesion {
  id: string; fecha: string; hora: string; objetivo: string; bloques: Bloque[]; hecha: boolean;
  faltan: string[]; notas: Nota[]; valor: Record<string, Valor>; rpe: Record<string, number>;
}

export const ESTADOS = { disponible: 'Disponible', tocado: 'Tocado', lesionado: 'Lesionado', ausente: 'Ausente' } as const;
export type EstadoJugador = keyof typeof ESTADOS;
export const PUESTOS = ['Portero', 'Lateral derecho', 'Central', 'Lateral izquierdo', 'Pivote', 'Interior', 'Mediapunta', 'Extremo derecho', 'Extremo izquierdo', 'Delantero'];
export const CINCO_C = ['Compromiso', 'Comunicación', 'Concentración', 'Control', 'Confianza'] as const;
export interface Observacion { id: string; fecha: string; c: string; nivel: number; texto: string }
export interface Jugador {
  id: string; dorsal: number; nombre: string; puesto: string; pie: 'derecho' | 'izquierdo' | 'ambos'; estado: EstadoJugador;
  imagen: boolean; objetivo: string; familia: { nombre: string; email: string; tel: string }; notas: Observacion[];
}

export interface Equipo {
  nombre: string; club: string; entrenador: string; categoria: Categoria; dias: number[]; hora: string; duracion: number;
  diaPartido: number; rival: string; licencia: 'C' | 'B' | 'A' | 'Pro';
}

export interface Campo { sesionId: string; bloque: number; fin: number | null; resto: number }
export interface MotorConf { url: string; clave: string; modelo: string }
export interface Estado {
  version: 1; listo: boolean; ejemplo: boolean; equipo: Equipo; jugadores: Jugador[]; tareas: Tarea[]; sesiones: Sesion[];
  favoritas: string[]; frasesPropias: { id: string; m: string; t: string }[]; usadas: Record<string, string>; pedido: Record<string, boolean>;
  campo: Campo | null; ia: { soloLocal: boolean; activo: string; motores: Record<string, MotorConf> }; copia: string | null;
}

let cuenta = 0;
/** Identificador corto. No usa crypto.randomUUID porque falla al abrir la aplicación por la red de casa. */
export const nuevoId = () => Date.now().toString(36) + (cuenta++).toString(36) + Math.random().toString(36).slice(2, 7);

export const jugadorNuevo = (dorsal: number): Jugador => ({ id: nuevoId(), dorsal, nombre: '', puesto: 'Interior', pie: 'derecho', estado: 'disponible', imagen: false, objetivo: '', familia: { nombre: '', email: '', tel: '' }, notas: [] });
export const tareaNueva = (): Tarea => ({ id: nuevoId(), titulo: 'Tarea sin nombre', momento: 'org_of', edadMin: 8, objetivo: '', largo: 30, ancho: 20, series: 3, minutos: 4, pausa: 1, rpe: 6, material: 'Conos, petos y balones', reglas: '', conBalon: '', sinBalon: '', masFacil: '', masDificil: '', fichas: [], acciones: [], origen: 'propia' });

export const estadoInicial = (): Estado => ({
  version: 1, listo: false, ejemplo: false,
  equipo: { nombre: 'Mi equipo', club: '', entrenador: '', categoria: 'cadete', dias: [1, 3, 4], hora: '19:00', duracion: 75, diaPartido: 6, rival: '', licencia: 'C' },
  jugadores: [], tareas: [], sesiones: [], favoritas: [], frasesPropias: [], usadas: {}, pedido: {}, campo: null,
  ia: { soloLocal: true, activo: '', motores: {} }, copia: null,
});
