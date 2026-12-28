// Banco inicial de tareas. Diseñadas para esta aplicación a partir de formatos habituales del fútbol formativo.
import { BANCO } from './banco';
import type { AccionP, FichaP, Tarea, TipoAccion, TipoFicha } from '../modelo';

const LETRA: Record<string, TipoFicha> = { A: 'propio', R: 'rival', P: 'portero', C: 'comodin', B: 'balon', K: 'cono', G: 'porteria' };
const FLECHA: Record<string, TipoAccion> = { p: 'pase', c: 'conduccion', d: 'desmarque', t: 'tiro' };

/** «A4@20,30» = jugador propio 4 en x 20 %, y 30 %. */
export const fichas = (s: string): FichaP[] => s.trim().split(/\s+/).filter(Boolean).map((f, i) => {
  const [a, b] = f.split('@'), [x, y] = b.split(',').map(Number);
  return { id: 'f' + i, e: LETRA[a[0]], n: a.slice(1), x, y };
});
/** «p20,30>40,50» = pase entre dos puntos. */
export const acciones = (s: string): AccionP[] => s.trim().split(/\s+/).filter(Boolean).map((f, i) => {
  const [a, b] = f.slice(1).split('>').map((q) => q.split(',').map(Number));
  return { id: 'a' + i, tipo: FLECHA[f[0]], x1: a[0], y1: a[1], x2: b[0], y2: b[1] };
});

