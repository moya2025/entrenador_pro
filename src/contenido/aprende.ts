// Aprender mirando: vídeos públicos de YouTube y guía paso a paso de cada ejercicio.
// Solo se guarda el enlace. El vídeo es de su autor y se ve en YouTube. Comprobados uno a uno el 30-12-2026.
import type { Tarea } from '../modelo';

/** campo: jugadores de verdad. dibujo: pizarra animada. charla: un entrenador lo explica. */
export interface Video { id: string; t: string; canal: string; tipo: 'campo' | 'dibujo' | 'charla'; mira: string; ingles?: boolean; parecido?: boolean }
export const TIPO_V = { campo: 'Jugadores en el campo', dibujo: 'Pizarra animada', charla: 'Explicado paso a paso' } as const;
const v = (id: string, t: string, canal: string, tipo: Video['tipo'], mira: string, x: Partial<Video> = {}): Video => ({ id, t, canal, tipo, mira, ...x }), par = { parecido: true }, ing = { ingles: true };

const V = {
  carrera: v('RSJIp7e7fyY', 'Carrera suave en dos filas', 'FIFA', 'campo', 'Cómo se colocan las dos filas de conos y el ritmo: muy tranquilo.', ing),
  cadera: v('rPugh9vf9Hg', 'Carrera abriendo la cadera', 'FIFA', 'campo', 'Paran en cada cono, suben la rodilla y la abren hacia fuera.', ing),
  zancada: v('vOd7JmOgF6Y', 'Zancadas', 'FIFA', 'campo', 'La rodilla de delante no pasa de la punta del pie y no se va hacia dentro.', ing),
  plancha: v('gf-XEapqXPU', 'Plancha', 'FIFA', 'campo', 'El cuerpo recto como una tabla. Si se hunde la cadera, se para.', ing),
  equilibrio: v('q_4OC5tUCro', 'Equilibrio a una pierna con un compañero', 'FIFA', 'campo', 'Rodilla un poco doblada y la cadera quieta mientras se pasan el balón.', ing),
  saltos: v('MY-IC4ptlhU', 'Saltos con buena caída', 'FIFA', 'campo', 'Caen blando, con las dos piernas y las rodillas separadas.', ing),
  acelera: v('xTPjzXl_QIc', 'Carreras finales', 'FIFA', 'campo', 'Suben de ritmo poco a poco. No es un sprint.', ing),
  once: v('4KBP9nX2Cws', 'El calentamiento entero hecho por un equipo', 'Nelson Bays Football', 'campo', 'Cómo pasa un equipo normal de un ejercicio al siguiente sin parones.', ing),
  y: v('NDNkqpo_lfM', 'Pases en «Y»: cuatro formas de hacerlo', 'AD Football Training Videos', 'campo', 'Tres cosas: el pase va fuerte, el del centro se perfila antes de recibir y todos corren detrás de su pase.', ing),
  yDib: v('EZ6wDVvzqKk', 'La «Y» dibujada, con cinco jugadores', 'misentrenamientosdefutbol com', 'dibujo', 'El orden de los pases y quién ocupa cada cono después.'),
  sombra: v('pceRUPEVthw', 'El entrenador dice un color y el grupo se mueve', 'Palo Alto Soccer Club', 'dibujo', 'Es tu ejercicio de los conos con tres jugadores: uno sale, otro cubre y otro equilibra.', ing),
  atleti: v('ofLx_zFg0ng', 'Basculaciones y coberturas del Atlético de Madrid', 'Grupo DAAS', 'campo', 'Todos se mueven a la vez, mientras el balón viaja. Mira al jugador más lejano: también corre.'),
  roma: v('wHT2mhrZQHQ', 'La Roma: bascular, anticipar y replegar', 'Concept Fútbol Academia', 'campo', 'La distancia entre compañeros no cambia cuando el balón va de lado a lado.'),
  explica: v('zEKK4K7rPto', 'Qué es bascular, explicado', 'Área Táctica', 'charla', 'Quién sale al que tiene el balón y qué hacen los demás. Es corto: míralo dos veces.'),
  lineaMueve: v('WbaX2dgQteY', 'Cómo bascula la línea defensiva', 'EFootball', 'dibujo', 'Las flechas enseñan hacia dónde se mueve cada defensa.'),
  linea: v('rXe8esDC7Lg', 'Trabajar la línea de cuatro', 'La pizarra de Toque', 'charla', 'Cuándo sube la línea y cuándo se queda.'),
  juntas: v('kXmR3X6hncA', 'Líneas juntas en fase defensiva', 'ENTRENADOR PERÚ', 'dibujo', 'Cómo se cierran los pasillos por dentro.', par),
  cobertura: v('y47uM_6nVlc', 'Coberturas y permutas', 'Franco Bertera', 'campo', 'Cuando uno sale, quién ocupa su sitio.', par),
  ocho: v('C7bBkvyknSE', 'Partido de 8 contra 8 en espacio reducido', 'futboltactico', 'campo', 'El tamaño del campo y el ritmo. Tú, a mirar: no se para para corregir.', par),
  estira: v('miiWmlNEHUo', 'Estiramientos para futbolistas al acabar', "Pau's Secrets", 'charla', 'La postura de cada uno. Se mantiene quieto, sin rebotes.'),
  uno: v('8ztVEifWmJk', 'Defender el uno contra uno', 'Jack Norbury - Football Coach', 'campo', 'Llega rápido, frena antes y se pone de lado, sin meter el pie.', ing),
  marca: v('moyGDesuM54', 'Cómo defienden Van Dijk y Ramos', 'JB. Fútbol', 'campo', 'El perfil del cuerpo y cuándo entran al balón.', par),
  centros: v('NbQJ4UFYH4k', 'Dos ejercicios para defender centros y duelos', 'Coach Corner Tactics', 'dibujo', 'Dónde se coloca cada defensa cuando el balón está en la banda.', par),
  corner: v('GKdq2O2ZNmo', 'Defender un córner: zona, al hombre y mixta', 'Juego en Equipo', 'charla', 'Los tres modelos y qué hombre pone en cada sitio.'),
  parado: v('NIFTPLnEoR8', 'Balón parado en defensa: córners, faltas y bandas', 'F de Fútbol', 'charla', 'Busca la parte del saque de banda.', par),
  palo: v('Gj6cYv05liE', 'Córner jugado al primer palo', 'Fútbol Dinámico', 'dibujo', 'Quién ataca el primer palo y quién espera detrás.', par),
  rondo: v('-_S7-JEwmbI', 'Rondo 6 contra 3 con tres equipos', 'SoccerCoaching.Net', 'dibujo', 'Quién pasa al centro cuando se pierde el balón.', { ...ing, ...par }),
  perdida: v('sU4BQwEOJVY', 'Apretar al perderla: ocho tareas', 'Fútbol Secrets', 'charla', 'La diferencia entre apretar todos y apretar solo los cercanos.', par),
  contra: v('O_OIpOMN3vk', 'Trabajar el contraataque', 'La pizarra de Toque', 'charla', 'Los carriles por los que corre cada uno.', par),
  vuelta: v('JrcWBRsb6FA', 'Contraataque y defensa en inferioridad', 'Fútbol Dinámico', 'dibujo', 'Lo que hacen los defensas: retrasar y llevar hacia fuera.', par),
  alta: v('yiPS_SlEHV8', 'Tarea para apretar arriba', 'Zenith Fútbol', 'charla', 'Cuál es la señal para salir todos.', par),
  meta: v('jKGWE8sZLUI', 'Apretar hombre a hombre la salida del rival', 'Fútbol Dinámico', 'dibujo', 'Cómo se reparten las parejas y quién queda libre.'),
};
const BASCULA = [V.explica, V.atleti, V.roma];
/** De más concreto a más general: gana el primero que encaje con el identificador. */
const POR_TAREA: [RegExp, Video[]][] = [
  [/act-preventiva$/, [V.once, V.carrera, V.cadera, V.zancada, V.plancha, V.equilibrio, V.saltos, V.acelera]], [/act-y$/, [V.y, V.yDib]],
  [/blo-colores$/, [V.sombra, V.atleti, V.explica]], [/blo-balon$|bas-\d$|b-bascula$/, BASCULA], [/def-linea$/, [V.lineaMueve, V.linea]], [/blo-franjas$/, [V.juntas, V.roma]],
  [/due-linea$|hh-sombra$|b-1c1$/, [V.uno, V.marca]], [/hh-(girar|asignado)$/, [V.marca, V.uno]], [/hh-cambio$/, [V.cobertura]], [/hh-meta$/, [V.meta, V.alta]], [/b2-pre-\d/, [V.alta, V.meta]],
  [/def-area$/, [V.centros]], [/abp-(zona|mixta)$/, [V.corner]], [/abp-banda-def$/, [V.parado]], [/abp-primer$/, [V.palo]],
  [/rondo-r-/, [V.rondo, V.perdida]], [/b-perdida$|trd-dos$/, [V.perdida]], [/trd-vuelta$/, [V.vuelta]], [/tro-|b-contra$|fin-ola/, [V.contra, V.vuelta]], [/par-(marcador|[6-9]-)/, [V.ocho]],
];
const POR_TEMA: Record<string, Video[]> = { bascular: BASCULA, juntos: [V.juntas, V.roma], coberturas: [V.cobertura], permutas: [V.cobertura], uno: [V.uno], cinco: [V.perdida], contra: [V.contra], alta: [V.alta], replegar: [V.vuelta], 'fuera-juego': [V.lineaMueve] };

