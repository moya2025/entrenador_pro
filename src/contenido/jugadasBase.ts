// Jugadas de partida. Diseñadas para esta aplicación sobre ideas de uso común.
import { jugadaDe, posDe, type Receta } from '../tactica';
import type { Momento } from '../modelo';

const J = (id: string, titulo: string, momento: Momento, sistema: string, rival: string, nota: string, pasos: [string, string, number?][]) =>
  jugadaDe({ titulo, momento, sistema, rival, nota, pasos: pasos.map(([t, m, s]) => ({ t, m: posDe(m), s })) } as Receta, 'base', id);

export const JUGADAS_BASE = [
  J('j-salida3', 'Salida de tres con el pivote', 'org_of', '1-4-3-3', '1-4-4-2', 'Úsala si te presionan con dos puntas. Si sube un tercero, el libre está en banda.', [
    ['El portero tiene el balón. Dos puntas cierran el centro.', 'B:7,50 P4:16,70 P5:16,30 P6:28,50 P2:34,92 P3:34,8 P8:46,68 P10:46,32 R9:30,42 R10:30,58'],
    ['El 6 baja entre los centrales, que se abren.', 'P6:15,51 P4:20,80 P5:20,20 P2:46,93 P3:46,7'],
    ['Pase al 4. Su punta tiene que elegir.', 'B:21,79 R10:24,69 R9:25,54 P8:42,70 R6:50,66'],
    ['El 8 recibe a la espalda del punta.', 'P8:37,62 B:38,62 R6:46,62 P7:66,88'],
    ['Gira y encuentra al 7 abierto.', 'P7:64,88 B:65,87 P2:56,95 P9:74,48 R3:71,84']]),
  J('j-tercero', 'Tercer hombre por dentro', 'org_of', '1-4-3-3', '1-4-4-2', 'El pase al 9 es el cebo. Lo importante es quién llega de cara.', [
    ['El 5 conduce y fija.', 'B:26,38 P5:25,38 R9:33,50 R10:36,64 P9:72,48'],
    ['Pase fuerte al 9, que baja. Su central le sigue.', 'P9:57,48 B:56,48 R4:63,46 P10:46,36'],
    ['El 9 devuelve de cara al 10.', 'P10:49,38 B:50,38 P11:70,14'],
    ['Balón al hueco que dejó el central.', 'P11:80,28 B:81,29 P7:76,82 P9:68,52 R2:76,22 R5:79,54']]),
  J('j-presion', 'Presión: la banda es la trampa', 'org_def', '1-4-3-3', '1-4-4-2', 'La señal es el pase al lateral. Si nadie salta con el 9, no se presiona.', [
    ['Sale su portero. Nosotros, juntos y arriba.', 'B:93,50 R1:95,50 R4:86,33 R5:86,67 R2:80,9 R3:80,91 R8:74,42 R6:74,60 P9:79,50 P7:72,78 P11:72,22 P10:64,38 P8:64,60 P6:54,50 P2:46,78 P4:42,59 P5:42,41 P3:46,22'],
    ['Pase a su central. El 9 salta en curva y le tapa el otro lado.', 'B:85,33 P9:83,40 P11:75,19 P8:66,52 P7:70,66'],
    ['Pase al lateral: es la señal.', 'B:79,10 P11:77,14 P10:71,26 P6:62,36 P8:66,46 P3:60,14 P7:68,58 P9:82,30 P5:48,32 P4:48,50 P2:50,66'],
    ['Cerramos el pase dentro y robamos.', 'P10:76,17 B:77,16 P11:78,12 P3:66,11 R8:72,34'],
    ['Primer pase, hacia la portería.', 'P9:85,42 B:86,42 P7:80,60 R5:88,56']]),
  J('j-contra', 'Contraataque en tres pases', 'tr_of', '1-4-4-2', '1-4-3-3', 'Tres corren y el resto acompaña. Si no hay ventaja, se conserva.', [
    ['Bloque bajo. Su 10 busca pase entre líneas.', 'P2:20,78 P4:16,58 P5:16,42 P3:20,22 P7:32,78 P8:30,60 P6:30,42 P11:32,22 P9:46,58 P10:44,42 R10:37,62 B:36,62 R8:44,34 R2:54,16 R3:56,86 R4:64,40 R5:64,60 R6:52,50 R7:28,16 R9:21,50 R11:27,86'],
    ['El 8 anticipa y roba.', 'P8:35,60 B:36,59 P7:36,80'],
    ['Primer pase al 10, que descarga de cara.', 'B:45,44 P10:44,43 P7:50,84 P11:44,18 R6:50,47'],
    ['Al 7, a la espalda del lateral.', 'P7:68,84 B:69,83 P9:62,56 P11:62,22 R3:64,82 R5:70,62 R4:70,46'],
    ['Conduce y atrae al central.', 'P7:82,74 B:83,73 P9:80,54 P11:80,32 R5:80,68 R4:78,47 R3:76,82 R1:96,54'],
    ['Pase raso al que llega solo.', 'P11:88,38 B:89,39 R1:97,47 R4:86,44']]),
  J('j-bascula', 'Bascular sin partirse', 'org_def', '1-4-4-2', '1-4-3-3', 'Todos se mueven mientras viaja el balón, no cuando llega.', [
    ['Bloque medio. Su central tiene el balón.', 'R4:72,38 B:71,38 R5:72,62 R2:64,10 R3:64,90 R6:60,50 R8:50,34 R10:50,66 R7:38,10 R9:32,50 R11:38,90 P9:59,58 P10:60,42 P7:46,76 P8:44,58 P6:44,42 P11:46,24 P2:30,74 P4:28,58 P5:28,42 P3:30,26'],
    ['Balón a su banda derecha: todos hacia allí.', 'B:63,11 P11:57,14 P6:47,27 P8:45,42 P7:45,58 P3:35,14 P5:30,28 P4:29,43 P2:31,58 P10:60,28 P9:58,44'],
    ['Pase atrás: subimos unos metros.', 'B:71,38 P11:52,22 P6:49,38 P8:49,54 P7:51,70 P3:37,24 P5:34,40 P4:34,56 P2:36,72 P10:64,42 P9:63,56'],
    ['Cambio de lado: llegamos juntos.', 'B:63,89 P7:57,86 P8:47,73 P6:45,58 P11:45,42 P2:35,86 P4:30,72 P5:29,57 P3:31,42 P9:60,72 P10:58,56'], ]),
  J('j-corner', 'Córner en corto', 'abp', '1-4-3-3', '1-4-4-2', 'Dos atrás siempre, para el rechace y la contra.', [
    ['El 11 en la esquina y el 10 se acerca.', 'B:99,2 P11:98,1 P10:91,9 P9:91,47 P4:86,60 P5:86,40 P8:83,52 P7:88,72 P6:74,44 P3:66,30 P2:56,56 P1:20,50 R1:98,50 R2:96,40 R3:96,60 R4:92,43 R5:92,55 R6:90,36 R8:90.5,60 R7:91,18 R10:84,46 R11:78,36 R9:60,46'],
    ['En corto. Sale uno a tapar.', 'B:92,10 R7:92,15 P11:94,5'],
    ['El 10 conduce hacia dentro para ganar ángulo.', 'P10:87,17 B:88,18 R7:91,20 P4:88,64 P9:90,42 R6:89,28'],
    ['Al segundo palo, donde llega el 4.', 'P4:93,63 B:94,62 P7:92,70 P9:94,46 P8:87,52 R1:97,54']]),
  J('j-falta', 'Falta lateral: amago al primer palo', 'abp', '1-4-3-3', '1-4-4-2', 'El 9 arrastra y el 5 remata. La misma señal siempre.', [
    ['Cuatro en línea, sin fuera de juego.', 'B:72,12 P11:71,10 P10:69,18 P9:82,42 P4:82,54 P5:82,64 P8:79,48 P7:80,74 P6:64,42 P3:56,32 P2:52,60 P1:20,50 R1:97,50 R7:80,17 R8:80,21 R2:84,37 R4:84,45 R5:84,56 R3:84,65 R6:84,73 R10:76,50 R11:70,64 R9:56,48'],
    ['El 9 va al primer palo y se lleva a dos. El 5 ataca por detrás.', 'P9:91,41 R4:89.5,44 R2:92,37 P4:89,53 R5:89,57 P5:92,63 R3:89,65 B:93,62 P8:86,50 P7:89,75 R6:88,72', 2.4],
    ['Remata cruzado y todos al rechace.', 'B:99.6,53 P5:93,61 P9:95,47 P4:93,53 R1:98,57', 1]]),
  J('j-f7', 'Salir jugando en fútbol 7', 'org_of', 'F7 1-2-3-1', 'F7 1-2-3-1', 'Con los pequeños: nadie grita y el que se equivoca vuelve a pedirla.', [
    ['El portero espera. Los dos de atrás se abren.', 'B:7,50 P4:17,80 P5:17,20 P6:38,50 P7:52,86 P11:52,14 R9:30,50'],
    ['Pase al 4.', 'B:18,79 R9:25,62 P6:32,60 R11:46,80'],
    ['El 6 se ofrece por dentro.', 'P6:34,63 B:35,64 R6:46,58 R11:42,78'],
    ['De cara al 7, que ya corre.', 'P7:60,88 B:61,87 P9:76,54 P4:26,74']]),
];
