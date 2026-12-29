// Equipo ficticio para probar la aplicación.
import { estadoInicial, jugadorNuevo, nuevoId, type Estado, type EventoP, type MarcaV, type Momento, type Partido, type Sesion, type VideoP } from './modelo';
import { TAREAS_BASE } from './contenido/tareasBase';
import { partidoNuevo } from './partidos';
import { proponerOnce } from './perfil';
import { planBase, planNuevo } from './planes';
import { iso, lunesDe, montarSesion } from './reglas';
import { proponerSemana } from './semana';
import { videoNuevo } from './video';
import { proponerDeDatos } from './evolucion';

const N: [number, string, string][] = [[1, 'Álex', 'Portero'], [2, 'Nico', 'Lateral derecho'], [3, 'Dani', 'Lateral izquierdo'], [4, 'Marcos', 'Central'], [5, 'Hugo', 'Central'], [6, 'Pau', 'Pivote'], [7, 'Iker', 'Extremo derecho'], [8, 'Leo', 'Interior'], [9, 'Bruno', 'Delantero'], [10, 'Adrián', 'Mediapunta'], [11, 'Teo', 'Extremo izquierdo'], [12, 'Izan', 'Interior'], [13, 'Joel', 'Portero'], [14, 'Saúl', 'Extremo izquierdo'], [15, 'Mario', 'Central'], [16, 'Eric', 'Pivote'], [17, 'Aarón', 'Lateral derecho'], [18, 'Biel', 'Delantero']];

export function estadoEjemplo(hoy = new Date()): Estado {
  const e = estadoInicial();
  // El ejemplo entrena hoy, para poder probar el modo campo.
  const d = (hoy.getDay() + 6) % 7, partido = (d + 3) % 7;
  e.listo = true; e.ejemplo = true;
  e.equipo = { ...e.equipo, nombre: 'Cadete B', club: 'CD Atlántico', entrenador: 'Tu nombre', rival: 'CF Ribera', dias: [d, (d + 1) % 7, (d + 5) % 7].sort(), diaPartido: partido };
  e.jugadores = N.map(([dorsal, nombre, puesto]) => ({ ...jugadorNuevo(dorsal), nombre, puesto, imagen: dorsal !== 7, familia: { nombre: `Familia de ${nombre}`, email: `familia${dorsal}@ejemplo.test`, tel: '' } }));
  e.jugadores[7].estado = 'tocado';
  e.jugadores[13].objetivo = 'Encarar tres veces por partido';
  e.jugadores[13].notas = [{ id: nuevoId(), fecha: iso(hoy), c: 'Confianza', nivel: 2, texto: 'Con espacio, pasa atrás en lugar de encarar.' }];
  const s: Sesion = { id: nuevoId(), fecha: iso(hoy), hora: '19:00', objetivo: 'Salir jugando ante dos puntas', bloques: montarSesion(75, ['org_of', 'tr_of'], TAREAS_BASE, 15, () => 0.2), hecha: false, faltan: [], notas: [], valor: {}, rpe: {} };
  // Cuatro sesiones pasadas, para que el asistente tenga de qué aprender.
  const bloques = (ids: [string, number][]) => ids.map(([id, minutos]) => ({ id: nuevoId(), tareaId: id, titulo: TAREAS_BASE.find((t) => t.id === id)!.titulo, minutos }));
  const pasada = (hace: number, ids: [string, number][], v: string[], extra: number, habla: number, rpe: number): Sesion => {
    const f = new Date(hoy); f.setDate(f.getDate() - hace); const bs = bloques(ids), js = e.jugadores;
    return { id: nuevoId(), fecha: iso(f), hora: '19:00', objetivo: 'Con balón', bloques: bs, hecha: true, faltan: [js[(hace * 3) % 6].id], notas: [], valor: Object.fromEntries(bs.map((b, i) => [b.id, v[i]])) as Sesion['valor'], rpe: Object.fromEntries(js.slice(0, 14).map((j, i) => [j.id, rpe + (i % 3) - 1])),
      real: Object.fromEntries(bs.map((b) => [b.id, Math.round((b.minutos + extra / bs.length) * 60)])), habla: habla * 60, atencion: Object.fromEntries(js.filter((j) => ![12, 16].includes(j.dorsal)).map((j, i) => [j.id, { bien: i % 3, corrige: 1 + (i % 2) }])) };
  };
  e.sesiones = [
    pasada(14, [['b-activa', 14], ['b-rondo', 15], ['b-perdida', 20], ['b-partido', 26]], ['bien', 'bien', 'mal', 'bien'], 9, 17, 6),
    pasada(13, [['b-activa', 14], ['b-tercer', 18], ['b-contra', 18], ['b-partido', 25]], ['bien', 'medias', 'bien', 'bien'], 4, 9, 7),
    pasada(9, [['b-activa', 14], ['b-salida', 20], ['b-perdida', 16], ['b-partido', 25]], ['bien', 'bien', 'mal', 'bien'], 11, 19, 7),
    pasada(7, [['b-activa', 14], ['b-rondo', 15], ['b-final', 20], ['b-partido', 26]], ['bien', 'bien', 'medias', 'bien'], 8, 18, 6),
    s];
  completar(e, hoy);
  return proponerDeDatos(e);
}