type Dato = Omit<Tarea, 'fichas' | 'acciones' | 'origen'> & { f: string; a: string };
const T: Dato[] = [
  { id: 'b-activa', titulo: 'Activación con balón por parejas', momento: 'activacion', edadMin: 6, objetivo: 'Entrar en calor con balón, sin colas.', largo: 30, ancho: 25, series: 2, minutos: 5, pausa: 1, rpe: 4,
    material: 'Un balón cada dos', reglas: 'Pase, movimiento y cambio de zona. A la señal: equilibrio a una pierna, salto y caída, o esprint de 5 metros.', conBalon: 'Primer control hacia el espacio.', sinBalon: 'Muévete en cuanto pases.', masFacil: 'Cada uno con su balón.', masDificil: 'Dos toques y pie contrario.',
    f: 'A1@20,25 A2@38,25 A3@62,25 A4@80,25 A5@20,72 A6@38,72 A7@62,72 A8@80,72 B@22,31 B@64,31 B@22,78 B@64,78', a: 'p22,25>36,25 p64,25>78,25 d38,72>50,50 d80,72>66,50' },
  { id: 'b-pilla', titulo: 'Pilla-pilla con guaridas', momento: 'activacion', edadMin: 6, objetivo: 'Correr, frenar y cambiar de dirección jugando.', largo: 25, ancho: 20, series: 4, minutos: 2, pausa: 1, rpe: 5,
    material: 'Conos y petos', reglas: 'Dos persiguen. En una guarida solo cabe uno y durante tres segundos.', conBalon: 'Conduce protegiendo.', sinBalon: 'Cierra el camino a la guarida.', masFacil: 'Más guaridas.', masDificil: 'Todos con balón.',
    f: 'R1@50,30 R2@50,70 A3@15,50 A4@30,20 A5@70,20 A6@85,50 A7@70,80 A8@30,80 K@10,12 K@90,12 K@10,88 K@90,88', a: 'd30,20>14,14 d85,50>89,84' },
  { id: 'b-rondo', titulo: 'Rondo 5 contra 2 que progresa', momento: 'org_of', edadMin: 9, objetivo: 'Dar apoyos y mirar antes de recibir.', largo: 14, ancho: 12, series: 4, minutos: 3, pausa: 1, rpe: 5,
    material: '4 conos, 2 petos', reglas: 'Punto si el balón pasa entre los dos defensores. Quien falla no entra: se cambia cada serie.', conBalon: 'Cuerpo abierto y pase al pie lejano.', sinBalon: 'Uno orienta, el otro tapa el centro.', masFacil: '14 × 14 metros.', masDificil: 'Dos toques como máximo.',
    f: 'A1@50,8 A2@92,50 A3@50,92 A4@8,50 A5@50,50 R6@38,40 R7@62,60 B@50,14', a: 'p50,14>50,45 p50,50>88,50' },
  { id: 'b-salida', titulo: 'Salir desde atrás: 6 y portero contra 4', momento: 'org_of', edadMin: 12, objetivo: 'Encontrar al jugador libre ante dos puntas.', largo: 44, ancho: 40, series: 3, minutos: 5, pausa: 1, rpe: 7,
    material: '1 portería, 6 conos, petos', reglas: 'Punto por salir conduciendo o pasando por una puerta. La del centro vale doble. Si roban, tiran a portería.', conBalon: 'Mira dentro antes de recibir. Si no hay dentro, fuera.', sinBalon: 'Salta cuando te cubran y orienta hacia la banda.', masFacil: 'Tres rivales.', masDificil: 'Diez segundos para salir.',
    f: 'G@1,50 P1@7,50 A4@24,30 A5@24,70 A6@40,50 A2@36,10 A3@36,90 A8@57,50 R9@31,38 R10@31,62 R7@50,32 R11@50,70 K@96,14 K@96,28 K@96,44 K@96,56 K@96,72 K@96,86', a: 'p10,50>22,68 p26,69>39,53 c43,49>90,50' },
  { id: 'b-tercer', titulo: 'Tercer hombre en tres zonas', momento: 'org_of', edadMin: 13, objetivo: 'Superar una línea jugando de cara.', largo: 36, ancho: 24, series: 4, minutos: 4, pausa: 1, rpe: 6,
    material: '8 conos y petos', reglas: 'Punto por llevar el balón de una zona a la otra pasando por un jugador del centro que devuelve de cara.', conBalon: 'El pase fuerte y al pie; el tercero ya corre.', sinBalon: 'No dejes girar al del centro.', masFacil: 'Centro sin defensores.', masDificil: 'El centro juega a un toque.',
    f: 'A2@10,25 A3@10,75 A6@50,30 A8@50,72 A9@90,25 A11@90,75 R4@24,50 R5@42,50 R7@60,50 K@33,4 K@33,96 K@67,4 K@67,96', a: 'p12,27>47,31 p50,34>30,66 d10,75>28,67 p30,66>87,73' },
  { id: 'b-perdida', titulo: 'Cinco segundos tras perderla', momento: 'tr_def', edadMin: 11, objetivo: 'Reaccionar juntos al perder el balón.', largo: 32, ancho: 26, series: 4, minutos: 3, pausa: 2, rpe: 8,
    material: 'Petos y 4 miniporterías', reglas: 'Posesión 5 contra 5. Al perder, cinco segundos para recuperar: si lo logras, punto. Si no, el rival puede marcar en cualquier miniportería.', conBalon: 'Al robar, primer pase seguro.', sinBalon: 'El más cercano aprieta; los demás cierran pases.', masFacil: 'Ocho segundos.', masDificil: 'Sin comodín.',
    f: 'A2@30,25 A3@30,75 A6@50,50 A7@68,25 A8@68,75 R4@38,38 R5@38,64 R9@58,36 R10@60,62 R11@78,50 C@50,8 G@2,20 G@2,80 G@98,20 G@98,80', a: 'd50,50>58,40 d68,25>62,32 d30,25>36,34' },
  { id: 'b-1c1', titulo: 'Uno contra uno con dos puertas', momento: 'org_def', edadMin: 7, objetivo: 'Encarar y defender el duelo.', largo: 15, ancho: 12, series: 6, minutos: 1, pausa: 1, rpe: 7,
    material: '4 conos por campo', reglas: 'Punto por cruzar una puerta con el balón controlado. Varios campos a la vez.', conBalon: 'Cambia de ritmo al amagar.', sinBalon: 'De lado, sin tirarte, llévale a su pie malo.', masFacil: 'Puertas más anchas.', masDificil: 'Ocho segundos.',
    f: 'A7@25,50 R3@55,50 B@29,52 K@97,12 K@97,34 K@97,66 K@97,88', a: 'c29,50>50,42 c50,42>93,23' },
  { id: 'b-bascula', titulo: 'Bascular y cerrar el centro', momento: 'org_def', edadMin: 12, objetivo: 'Moverse juntos según el balón.', largo: 40, ancho: 44, series: 4, minutos: 4, pausa: 1, rpe: 6,
    material: 'Conos, petos y 1 portería', reglas: 'Siete atacan por fuera y buscan pasar por el centro. Seis y portero defienden. Punto por robar y salir de la zona.', conBalon: 'Al robar, abre a la banda contraria.', sinBalon: 'Juntos: si uno salta, los demás cierran.', masFacil: 'Ataque a tres toques.', masDificil: 'Un atacante más.',
    f: 'G@1,50 P1@6,50 A2@28,22 A4@26,42 A5@26,60 A3@28,80 A6@44,40 A8@44,62 R7@52,10 R10@62,34 R6@66,52 R8@62,70 R11@52,92 R9@34,50 R5@84,50', a: 'p66,52>54,88 d44,62>46,76 d28,80>42,88 d26,60>28,70' },
  { id: 'b-contra', titulo: 'Robo y salida en ocho segundos', momento: 'tr_of', edadMin: 12, objetivo: 'Atacar rápido al recuperar.', largo: 50, ancho: 36, series: 5, minutos: 3, pausa: 2, rpe: 8,
    material: '2 porterías y petos', reglas: 'Empieza el rival. Si robas, ocho segundos para tirar. Si no, el balón vuelve al rival.', conBalon: 'El primer pase, hacia delante si se puede.', sinBalon: 'Quien pierde corre hacia su portería.', masFacil: 'Doce segundos.', masDificil: 'Solo vale gol tras tres pases o menos.',
    f: 'G@1,50 P1@6,50 G@99,50 P13@94,50 A4@28,40 A5@28,62 A6@42,50 A7@54,16 A11@54,84 R9@40,34 R10@46,66 R8@60,50 R3@74,50', a: 'c42,50>56,46 d54,16>82,28 d54,84>82,72 p56,46>80,29' },
  { id: 'b-final', titulo: 'Llegar tres al área', momento: 'finalizacion', edadMin: 10, objetivo: 'Ocupar primer palo, segundo palo y frontal.', largo: 40, ancho: 40, series: 6, minutos: 2, pausa: 1, rpe: 6,
    material: '1 portería y balones', reglas: 'Pase a la banda, centro y remate con tres rematadores contra dos defensores. Cambia de lado cada serie.', conBalon: 'Levanta la cabeza antes de centrar.', sinBalon: 'Ataca el balón, no lo esperes.', masFacil: 'Un defensor.', masDificil: 'Centro a un toque.',
    f: 'G@99,50 P1@95,50 A6@40,50 A7@62,12 A9@66,44 A10@58,58 A11@66,82 R4@80,42 R5@80,58 B@43,52', a: 'p42,49>60,14 c64,12>84,12 p84,13>86,40 d66,44>86,42 d66,82>87,62 d58,58>74,52' },
  { id: 'b-abp', titulo: 'Córner: bloqueo legal y segundo palo', momento: 'abp', edadMin: 13, objetivo: 'Coordinar carreras y cuidar el rechace.', largo: 35, ancho: 40, series: 6, minutos: 2, pausa: 0, rpe: 4,
    material: 'Balones y petos', reglas: 'Seis saques por lado. Punto por rematar y punto por recoger el rechace. Después, cambian los papeles.', conBalon: 'Mismo gesto y misma señal en cada saque.', sinBalon: 'Mira el balón y a tu par a la vez.', masFacil: 'Sin defensa.', masDificil: 'Defensa mixta.',
    f: 'G@99,50 P1@96,50 A7@97,3 A4@74,52 A5@74,64 A9@80,40 A10@88,36 A6@56,50 A2@42,50 R3@90,42 R5@88,54 R6@86,64 R8@92,60', a: 'p96,6>90,62 d74,64>90,65 d80,40>92,40 d74,52>86,50' },
  { id: 'b-partido', titulo: 'Partido con salida obligatoria', momento: 'partido', edadMin: 11, objetivo: 'Llevar lo entrenado a un partido.', largo: 60, ancho: 45, series: 2, minutos: 9, pausa: 2, rpe: 7,
    material: '2 porterías y petos', reglas: 'Cada reinicio empieza en el portero. Gol tras salir jugando vale doble.', conBalon: 'Paciencia atrás, velocidad arriba.', sinBalon: 'Presión junta o repliegue junto.', masFacil: 'La presión empieza en medio campo.', masDificil: 'Marcaje arriba desde el saque.',
    f: 'G@1,50 P1@5,50 A2@22,14 A4@20,40 A5@20,62 A3@22,88 A6@36,50 A8@46,30 A9@56,56 G@99,50 P13@95,50 R2@78,86 R4@80,60 R5@80,38 R3@78,12 R6@64,48 R8@54,72 R9@38,34', a: '' },
  { id: 'b-peque', titulo: 'Cuatro contra cuatro, cuatro porterías', momento: 'partido', edadMin: 6, objetivo: 'Jugar mucho y decidir dónde atacar.', largo: 28, ancho: 22, series: 3, minutos: 5, pausa: 1, rpe: 6,
    material: '4 miniporterías', reglas: 'Cada equipo ataca dos porterías. Sin portero. Si un campo se desequilibra, cambia jugadores.', conBalon: 'Si hay muchos aquí, ve al otro lado.', sinBalon: 'Vuelve rápido entre balón y portería.', masFacil: 'Un comodín con quien tiene balón.', masDificil: 'Tres toques.',
    f: 'A1@25,50 A2@42,22 A3@42,78 A4@58,50 R1@75,50 R2@62,24 R3@62,76 R4@46,50 G@2,20 G@2,80 G@98,20 G@98,80', a: 'c25,50>38,60' },
];

