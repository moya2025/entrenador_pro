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

export type TipoFicha = 'propio' | 'rival' | 'portero' | 'comodin' | 'balon' | 'cono' | 'porteria' | 'chino' | 'pica' | 'mini' | 'valla' | 'escalera';
export type TipoAccion = 'pase' | 'conduccion' | 'desmarque' | 'tiro' | 'presion';
/** Dibujo libre sobre la pizarra, en porcentaje del campo. */
export interface TrazoP { id: string; tipo: 'zona' | 'circulo' | 'lapiz' | 'texto'; pts: number[]; t?: string; color: string; discontinua?: boolean }
export const CAMPOS = { libre: 'Espacio a medida', f11: 'Campo de F11', medio: 'Medio campo de F11', area: 'Área y frontal', f8: 'Campo de F8', sala: 'Pista de sala' } as const;
export type TipoCampo = keyof typeof CAMPOS;
export interface FichaP { id: string; e: TipoFicha; n: string; x: number; y: number; color?: string; giro?: number }
export interface AccionP { id: string; tipo: TipoAccion; x1: number; y1: number; x2: number; y2: number }

export interface Tarea {
  id: string; titulo: string; momento: Momento; edadMin: number; objetivo: string;
  largo: number; ancho: number; series: number; minutos: number; pausa: number; rpe: number;
  material: string; reglas: string; conBalon: string; sinBalon: string; masFacil: string; masDificil: string;
  fichas: FichaP[]; acciones: AccionP[]; origen: 'base' | 'propia' | 'ia';
  campo?: TipoCampo; trazos?: TrazoP[]; estrategia?: string; situacion?: string; normas?: string[]; errores?: string[]; contenidos?: string[]; portero?: boolean; familia?: string; petos?: { color: string; t: string; quien: string }[];
}
export const ESTRATEGIAS = ['Juego de calentamiento', 'Rondo', 'Posesión', 'Juego de posición', 'Oleadas', 'Duelos', 'Partido condicionado', 'Partido reducido', 'Ataque contra defensa', 'Balón parado', 'Técnica', 'Porteros', 'Físico con balón'];
export const SITUACIONES = ['Individual', 'Grupal', 'Sectorial', 'Intersectorial', 'Colectiva'];

export type Valor = 'bien' | 'medias' | 'mal';
export interface Bloque { id: string; titulo: string; minutos: number; tareaId?: string; detalle?: string }
export interface Nota { id: string; texto: string; bloque: string; cuando: string }
export interface Sesion {
  id: string; fecha: string; hora: string; objetivo: string; bloques: Bloque[]; hecha: boolean;
  faltan: string[]; notas: Nota[]; valor: Record<string, Valor>; rpe: Record<string, number>;
  /** Segundos reales de cada bloque, segundos que ha hablado el entrenador y a quién se ha dirigido. */
  real?: Record<string, number>; habla?: number; atencion?: Record<string, { bien: number; corrige: number }>;
  /** Cómo dirigirla: qué decir al empezar, en qué fijarse y con qué cerrar. */
  guion?: { charla: string; fijate: string[]; cierre: string; n?: number };
  /** Mensaje para el grupo, ya escrito. */
  aviso?: string;
}

/** Jugada por pasos. x va de 0 (tu portería) a 100 (la rival); y, de 0 (tu izquierda) a 100 (tu derecha). */
export type Punto = [number, number];
export interface FichaJ { id: string; e: 'propio' | 'rival' | 'balon'; n: string }
export interface PasoJ { id: string; pos: Record<string, Punto>; texto: string; seg: number }
export interface Jugada { id: string; titulo: string; momento: Momento; tam: 11 | 8 | 7; fichas: FichaJ[]; pasos: PasoJ[]; nota: string; origen: 'base' | 'propia' | 'ia' }

export interface Ajustes { activacion: number; partido: number; margen: number; avisoCharla: number; texto: 'normal' | 'grande'; mirar: string[] }
export interface Saber { id: string; t: string; texto: string; fuente: string }
export interface Mejora { id: string; t: string; porque: string }