/** Partidos, análisis, plan y charlas de muestra, para ver cada pantalla con contenido. */
function completar(e: Estado, hoy: Date) {
  const mas = (n: number) => { const f = new Date(hoy); f.setDate(f.getDate() + n); return iso(f); }, J = (d: number) => e.jugadores.find((j) => j.dorsal === d)!.id;
  e.equipo = { ...e.equipo, modalidad: 'F11', sistema: '1-4-3-3', competicion: 'Liga cadete', vienen: 18, porteros: 2, espacio: 'Medio campo de F11', material: '16 balones, conos, petos de tres colores y 4 miniporterías' };
  e.principios = ['amplitud', 'progresar', 'apoyos', 'tercer', 'cinco', 'frenar', 'juntos', 'bascular', 'orientar', 'contra', 'papeles', 'rechace'];
  e.modelo = { org_of: 'Salimos en corto si podemos. Si aprietan, buscamos al 9 y vamos todos a la segunda jugada.', tr_def: 'Cinco segundos a por ella. Si no la robamos, atrás y juntos.', org_def: 'Les llevamos a la banda y ahí apretamos.' };
  const once = (x: Partial<Record<number, number>> = {}) => Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n) => [String(n), J(x[n] ?? n)]));
  const jugado = (n: number, rival: string, casa: boolean, ev: [number, number, EventoP['tipo'], number?, number?, Momento?][], cambios: Partial<Record<number, number>>, notas: string, prioridades: string[]): Partido => ({ ...partidoNuevo(e, mas(n)), rival, casa, lugar: casa ? 'Campo municipal' : `Campo del ${rival}`, cesped: 'artificial', arbitro: 'Árbitro de ejemplo', partes: 2, minutos: 40, minimo: 20, sistema: '1-4-3-3', convocados: e.jugadores.filter((j) => j.dorsal <= 16).map((j) => j.id), once: once(cambios), capitan: J(6), estado: 'acabado', parte: 2, duraciones: [2400, 2430], notas, prioridades, eventos: ev.map(([parte, min, tipo, a, b, como]) => ({ id: nuevoId(), parte, seg: min * 60, tipo, ...(a ? { jug: J(a) } : {}), ...(b ? { jug2: J(b) } : {}), ...(como ? { como } : {}) })) });
  e.partidos = [
    jugado(-18, 'UD Pinar', true, [[1, 12, 'gol', 9, 10], [1, 31, 'golrival', undefined, undefined, 'tr_def'], [2, 0, 'cambio', 8, 12], [2, 8, 'cambio', 11, 14], [2, 22, 'gol', 7, 8], [2, 25, 'cambio', 4, 15]], {}, 'Bien con balón. Al perderla tardamos en apretar.', ['Apretar en los cinco primeros segundos', 'Atacar mejor el segundo palo', 'Mantener la salida en corto']),
    jugado(-4, 'Racing Sur', false, [[1, 9, 'golrival', undefined, undefined, 'tr_def'], [1, 27, 'gol', 10, 6], [2, 0, 'cambio', 9, 14], [2, 6, 'cambio', 5, 15], [2, 15, 'cambio', 7, 12], [2, 30, 'amarilla', 6], [2, 33, 'golrival', undefined, undefined, 'abp']], { 6: 16 }, 'Nos hicieron daño a la contra y en un córner.', ['Vigilar la espalda cuando atacamos', 'Rechace en los córners en contra', 'Seguir animando desde el banquillo'])];
  e.partidos[1].eventos = e.partidos[1].eventos.map((v) => (v.tipo === 'gol' ? { ...v, jug2: J(16) } : v.tipo === 'amarilla' ? { ...v, jug: J(16) } : v));
  const pr: Partido = { ...partidoNuevo(e, mas(3)), rival: 'CF Ribera', lugar: 'Campo municipal', cesped: 'artificial', sistema: '1-4-3-3', minimo: 20, convocados: e.jugadores.filter((j) => j.estado !== 'lesionado' && j.dorsal <= 16).map((j) => j.id) }; pr.once = proponerOnce(e, pr); e.partidos.push(pr);
  const M = (min: number, tag: string, nota: string, zona: [number, number], origen: MarcaV['origen'] = 'tu'): MarcaV => ({ id: nuevoId(), ini: min * 60, fin: min * 60 + 10, tag, nota, zona, origen, ok: true });
  const v: VideoP = { ...videoNuevo('CF Ribera - Atlético Norte', mas(-2)), de: 'rival', rival: 'CF Ribera', contrario: 'Atlético Norte', camiseta: 'azul', camisetaR: 'blanca', resultado: '2 - 1', competicion: 'Liga cadete', partidoId: pr.id, metodo: 'Primera parte completa, grabada desde la grada.', marcas: [M(3, 'sal-ok', 'El 6 se mete entre centrales', [22, 48]), M(7, 'contra', 'Salida rápida por la derecha', [58, 82]), M(11, 'contra', 'Balón al 7 en carrera', [64, 80]), M(14, 'superan', 'Dejan hueco entre lateral y central', [30, 25]), M(18, 'contra', 'Otra vez el 7', [61, 85], 'ia'), M(21, 'tras-mal', 'Tardan en volver', [52, 30]), M(24, 'superan', 'El lateral izquierdo sube y no vuelve', [28, 20], 'ia'), M(27, 'ocas', 'Remate del 9 en el primer palo', [90, 46]), M(30, 'tras-mal', 'El centro queda vacío', [50, 50]), M(33, 'superan', 'Cambio de orientación y quedan dos contra uno', [32, 18]), M(36, 'contra', 'Nace de un córner en contra', [40, 76]), M(39, 'superan', 'Pase a la espalda del 3', [26, 16])], hace: 'Esperan atrás y salen rápido por la derecha con el 7.', sufre: 'La espalda de su lateral izquierdo. Tardan en volver cuando pierden el balón.', haremos: 'Atraer por la izquierda y cambiar rápido al lado contrario. Uno siempre vigila al 7.',
    resumen: [{ t: 'Resumen', hace: 'Equipo ordenado que vive de correr. Con espacio por la derecha hace daño; cuando le mueven el balón de lado a lado, sufre.', sufre: '', haria: '' }, { t: 'Sin balón', hace: 'Esperan en su campo, con dos líneas juntas.', sufre: 'La espalda del lateral izquierdo: cuatro jugadas en una parte.', haria: 'Buscar al extremo derecho con cambios de orientación.' }, { t: 'Al recuperar', hace: 'Miran rápido al 7, que sale pegado a la banda.', sufre: 'Si no encuentran al 7, la regalan.', haria: 'Nuestro lateral izquierdo no sube si el 7 está abierto.' }] };
  e.videos = [v]; e.planes = [planBase(e, planNuevo(e))]; e.semanas = [proponerSemana(e, lunesDe(hoy), 70)];
  const s14 = e.jugadores[13]; s14.charlas = [{ id: nuevoId(), fecha: mas(-16), con: 'jugador', tema: 'Le falta confianza', dicho: 'Dice que le da miedo perderla y que le riñan sus compañeros.', acuerdo: 'Encarar tres veces por partido. Contamos intentos, no aciertos.', revisar: mas(-1), hecho: false }]; s14.funciona = 'Que se lo diga a solas, con un ejemplo de algo que ya hizo bien.'; s14.evita = 'Gritarle desde la banda.';
  e.jugadores[8].charlas = [{ id: nuevoId(), fecha: mas(-6), con: 'familia', tema: 'Estudios y descanso', dicho: 'Tiene exámenes y duerme poco.', acuerdo: 'Esta semana entrena dos días.', revisar: mas(6), hecho: false }];
}