/** Una tarea copiada o vestida con tus petos cambia de identificador, pero conserva el título. */
const TITULOS: [RegExp, string][] = [[/fuerza y equilibrio/i, 'act-preventiva'], [/pases en «y»/i, 'act-y'], [/cuatro conos de colores/i, 'blo-colores'], [/el bloque contra el balón/i, 'blo-balon'], [/bascular \d contra/i, 'bas-6'], [/l[ií]nea de cuatro contra/i, 'def-linea'], [/bloque medio con franjas/i, 'blo-franjas']];
export const claveDe = (t: Pick<Tarea, 'id' | 'titulo'>) => (/^b2?-/.test(t.id) ? t.id : 'b2-' + (TITULOS.find(([r]) => r.test(t.titulo))?.[1] ?? 'propia'));
export function videosDe(t: Pick<Tarea, 'id' | 'titulo' | 'contenidos'>): Video[] {
  const k = claveDe(t), x = POR_TAREA.find(([r]) => r.test(k)); if (x) return x[1];
  for (const c of t.contenidos ?? []) if (POR_TEMA[c]) return POR_TEMA[c].map((q) => ({ ...q, parecido: true }));
  return [];
}
export const enlace = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const busca = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent('fútbol ejercicio ' + q.replace(/[«»:]/g, ''))}`;
export const TODOS_V = Object.values(V);

/** Lo que un entrenador que empieza necesita saber antes, durante y para corregir. */
export interface Guia { monta: string[]; hazlo: string[]; di: string; mal: [string, string][] }
const GUIAS: [RegExp, Guia][] = [
  [/act-preventiva$/, { monta: ['Dos filas de cinco conos, a cinco metros uno de otro.', 'Los jugadores, en parejas. Salen dos y, cuando van por el segundo cono, salen los siguientes.', 'Cuatro balones a mano para el equilibrio.'],
    hazlo: ['Carrera suave ida y vuelta, dos veces.', 'Igual, parando en cada cono para abrir la cadera.', 'Zancadas: seis con cada pierna.', 'Plancha: dos veces veinte segundos. Entre medias, puente de glúteo: diez.', 'Equilibrio a una pierna pasándose el balón: treinta segundos con cada una.', 'Cinco saltos cayendo blando.', 'Dos carreras subiendo el ritmo, sin llegar al máximo.'],
    di: 'Esto no se gana llegando antes. Se gana haciéndolo bien.', mal: [['La rodilla se va hacia dentro al caer.', 'Que caiga más despacio y mire su rodilla.'], ['Hacen carreras entre ellos.', 'Sales tú con la primera pareja y marcas el ritmo.']] }],
  [/act-y$/, { monta: ['Un cono de salida, otro a diez metros y dos más abiertos a los lados. Visto desde arriba es una «Y».', 'Monta dos o tres iguales: cinco o seis jugadores en cada una.', 'Dos balones por grupo, en la salida.'],
    hazlo: ['Pase fuerte del primero al del centro.', 'El del centro controla hacia un lado, no hacia sus pies.', 'Pase al de la banda, que vuelve conduciendo a la fila.', 'Cada uno ocupa el sitio al que ha pasado.', 'La siguiente, por el otro lado. A la mitad, solo con la pierna mala.'],
    di: 'Antes de que te llegue, ya sabes adónde va.', mal: [['Controlan parados y luego giran.', 'Pide que el primer toque salga ya en diagonal.'], ['Pases flojos.', 'Acerca los conos dos metros y exige que suene.']] }],
  [/blo-colores$/, { monta: ['Medio campo. Diez chinos en el suelo: cuatro defensas, cuatro medios y dos delanteros.', 'Delante, cuatro conos de colores repartidos de banda a banda. El color es el balón.', 'Un jugador en cada chino. Los que sobran, detrás de su puesto: cambian en cada serie.'],
    hazlo: ['Primero andando. Dices «rojo» y todos se mueven hacia ese lado.', 'El más cercano sale hacia el cono. Le cubren dos: el compañero de dentro y el que tiene detrás.', 'El resto se cierra hacia el balón. El del lado contrario acaba cerca del centro.', 'Gritas «quietos» y corriges una sola distancia.', 'Repite al trote y, al final, dos colores seguidos.'],
    di: 'Si el balón va a un lado, vamos todos.', mal: [['El del lado contrario se queda mirando.', 'Quietos. Le preguntas: «¿a quién marcas ahí?». Y se acerca él solo.'], ['Salen dos a la vez al mismo cono.', 'El que sale grita «voy». El otro cubre.'], ['Se mueven los medios y no la defensa.', 'Ata la idea: diez metros con el de al lado, siempre.']] }],
  [/blo-balon$/, { monta: ['El mismo campo y los mismos chinos. No se cambia nada: solo quitas los conos de colores.', 'Diez defienden con un portero. Ocho con otro peto mueven el balón enfrente.', 'Cambia de papel a los atacantes en cada serie para que todos defiendan.'],
    hazlo: ['Primera serie: los ocho se pasan el balón de banda a banda, sin atacar. Los diez basculan.', 'Segunda serie: si ven hueco, pueden meter un pase entre las líneas. Vale un punto.', 'Tercera serie: ya pueden acabar en gol. Si robáis, un pase al entrenador vale dos.', 'Ponte detrás de la portería o en la banda, arriba: desde ahí se ve si vais juntos.'],
    di: 'Corred mientras el balón viaja, no cuando ya ha llegado.', mal: [['Llegan tarde a la otra banda.', 'Que arranquen con el golpeo, no con el control.'], ['Les meten el pase por dentro.', 'Están lejos unos de otros: júntalos dos metros.'], ['Nadie habla.', 'El portero y un central mandan. Los demás repiten.']] }],
  [/bas-\d$|b-bascula$/, { monta: ['El campo que ves en el dibujo, con tres porterías pequeñas en el lado que se defiende.', 'Los que atacan son uno más. Los balones, detrás de ellos.'],
    hazlo: ['Los atacantes mueven el balón de lado a lado buscando un hueco.', 'Sale el más cercano, le cubren el de dentro y el de detrás, y el resto cierra el centro.', 'Al robar, balón fuera de la zona: vale dos.'],
    di: 'Mejor que vayan por fuera que por dentro.', mal: [['Se abren para tapar las tres porterías.', 'Tapad la del centro y la cercana. La lejana, cuando viaje el balón.'], ['Todos miran el balón.', 'Que miren también al compañero de al lado.']] }],
  [/par-\d-libre$/, { monta: ['Dos porterías y un campo corto: más o menos de área a medio campo.', 'Balones repartidos alrededor para no parar.', 'Equipos parecidos. Los que descansan, a los dos minutos dentro.'],
    hazlo: ['Juegan sin reglas especiales.', 'Tú apuntas: quién habla, quién se ofrece y quién vuelve al perderla.', 'A la mitad, cambia a cada uno de puesto.'],
    di: 'Jugad. Yo hoy solo miro.', mal: [['Quieres pararlo para corregir.', 'Apúntalo en Notas y lo dices en la pausa.'], ['Un equipo gana fácil.', 'Cambia dos jugadores sin explicaciones.']] }],
];
export const guiaDe = (t: Pick<Tarea, 'id' | 'titulo'>) => { const k = claveDe(t); return GUIAS.find(([r]) => r.test(k))?.[1]; };

/** Bloques sin tarea que también se pueden enseñar. */
export const ESTIRAR: [string, string][] = [
  ['Gemelo', 'De pie, una pierna atrás y estirada, el talón en el suelo. Empuja el suelo.'], ['Parte de atrás del muslo', 'Talón delante, pierna estirada. Inclina el cuerpo con la espalda recta.'],
  ['Parte de delante del muslo', 'De pie, coge el pie por detrás. Rodillas juntas. Apóyate en un compañero.'], ['Aductor', 'Sentado, plantas de los pies juntas. Deja caer las rodillas, sin empujar.'],
  ['Cadera', 'Una rodilla en el suelo, el otro pie delante. Lleva la cadera hacia delante.'], ['Glúteo y espalda', 'Tumbado, abraza una rodilla y llévala al pecho.']];
export const esEstirar = (titulo: string) => /estira|calma/i.test(titulo);
export const VIDEO_ESTIRAR = [V.estira];