/** Lista cerrada de lo que el asistente puede proponer. Nada más se puede cambiar desde una propuesta. */
export type Cambio =
  | { tipo: 'equipo'; datos: Partial<Pick<Equipo, 'duracion' | 'dias' | 'hora' | 'diaPartido' | 'focos'>> }
  | { tipo: 'ajustes'; datos: Partial<Ajustes> }
  | { tipo: 'tarea'; tarea: Tarea } | { tipo: 'tareaCambio'; id: string; datos: Partial<Tarea> } | { tipo: 'ocultar'; id: string }
  | { tipo: 'frase'; m: string; t: string } | { tipo: 'saber'; t: string; texto: string; fuente: string }
  | { tipo: 'jugada'; jugada: Jugada } | { tipo: 'mejora'; t: string }
  | { tipo: 'sesion'; fecha: string; objetivo: string; bloques: { id: string; minutos: number }[] } | { tipo: 'gestion'; t: string; vence: string };
export type EstadoP = 'pendiente' | 'aprobada' | 'rechazada' | 'deshecha';
export interface Propuesta {
  id: string; clave: string; titulo: string; porque: string; pruebas: string[]; cambio: Cambio; origen: 'datos' | 'ia' | 'tu';
  estado: EstadoP; fecha: string; por?: string; decidida?: string; inversa?: Inversa;
}
type Lista = 'sesiones' | 'gestiones' | 'tareas' | 'frasesPropias' | 'saberes' | 'jugadas' | 'mejoras';
export interface Inversa { equipo?: Partial<Equipo>; ajustes?: Partial<Ajustes>; lista?: { en: Lista; id: string; previo: unknown | null }; mostrar?: string }
export interface Pin { sal: string; marca: string }
export interface Decide { id: string; nombre: string; pin: Pin | null }
export interface Gobierno { propietario: Decide; delegados: Decide[]; solo: boolean }
export interface Turno { id: string; de: 'yo' | 'agente'; t: string; fuentes?: { t: string; u?: string }[]; propuestas?: string[]; ir?: { t: string; h: string }[] }

export const ESTADOS = { disponible: 'Disponible', tocado: 'Tocado', lesionado: 'Lesionado', ausente: 'Ausente' } as const;
export type EstadoJugador = keyof typeof ESTADOS;
/** Ficha creada solo con un dorsal: ni nombre, ni notas, ni nada valorado. */
export const vacia = (j: Jugador) => !llama(j) && !j.notas.length && !j.objetivo && !j.charlas?.length && !Object.values(j.rasgos ?? {}).some(Boolean) && !j.familia.nombre && !j.familia.tel && !j.familia.email;
/** Como se le llama en el vestuario: el mote o, si no tiene, su nombre. */
export const llama = (j: Pick<Jugador, 'nombre' | 'mote'>) => j.mote?.trim() || j.nombre;
export const PUESTOS = ['Portero', 'Lateral derecho', 'Central', 'Lateral izquierdo', 'Pivote', 'Interior', 'Mediapunta', 'Extremo derecho', 'Extremo izquierdo', 'Delantero'];
export const CINCO_C = ['Compromiso', 'Comunicación', 'Concentración', 'Control', 'Confianza'] as const;
export interface Observacion { id: string; fecha: string; c: string; nivel: number; texto: string }
/** Una conversación con el jugador o con su familia: qué se habló, qué se acordó y cuándo se revisa. */
export interface Conversacion { id: string; fecha: string; con: 'jugador' | 'familia'; tema: string; dicho: string; acuerdo: string; revisar: string; hecho: boolean }
export interface Jugador {
  id: string; dorsal: number; nombre: string; mote?: string; puesto: string; puesto2?: string; porVer?: boolean; wa?: string; rasgos?: Partial<Record<string, number>>; charlas?: Conversacion[]; funciona?: string; evita?: string; pie: 'derecho' | 'izquierdo' | 'ambos'; estado: EstadoJugador;
  imagen: boolean; imagenHasta?: string; informe?: { bien: string; mejora: string; casa: string }; objetivo: string; familia: { nombre: string; email: string; tel: string }; notas: Observacion[];
}