const CONT: Record<string, string[]> = { 'b-rondo': ['progresar', 'apoyos', 'cinco'], 'b-salida': ['progresar', 'apoyos', 'amplitud'], 'b-tercer': ['tercer', 'progresar', 'apoyos'], 'b-perdida': ['cinco', 'frenar', 'conservar'], 'b-1c1': ['uno', 'orientar'], 'b-bascula': ['bascular', 'juntos', 'coberturas'], 'b-contra': ['contra', 'abrirse', 'seguro'], 'b-final': ['profundidad', 'desmarques', 'contra'], 'b-abp': ['papeles', 'rechace', 'cobertura-abp'], 'b-partido': ['progresar', 'amplitud', 'cinco'], 'b-peque': ['orientacion', 'amplitud', 'replegar'] };
export const TAREAS_BASE: Tarea[] = [...T.map(({ f, a, ...t }): Tarea => ({ ...t, fichas: fichas(f), acciones: acciones(a), origen: 'base', familia: 'Destacadas', estrategia: ({ activacion: 'Juego de calentamiento', partido: 'Partido condicionado', abp: 'Balón parado', finalizacion: 'Oleadas' } as Record<string, string>)[t.momento] ?? 'Ataque contra defensa', situacion: 'Grupal', normas: [], errores: [], contenidos: CONT[t.id] ?? [] })), ...BANCO];
