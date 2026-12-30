// Levantar un equipo a mitad de temporada: ocho sesiones de 90 minutos, dos por semana.
// Orden: primero juntarse, luego cubrirse, luego el duelo y la marca, y al final correr al robar.

/** [tarea o título, minutos, organización] */
type B = { id?: string; t?: string; m: number; d: string };
export interface SesionP { n: number; objetivo: string; idea: string; porque: string; rpe: number; contenidos: string[]; charla: string; fijate: string[]; cierre: string; bloques: B[] }
const AGUA: B = { t: 'Agua y montaje', m: 3, d: 'Beben juntos mientras tu ayudante mueve los conos. Explica lo siguiente en tres frases.' };

export const PROGRAMA: SesionP[] = [
  { n: 1, objetivo: 'Conocernos y movernos juntos', idea: 'Defensa en conjunto', rpe: 6, contenidos: ['juntos', 'media', 'cinco'],
    porque: 'Aún no los conoces. Hoy enseñas una sola idea, defender juntos, y ves a todos competir.',
    charla: 'Soy vuestro entrenador desde hoy. No me sirve lo que me hayan contado: todos empezáis de cero. Os pido dos cosas: correr hacia atrás por el compañero y hablar en el campo. Lo demás lo pongo yo.',
    fijate: ['Quién habla sin que se lo pidas.', 'Quién vuelve corriendo cuando pierde el balón.', 'Quién juega siempre en el mismo sitio y quién se ofrece a otro.', 'Apunta tres cosas de cada uno al llegar a casa, no durante la sesión.'],
    cierre: '¿Qué es lo primero que cambiaríais del equipo? Un minuto cada línea. Escucha y apunta; no contestes hoy.',
    bloques: [{ t: 'Presentación y dos normas', m: 8, d: 'En corro y de pie. Nombre, puesto y dónde se sienten mejor. Reparte petos numerados para aprenderte los nombres.' }, { id: 'b2-act-preventiva', m: 13, d: 'Dos filas de conos. Tú estás libre: mira cómo se mueven y aprende nombres.' }, { id: 'b2-rondo-r-62', m: 15, d: 'Dos o tres cuadros a la vez. Al perderla, los dos más cercanos aprietan.' }, { id: 'b2-blo-colores', m: 15, d: 'Medio campo. Un chino en la posición de cada uno y cuatro conos de color delante. Empieza andando.' }, AGUA, { id: 'b2-par-8-campo', m: 20, d: 'Partido con todos en su campo para defender. Cambia puestos cada cinco minutos y no pares el juego.' }, { t: 'Vuelta a la calma y escuchar', m: 16, d: 'Movilidad suave. Después habla dos minutos con cada línea: porteros y defensas, medios, delanteros.' }] },
  { n: 2, objetivo: 'Línea de cuatro, bloque medio y córners en contra', idea: 'Defensa en conjunto', rpe: 6, contenidos: ['media', 'fuera-juego', 'juntos', 'zona', 'papeles'],
    porque: 'Un equipo que encaja mucho mejora antes si ordena la defensa y el balón parado. Son mejoras que se ven ya en el siguiente partido.',
    charla: 'El martes nos movimos juntos. Hoy ponemos dueño a cada zona. Quien marca la línea habla: «salimos», «quietos», «atrás». Si no se oye, no vale.',
    fijate: ['Quién ordena la línea.', 'Si la defensa sube cuando el balón va hacia atrás.', 'Quién va bien de cabeza y ataca el balón en los córners.'],
    cierre: 'Cada uno dice en voz alta su sitio en el córner en contra. Quien dude, lo repite en el calentamiento del partido.',
    bloques: [{ id: 'b2-act-colores', m: 11, d: 'Los mismos colores que usarás en el bloque: repites señales sin darte cuenta.' }, { id: 'b2-def-linea', m: 19, d: 'Un grupo en cada portería. Quien no juega, saca los balones.' }, { id: 'b2-blo-franjas', m: 25, d: 'Doce chinos para tres franjas. Congela solo dos veces por serie, para enseñar la distancia.' }, AGUA, { id: 'b2-abp-zona', m: 12, d: 'Coloca a cada uno por su nombre. Los más fuertes por alto, en el primer palo y el centro.' }, { id: 'b2-abp-banda-def', m: 12, d: 'Nadie de espaldas a su par. Balón que bota, balón fuera.' }, { t: 'Vuelta a la calma', m: 8, d: 'Paseo y movilidad. Avisa a solas a quien vaya a empezar de suplente.' }] },
  { n: 3, objetivo: 'Bascular y cubrir al compañero', idea: 'Defensa en conjunto', rpe: 7, contenidos: ['bascular', 'coberturas', 'orientar', 'area'],
    porque: 'Ya saben dónde están. Ahora aprenden qué hacer cuando el balón cambia de lado o supera a uno.',
    charla: 'Si te regatean, no es culpa tuya: es que nadie estaba detrás. Hoy, cada vez que uno sale, otro le guarda la espalda.',
    fijate: ['Si el lateral del lado contrario cierra hacia dentro.', 'Quién da la cobertura sin que se la pidan.', 'Cuántos centros se defienden mirando solo el balón.'],
    cierre: '¿Cuándo salto y cuándo espero? Que lo expliquen ellos con cuatro conos en el suelo.',
    bloques: [{ id: 'b2-act-cola', m: 11, d: 'El peto en la cintura es la cola. Por parejas y luego todos contra todos.' }, { id: 'b2-due-linea', m: 11, d: 'Cuatro o cinco pasillos. De lado, cerca y sin tirarse.' }, { id: 'b2-bas-7', m: 19, d: 'Tres miniporterías: la del lado contrario obliga a cerrar.' }, AGUA, { id: 'b2-def-area', m: 19, d: 'Centros de los dos lados. Primer palo, segundo palo y frontal con dueño.' }, { id: 'b2-par-marcador', m: 20, d: 'Pon el marcador a la vista. Portería a cero en una serie vale dos.' }, { t: 'Vuelta a la calma', m: 7, d: 'Movilidad y dos preguntas.' }] },
  { n: 4, objetivo: 'Qué hacer al perderla', idea: 'Transición defensiva', rpe: 7, contenidos: ['cinco', 'frenar', 'replegar', 'centro-antes', 'mixta'],
    porque: 'Con las distancias aprendidas, apretar al perderla ya no rompe al equipo.',
    charla: 'Al perderla solo hay dos respuestas. Si estamos cerca, «¡vamos!» y muerden dos. Si no, «¡atrás!» y corremos todos. Lo que no vale es quedarse a protestar.',
    fijate: ['Cuánto tarda el primero en reaccionar.', 'Quién baja la cabeza después de fallar.', 'Si protegen el centro antes que la banda.'],
    cierre: 'Una palabra para la reacción que queremos en el partido. La eligen ellos y la usas tú.',
    bloques: [{ id: 'b2-act-cola', m: 9, d: 'Corto y a tope de atención.' }, { id: 'b2-rondo-r-63', m: 15, d: 'Tres cuadros si hay gente. Quien la pierde, aprieta con el de al lado.' }, { id: 'b2-trd-dos', m: 22, d: 'Seis picas marcan la línea de repliegue. Las dos primeras series, gritas tú; después, ellos.' }, AGUA, { id: 'b2-trd-vuelta', m: 17, d: 'Pausas completas: quieres carreras de verdad, no trote.' }, { id: 'b2-abp-mixta', m: 12, d: 'Tres guardan zona y el resto va con su par.' }, { t: 'Vuelta a la calma', m: 12, d: 'Movilidad y charla corta con dos jugadores que hayan jugado poco.' }] },
  { n: 5, objetivo: 'Hombre a hombre: duelo y cambio de marca', idea: 'Hombre a hombre', rpe: 7, contenidos: ['uno', 'orientar', 'permutas', 'coberturas'],
    porque: 'La marca al hombre se apoya en lo anterior: si alguien falla, ya saben cubrirle.',
    charla: 'Hoy cada uno tiene el suyo. Responsable no es estar pegado: es estar entre él y la portería, viendo a los dos. Y si te lo llevas o me lo das, se dice.',
    fijate: ['Quién disfruta el duelo y quién lo evita.', 'Quién se va al suelo demasiado pronto.', 'Si hablan antes de cambiar de marca.'],
    cierre: '¿Cuándo es mejor soltar a tu hombre? Busca tres ejemplos de la tarde.',
    bloques: [{ id: 'b2-hh-sombra', m: 11, d: 'Ocho chinos repartidos. Parejas de velocidad parecida.' }, { id: 'b2-hh-girar', m: 14, d: 'Cinco o seis campos pequeños. Uno pasa, uno ataca, uno defiende.' }, { id: 'b2-hh-asignado', m: 19, d: 'Petos con número: el 4 marca al 4. Cambia parejas en cada serie.' }, AGUA, { id: 'b2-hh-cambio', m: 15, d: 'Chinos de dos colores para tres pasillos. Sin voz no vale el robo.' }, { id: 'b2-par-8-libre', m: 20, d: 'Partido libre. Mira si aparece lo entrenado sin que lo pidas.' }, { t: 'Vuelta a la calma', m: 8, d: 'Movilidad. Hoy hubo muchos frenazos: alarga este rato si lo piden.' }] },
  { n: 6, objetivo: 'Apretar al hombre sin quedar vendidos', idea: 'Hombre a hombre', rpe: 6, contenidos: ['alta', 'senales', 'coberturas', 'uno', 'papeles'],
    porque: 'Ir al hombre en todo el campo es arriesgado. Aprenden a hacerlo en momentos concretos y con uno libre detrás.',
    charla: 'Vamos a por su saque de puerta, todos a la vez y con uno libre atrás. El libre manda: si él no lo ve claro, no saltamos.',
    fijate: ['Si llegan cuando llega el balón.', 'Quién sirve para seguir al mejor del rival sin perder la cabeza.', 'Qué queda vacío cuando uno persigue.'],
    cierre: 'Repasa la señal para saltar y quién es el libre. Que lo cuente el portero.',
    bloques: [{ id: 'b2-act-y', m: 11, d: 'Pases con intención. Dos grupos para que no haya cola.' }, { id: 'b2-hh-meta', m: 19, d: 'Medio campo. Una línea de chinos marca hasta dónde sube el libre.' }, AGUA, { id: 'b2-hh-mixta', m: 22, d: 'Un peto de otro color para el jugador clave de cada equipo.' }, { id: 'b2-abp-primer', m: 12, d: 'Vuestro córner principal. Una señal y cinco repeticiones buenas.' }, { id: 'b2-abp-falta-ind', m: 12, d: 'Falta lateral. Define quién se queda atrás: dos siempre.' }, { t: 'Vuelta a la calma', m: 11, d: 'Movilidad y lectura del plan del partido en tres frases.' }] },
  { n: 7, objetivo: 'Robar y salir con sentido', idea: 'Transición ofensiva', rpe: 7, contenidos: ['seguro', 'contra', 'abrirse', 'espalda'],
    porque: 'Ya robáis más. Toca aprovecharlo: primer pase fuera del lío y tres corriendo por delante.',
    charla: 'El robo no acaba cuando la tocas, acaba cuando das el primer pase bien. Levanta la cabeza, sácala del lío y tres corren.',
    fijate: ['Quién mira antes de robar.', 'Quién corre sin balón aunque no se la den.', 'Quién decide bien: correr o conservar.'],
    cierre: '¿Cuándo corremos y cuándo paramos? Dibuja un campo con conos y que lo marquen.',
    bloques: [{ id: 'b2-act-puertas', m: 11, d: 'Las puertas de color ya montadas sirven para lo siguiente.' }, { id: 'b2-tro-puertas', m: 15, d: 'Canta un color cuando roben: esa puerta vale tres.' }, { id: 'b2-tro-llegadas', m: 17, d: 'Tres carriles de chinos, uno por jugador. Ocho segundos contados en alto.' }, AGUA, { id: 'b2-fin-ola43', m: 14, d: 'Que no espere nadie: dos filas de salida y vuelta por fuera.' }, { id: 'b2-par-marcador', m: 20, d: 'Gol en los diez segundos tras robar, tres puntos.' }, { t: 'Vuelta a la calma', m: 10, d: 'Movilidad y dos preguntas.' }] },
  { n: 8, objetivo: 'Todo junto y a competir', idea: 'Las cuatro ideas', rpe: 6, contenidos: ['juntos', 'cinco', 'contra', 'senales', 'papeles'],
    porque: 'Cierra el primer mes: compruebas qué ha quedado y decides las cuatro semanas siguientes.',
    charla: 'Hace un mes no nos conocíamos. Hoy no explico: jugáis y yo miro. Las cuatro cosas ya las sabéis; decidme vosotros cuáles son.',
    fijate: ['Cuál de las cuatro ideas sale sola.', 'Cuál desaparece con el cansancio.', 'Qué once te da más equilibrio ahora que los conoces.'],
    cierre: 'Cada línea puntúa del uno al cinco las cuatro ideas. Compara su nota con la tuya y elige qué repetís.',
    bloques: [{ id: 'b2-act-preventiva', m: 13, d: 'La misma del primer día. Que la dirija un capitán.' }, { id: 'b2-rondo-r-82', m: 15, d: 'Dos cuadros. Cuenta cuántas recuperáis en cinco segundos.' }, { id: 'b2-par-marcador', m: 20, d: 'Un punto por cada idea que veas bien hecha.' }, AGUA, { id: 'b2-pre-8', m: 22, d: 'Equipo probable contra el resto, con cambios a mitad.' }, { t: 'Vuestros córners y faltas', m: 10, d: 'Uno a favor y uno en contra, sin parar a explicar.' }, { t: 'Revisión y calma', m: 7, d: 'Movilidad mientras cada línea pone su nota.' }] },
];
/** Lo que conviene saber antes de empezar. */
export const CRITERIO = ['Primero juntos, después al hombre. Sin coberturas, un duelo perdido es una ocasión.', 'Pocas cosas y repetidas. El once y el sistema, cuanto más estables, mejor.', 'Busca mejoras que se noten pronto: reacción al perderla, córners en contra y distancias.', 'Cambiar de entrenador no arregla nada por sí solo. Mide el progreso en conductas, no solo en puntos.'];