export interface Equipo {
  nombre: string; club: string; entrenador: string; categoria: Categoria; dias: number[]; hora: string; duracion: number;
  diaPartido: number; rival: string; licencia: 'C' | 'B' | 'A' | 'Pro';
  /** Contenido elegido para un día concreto. Si falta, lo decide la semana. */
  focos?: Record<number, Momento[]>;
  modalidad?: 'F11' | 'F8' | 'F7' | 'Sala'; genero?: 'jugadores' | 'jugadoras'; competicion?: string; sistema?: string; vienen?: number; porteros?: number; espacio?: string; material?: string; escudo?: string; fotos?: { equipo?: string; aficion?: string }; uno?: string; dos?: string; vestir?: boolean; inventario?: Partial<Record<string, number>>;
}

// --- Partidos
export type TipoEv = 'gol' | 'golrival' | 'propia' | 'amarilla' | 'roja' | 'cambio' | 'nota';
/** seg cuenta desde el inicio de su parte. En un gol, jug2 da el pase; en un cambio, jug sale y jug2 entra. */
export interface EventoP { id: string; parte: number; seg: number; tipo: TipoEv; jug?: string; jug2?: string; texto?: string; como?: Momento }
export interface Partido {
  id: string; fecha: string; hora: string; rival: string; casa: boolean; tipo: 'liga' | 'copa' | 'amistoso' | 'torneo'; lugar: string; cesped: string; clima: string; equipacion: string;
  partes: number; minutos: number; minimo: number; sistema: string; convocados: string[]; motivos: Record<string, string>; once: Record<string, string>; capitan: string; arbitro: string;
  eventos: EventoP[]; parte: number; /** Anulado: no se juega. Aplazado: se jugará, sin fecha todavía. */ estado: 'previo' | 'juego' | 'pausa' | 'acabado' | 'anulado' | 'aplazado'; /** Por qué no se juega o cambia de día. */ motivo?: string; /** Fecha que tenía antes de aplazarse. */ antes?: string; ini: number | null; acum: number; duraciones: number[]; plan: string; charla: string; notas: string; prioridades: string[]; jugadas: string[]; quedada?: string; confirma?: Record<string, 'si' | 'no' | 'duda'>; final?: [number, number]; jornada?: number; rivalId?: string;
}
// --- Liga: calendario, clasificación y sanciones publicadas por la federación
export interface EquipoL { id: string; n: string; oficial: string; campo: string; dir: string; cesped: string; uno: string; dos: string; retirado?: boolean }
export interface PartidoL { j: number; f: string; h?: string; l: string; v: string; gl?: number; gv?: number; est?: 'retirado' | 'suspendido' | 'aplazado'; motivo?: string; antes?: string }
export interface FilaL { eq: string; pos: number; pts: number; pj: number; g: number; e: number; p: number; gf: number; gc: number; racha: string }
export interface Liga { nombre: string; temporada: string; fecha: string; jornada: number; propio: string; fuente: string; equipos: EquipoL[]; partidos: PartidoL[]; tabla: FilaL[]; goleadores: { n: string; eq: string; pj: number; g: number; pen: number }[]; sanciones: { f: string; eq: string; n: string; partidos: number; dorsal?: number }[]; plantilla?: { d: number; n: string; p: string }[]; ultima?: string; novedades?: string[]; cierra?: string[]; abre?: [string, string, string, string][] }
// --- Curso
export interface HoraC { id: string; fecha: string; parte: string; horas: number; que: string; aprendi: string; sesionId?: string }
export interface PiezaC { id: string; t: string; meta: number; vence: string; hecha: boolean; nota: string; tareas: string[]; imagenes: string[] }
export interface Curso { empezado: boolean; nombre: string; federacion: string; tutor: string; inicio: string; fin: string; partes: { id: string; t: string; meta: number }[]; registro: HoraC[]; piezas: PiezaC[]; plazos: { id: string; t: string; fecha: string; hecho: boolean }[]; examen: Record<string, { bien: number; mal: number }> }
// --- Vídeo. El archivo se queda en el dispositivo; aquí solo viven las marcas.
export interface Etiqueta { id: string; t: string; signo: 'bien' | 'mal' | 'neutro'; fase: Momento }
export interface MarcaV { id: string; ini: number; fin: number; tag: string; nota: string; jug?: string; zona?: Punto; origen: 'tu' | 'ia'; ok: boolean; seguridad?: number }
export interface VideoP { rival?: string; contrario?: string; camiseta?: string; camisetaR?: string; resultado?: string; competicion?: string; color?: string; metodo?: string; resumen?: { t: string; hace: string; sufre: string; haria: string }[]; id: string; t: string; fecha: string; de: 'propio' | 'rival' | 'entreno'; partidoId?: string; archivo: string; desfase: number; marcas: MarcaV[]; imagenes: string[]; hace: string; sufre: string; haremos: string }
// --- Plan de partido, semana y creador
export interface Plan { id: string; fecha: string; titulo: string; partidoId?: string; rivalId?: string; propioId?: string; contexto: string; propio: number; sistema: string; sistemaR: string; objetivos: string[]; con: string[]; sin: string[]; danar: string[]; neutralizar: string[]; abp: string[]; planB: string[]; claves: string[]; charla: string[]; origen: 'ia' | 'base' }
export interface DiaPlan { objetivo: string; contenidos: string[]; rpe: number; porque: string }
export interface SemanaPlan { lunes: string; propio: number; prioridades: { t: string; porque: string; de: 'propio' | 'rival' }[]; dias: Record<string, DiaPlan> }
export interface Creador { turnos: { id: string; de: 'yo' | 'agente'; t: string }[]; tareas: Tarea[] }
/** Un plan tuyo fuera del equipo. Sin hora, `opciones` dice en qué días y horas puede caer. */
export interface Cita { id: string; t: string; f: string; h?: string; dura?: number; viaje?: number; lugar?: string; nota?: string; opciones?: { f: string; hs: string[] }[]; de?: string }
/** Papeleo y recados del equipo. */
export interface Gestion { id: string; t: string; grupo: string; vence: string; hecho: boolean; nota: string }
export interface Repaso { lunes: string; bien: string; mal: string; cambio: string }
export interface Enviado { id: string; fecha: string; asunto: string; n: number }

