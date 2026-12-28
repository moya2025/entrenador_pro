// Equipo ficticio para probar la aplicación.
import { estadoInicial, jugadorNuevo, nuevoId, type Estado, type Sesion } from './modelo';
import { TAREAS_BASE } from './contenido/tareasBase';
import { iso, montarSesion } from './reglas';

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
  e.sesiones = [s];
  return e;
}
