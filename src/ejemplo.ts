// Equipo ficticio para probar la aplicación.
import { estadoInicial, jugadorNuevo, nuevoId, type Estado, type Sesion } from './modelo';
import { TAREAS_BASE } from './contenido/tareasBase';
import { iso, montarSesion } from './reglas';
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
  return proponerDeDatos(e);
}