export interface Campo { sesionId: string; bloque: number; fin: number | null; resto: number; total?: number; habla?: number | null }
export interface MotorConf { url: string; clave: string; modelo: string }
export interface Estado {
  version: 1; listo: boolean; ejemplo: boolean; equipo: Equipo; jugadores: Jugador[]; tareas: Tarea[]; sesiones: Sesion[];
  favoritas: string[]; frasesPropias: { id: string; m: string; t: string }[]; usadas: Record<string, string>; pedido: Record<string, boolean>;
  campo: Campo | null; ia: { soloLocal: boolean; activo: string; motores: Record<string, MotorConf> }; copia: string | null;
  jugadas: Jugada[]; ocultas: string[]; ajustes: Ajustes; saberes: Saber[]; apagadas: string[]; propuestas: Propuesta[]; mejoras: Mejora[];
  gobierno: Gobierno; charla: Turno[]; escenarios: Record<string, { plan: string; jugada: string }>;
  partidos: Partido[]; curso: Curso; videos: VideoP[]; etiquetas: Etiqueta[]; modelo: Partial<Record<Momento, string>>; enviados: Enviado[]; avisosOff: string[];
  id: string; principios: string[]; planes: Plan[]; semanas: SemanaPlan[]; creador: Creador; gestiones: Gestion[]; repasos: Repaso[]; preparado?: string; enVoz?: boolean; liga?: Liga; chatOtros?: string[]; marca?: string; sustituye?: string; retoca?: { desde: string; fechas: string[]; hasta?: string; hora?: [string, string] }; citas?: Cita[]; libres?: string[];
}

let cuenta = 0;
/** Identificador corto. No usa crypto.randomUUID porque falla al abrir la aplicación por la red de casa. */
export const nuevoId = () => Date.now().toString(36) + (cuenta++).toString(36) + Math.random().toString(36).slice(2, 7);

export const jugadorNuevo = (dorsal: number): Jugador => ({ id: nuevoId(), dorsal, nombre: '', puesto: 'Interior', pie: 'derecho', estado: 'disponible', imagen: false, objetivo: '', familia: { nombre: '', email: '', tel: '' }, notas: [] });
export const tareaNueva = (): Tarea => ({ id: nuevoId(), titulo: 'Tarea sin nombre', momento: 'org_of', edadMin: 8, objetivo: '', largo: 30, ancho: 20, series: 3, minutos: 4, pausa: 1, rpe: 6, material: 'Conos, petos y balones', reglas: '', conBalon: '', sinBalon: '', masFacil: '', masDificil: '', fichas: [], acciones: [], origen: 'propia' });

export const cursoVacio = (): Curso => ({ empezado: false, nombre: '', federacion: '', tutor: '', inicio: '', fin: '', partes: [], registro: [], piezas: [], plazos: [], examen: {} });
const E = (id: string, t: string, signo: Etiqueta['signo'], fase: Momento): Etiqueta => ({ id, t, signo, fase });
export const ETIQUETAS: Etiqueta[] = [E('sal-ok', 'Salida limpia', 'bien', 'org_of'), E('sal-mal', 'Pérdida en salida', 'mal', 'org_of'), E('prog', 'Superamos línea', 'bien', 'org_of'), E('area', 'Llegada al área', 'bien', 'finalizacion'), E('ocas', 'Ocasión', 'bien', 'finalizacion'),
  E('robo', 'Robo arriba', 'bien', 'org_def'), E('superan', 'Nos superan', 'mal', 'org_def'), E('contra', 'Contraataque', 'bien', 'tr_of'), E('tras-ok', 'Recuperamos rápido', 'bien', 'tr_def'), E('tras-mal', 'Tarde al perder', 'mal', 'tr_def'), E('abp-f', 'Balón parado a favor', 'neutro', 'abp'), E('abp-c', 'Balón parado en contra', 'neutro', 'abp')];

export const estadoInicial = (): Estado => ({
  version: 1, listo: false, ejemplo: false,
  equipo: { nombre: 'Mi equipo', club: '', entrenador: '', categoria: 'cadete', dias: [1, 3, 4], hora: '19:00', duracion: 75, diaPartido: 6, rival: '', licencia: 'C' },
  jugadores: [], tareas: [], sesiones: [], favoritas: [], frasesPropias: [], usadas: {}, pedido: {}, campo: null,
  ia: { soloLocal: true, activo: '', motores: {} }, copia: null,
  jugadas: [], ocultas: [], ajustes: { activacion: 18, partido: 27, margen: 0, avisoCharla: 0, texto: 'normal', mirar: [] }, saberes: [], apagadas: [], propuestas: [], mejoras: [],
  gobierno: { propietario: { id: 'propietario', nombre: '', pin: null }, delegados: [], solo: false }, charla: [], escenarios: {},
  partidos: [], curso: cursoVacio(), videos: [], etiquetas: ETIQUETAS.map((x) => ({ ...x })), modelo: {}, enviados: [], avisosOff: [],
  id: nuevoId(), principios: [], planes: [], semanas: [], creador: { turnos: [], tareas: [] }, gestiones: [], repasos: [],
});
