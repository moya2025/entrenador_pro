// Biblioteca: licencias, preparación física, psicología, juego, entrevistas y documentos.
// Textos propios. Cada dato con fuente lleva su enlace.

export interface Enlace { t: string; u: string }
export interface Ficha { id: string; t: string; idea: string; puntos: string[]; ojo?: string; fuentes: Enlace[] }

const U = {
  c: 'https://www.uefa.com/news-media/news/0268-11f19e6613bf-0114eb62de91-1000/',
  b: 'https://www.uefa.com/insideuefa/news/0267-11ed7b4c1e13-63896dc6efc2-1000--course-details-the-uefa-b-diploma/',
  a: 'https://www.uefa.com/news-media/news/0268-11f192cd8eb3-d578eae2f8d2-1000/',
  pro: 'https://www.uefa.com/insideuefa/news/0268-11f1908f8de9-9feac6d280b8-1000/',
  todas: 'https://uefa.com/development/coaches/uefa-coaching-licences/',
};

export const LICENCIAS = [
  { id: 'C', t: 'UEFA C', para: 'Fútbol base y aficionado', uefa: 60, rfef: 250, acceso: '16 años, según las convocatorias RFEF consultadas.',
    domina: ['Sesiones divertidas en las que todos juegan.', 'Técnica básica y comprensión del juego.', 'Un clima positivo y seguro.', 'Protección de menores y primeros auxilios.', 'El partido como herramienta para aprender.'],
    practica: ['Dirige ocho tareas y valora cada una.', 'Observa a un jugador durante un mes.', 'Prepara la reunión de familias.', 'Explica cada tarea en menos de un minuto.'],
    fuentes: [{ t: 'UEFA: diploma C', u: U.c }, { t: 'RFEF: convocatoria UEFA C', u: 'https://rfef.isquad.es/documentos/istudy/convocatorias/3916_convocatoria.pdf' }] },
  { id: 'B', t: 'UEFA B', para: 'De juveniles a aficionado sénior', uefa: 120, rfef: 450, acceso: 'Licencia C en vigor y 6 meses de experiencia.',
    domina: ['Adaptar el entrenamiento a la edad y al nivel.', 'Un modelo de juego sencillo y coherente.', 'Unir la semana con el partido.', 'Analizar tu equipo y corregir.', 'Trabajo por puestos y por líneas.'],
    practica: ['Planifica un mes entero con un hilo común.', 'Graba una sesión y cuenta cuánto hablas tú.', 'Diseña la misma tarea para 12, 16 y 20 jugadores.', 'Prepara y revisa un plan de partido.'],
    fuentes: [{ t: 'UEFA: diploma B', u: U.b }, { t: 'RFEF: convocatoria UEFA B', u: 'https://rfef.isquad.es/documentos/istudy/convocatorias/3980_convocatoria.pdf' }] },
  { id: 'A', t: 'UEFA A', para: 'Máximo nivel aficionado', uefa: 180, rfef: 750, acceso: 'Licencia B en vigor y un año de experiencia en fútbol 11.',
    domina: ['Preparar el partido contra un rival concreto.', 'Dirigir un cuerpo técnico.', 'Desarrollo individual dentro del colectivo.', 'Carga, fatiga y recuperación.', 'Rendir cuentas ante el club.'],
    practica: ['Haz un informe de rival y conviértelo en tres tareas.', 'Reparte funciones y evalúa a tu equipo de trabajo.', 'Sigue la carga de la plantilla ocho semanas.', 'Defiende tu plan ante el coordinador.'],
    fuentes: [{ t: 'UEFA: diploma A', u: U.a }, { t: 'FCF: convocatoria UEFA A', u: 'https://files.fcf.cat/formacio/docs/Convocatoria_Entrenador_futbol_UEFA_A.pdf' }] },
  { id: 'Pro', t: 'UEFA Pro', para: 'Fútbol profesional', uefa: 360, rfef: 0, acceso: 'Licencia A en vigor y experiencia posterior.',
    domina: ['Liderar una cultura de alto rendimiento.', 'La política técnica del club y el largo plazo.', 'Trabajar con especialistas: análisis, medicina, datos.', 'Gestionar presión, medios y crisis.', 'Crear planes de partido en equipo.'],
    practica: ['Escribe tu filosofía en una página.', 'Simula una rueda de prensa tras una derrota.', 'Visita otro club y compara métodos.', 'Diseña la temporada con picos de carga y descanso.'],
    fuentes: [{ t: 'UEFA: diploma Pro', u: U.pro }, { t: 'UEFA: temario Pro 2020', u: 'https://editorial.uefa.com/resources/0267-11ea4a73c70c-394e8502245f-1000/uefa_pro_diploma_2020_en.pdf' }] },
];
export const FUENTE_LICENCIAS: Enlace = { t: 'UEFA: todas las licencias', u: U.todas };

export const FISICO: Ficha[] = [
  { id: 'fi-11', t: 'Activación que previene lesiones', idea: 'Un calentamiento fijo de carrera, fuerza y equilibrio, dos o más días por semana.',
    puntos: ['Más de 14 años: programa FIFA 11+. Más pequeños: 11+ Kids.', 'En niños, 11+ Kids redujo casi a la mitad el riesgo de lesión frente al calentamiento habitual.', 'Funciona si se hace siempre: regístralo.', 'Corrige la rodilla: alineada con el pie al caer y al frenar.'],
    ojo: 'Aprende los ejercicios en el material oficial antes de dirigirlos.',
    fuentes: [{ t: 'Metaanálisis 11+ Kids (2022)', u: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9566496/' }, { t: 'Revisión 11+ Kids (2024)', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11264619' }] },
  { id: 'fi-fuerza', t: 'Fuerza en jóvenes', idea: 'Bien enseñada y supervisada, la fuerza es segura y mejora el rendimiento.',
    puntos: ['Primero técnica con el peso del cuerpo; después, carga.', 'Lo habitual es recomendar dos días por semana. En canteranos, uno también dio mejoras.', 'Base: sentadilla, zancada, puente de glúteo, plancha, empuje y tracción.', 'De 2 a 3 series cortas, con buena ejecución y sin llegar al fallo.', 'Niños: juegos de empujar, trepar, saltar y transportar.'],
    ojo: 'Con cargas externas hace falta un profesional cualificado. Dolor, se para.',
    fuentes: [{ t: 'Consenso internacional (2014)', u: 'https://pubmed.ncbi.nlm.nih.gov/24055781/' }, { t: 'Revisión de metaanálisis (2020)', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7575465' }, { t: 'Tesis en academias (Essex, 2024)', u: 'https://repository.essex.ac.uk/41522/1/sb16560%20PhD%20Thesis.pdf' }] },
  { id: 'fi-velocidad', t: 'Velocidad', idea: 'Pocas repeticiones, al máximo y muy descansados.',
    puntos: ['Al principio de la sesión, después de activar.', 'De 4 a 8 carreras de 10 a 30 metros.', 'Descansa cerca de un minuto por cada 10 metros.', 'Con estímulo de juego: reaccionar, perseguir, llegar a un balón.', 'Si bajan la velocidad, se acabó el bloque.'],
    ojo: 'Cifras orientativas de uso común; ajústalas a tu grupo.', fuentes: [] },
  { id: 'fi-resistencia', t: 'Resistencia con balón', idea: 'El espacio y el número de jugadores deciden el esfuerzo.',
    puntos: ['Menos espacio: más frenadas y cambios de dirección.', 'Más espacio: más carrera rápida.', 'En juveniles de élite, unos 158 m² por jugador reproducen la distancia del partido, y unos 212 el esprint.', 'Series de 3 a 6 minutos con pausas activas.'],
    fuentes: [{ t: 'Espacio por jugador en juveniles', u: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9331353/' }] },
  { id: 'fi-semana', t: 'Ordenar la semana', idea: 'Lo más exigente, lejos del partido; lo más ligero, el día antes.',
    puntos: ['Tres días: el primero, duelos y fuerza; el segundo, espacios amplios; el tercero, velocidad y balón parado.', 'Dos días: uno exigente y otro de ajuste.', 'Quien no jugó compensa; quien jugó todo recupera.', 'Esfuerzo percibido por minutos da la carga de la sesión.'],
    ojo: 'No copies la semana de un equipo profesional si entrenas dos tardes.',
    fuentes: [{ t: 'Academias francesas (2023)', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10286623' }, { t: 'Esfuerzo percibido de la sesión', u: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5673663/' }] },
  { id: 'fi-crecer', t: 'El estirón', idea: 'Dos chicos de 14 años pueden tener cuerpos con años de diferencia.',
    puntos: ['En el estirón es normal perder coordinación: paciencia.', 'Reduce saltos y cambios bruscos si aparecen molestias.', 'No descartes al que madura tarde.', 'Mide la talla cada tres meses, con permiso de la familia.'],
    ojo: 'Dolor en talón o rodilla que se repite: que lo valore un profesional.',
    fuentes: [{ t: 'Fuerza y maduración (2020)', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7441088' }] },
  { id: 'fi-cabeza', t: 'Golpe en la cabeza', idea: 'Ante la duda, fuera. No vuelve ese día.',
    puntos: ['Sospecha si está aturdido, mareado, confuso, con dolor de cabeza, náuseas o problemas de equilibrio.', 'Llama al 112 si pierde el conocimiento, vomita, convulsiona, le duele el cuello, ve doble, tiene hormigueo o empeora.', 'No le dejes solo ni que vuelva a casa por su cuenta.', 'Avisa a la familia siempre.', 'Regresa cuando lo autorice un profesional sanitario.'],
    ojo: 'Reconocer no es diagnosticar. Tu trabajo es retirarle y pedir ayuda.',
    fuentes: [{ t: 'Guía para entrenadores (Canadá)', u: 'https://www.coach.ca/sites/default/files/documents/2024-09/poster-2-recognizing-a-potential-concussion.pdf' }, { t: 'Reconocer y retirar (2026)', u: 'https://www.buffalo.edu/news/releases/2026/01/Concussion-guidelines-parents-coaches.html' }] },
  { id: 'fi-calor', t: 'Calor, agua y tormenta', idea: 'La sesión se cambia; la salud no se negocia.',
    puntos: ['Pausas de agua y sombra más frecuentes con calor.', 'Confusión, piel muy caliente o desmayo: enfría y llama al 112.', 'Con tormenta eléctrica, todos a un edificio o a los coches.', 'Localiza el desfibrilador antes de empezar.'], fuentes: [] },
];

export const RUTINAS: { id: string; t: string; min: number; para: string; pasos: string[] }[] = [
  { id: 'r-fuerza', t: 'Fuerza base sin material', min: 15, para: 'Desde 12 años', pasos: ['Sentadilla con pausa abajo: 2 × 8', 'Zancada hacia atrás: 2 × 6 por pierna', 'Puente de glúteo: 2 × 10', 'Plancha: 2 × 20 segundos', 'Flexiones, con rodillas si hace falta: 2 × 6', 'Equilibrio a una pierna pasando balón: 2 × 30 segundos'] },
  { id: 'r-velocidad', t: 'Velocidad con reacción', min: 12, para: 'Desde 10 años', pasos: ['Técnica de carrera jugando: 2 minutos', 'Salida a una señal de color, 10 metros: 4 repeticiones', 'Persecución por parejas, 15 metros: 4 repeticiones', 'Carrera curva hacia un balón y finalización: 3 repeticiones', 'Descanso completo entre carreras'] },
  { id: 'r-animal', t: 'Circuito de aventuras', min: 10, para: 'Hasta 10 años', pasos: ['Andar como oso y como cangrejo', 'Saltar aros sin que «moje el río»', 'Llevar un balón entre dos', 'Tirar de una cuerda por equipos', 'Pilla-pilla con zona de salvación'] },
  { id: 'r-calma', t: 'Vuelta a la calma', min: 8, para: 'Todas las edades', pasos: ['Dos minutos de paseo con balón', 'Respiración: soltar el aire más despacio que cogerlo, 1 minuto', 'Movilidad de cadera y tobillo', 'Dos preguntas al grupo', 'Cada uno dice su esfuerzo de 1 a 10'] },
  { id: 'r-post', t: 'Día después del partido', min: 20, para: 'Desde 14 años', pasos: ['Carrera suave o bici: 8 minutos', 'Movilidad: 5 minutos', 'Rondo sin entradas: 5 minutos', 'Quien jugó poco hace un partido reducido aparte'] },
];

export const PSICO: Ficha[] = [
  { id: 'ps-5c', t: 'Las cinco C', idea: 'Compromiso, comunicación, concentración, control y confianza: cinco cosas que se ven y se entrenan.',
    puntos: ['Elige una C cada tres semanas.', 'Decide qué conducta quieres ver y refuérzala cuando ocurra.', 'Pregunta al jugador cuál quiere mejorar.', 'Anota lo que hace, no cómo «es».'],
    fuentes: [{ t: 'Universidad de Loughborough', u: 'https://lboro.ac.uk/research/spotlights/the-5c' }, { t: 'Explicado para jóvenes', u: 'https://kids.frontiersin.org/articles/10.3389/frym.2022.753333' }] },
  { id: 'ps-motivar', t: 'Qué motiva de verdad', idea: 'Sentirse capaz, poder decidir y formar parte del grupo.',
    puntos: ['Da opciones: que elijan una regla o el reto.', 'Explica el porqué de cada tarea.', 'Muestra que te importan aunque jueguen mal.', 'Evita controlar con miedo, culpa o premios.'],
    fuentes: [{ t: 'Programa en fútbol base de varios países', u: 'https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2026.1563931/full' }, { t: 'Apoyo a la autonomía y bienestar', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5986906' }] },
  { id: 'ps-error', t: 'Responder al error', idea: 'Después de fallar es cuando más te necesitan.',
    puntos: ['Anima de inmediato.', 'Si ya sabe corregirlo, basta con animar.', 'Si no, una indicación breve y en positivo.', 'Nunca ironía ni castigo físico.'],
    fuentes: [{ t: 'Guía de Smith y Smoll', u: 'https://courses.washington.edu/smartpsy/coachingguidelines.htm' }] },
  { id: 'ps-descanso', t: 'El descanso', idea: 'Entre uno y tres minutos de mensaje, cuando ya se han calmado.',
    puntos: ['Al llegar no te escuchan: agua y aire primero.', 'Los jugadores quieren soluciones; el entrenador tiende a repasar fallos.', 'Perdiendo se habla de más. Prepáralo antes.', 'El discurso emotivo se gasta si se repite.'],
    fuentes: [{ t: 'Emery, Nuno y la investigación (Sky Sports)', u: 'https://www.skysports.com/football/news/11661/13472228/unai-emery-and-nuno-espirito-santo-explain-secrets-of-the-team-talk' }, { t: 'El descanso en la cantera de LaLiga (2022)', u: 'https://clok.uclan.ac.uk/44936/' }] },
  { id: 'ps-nervios', t: 'Nervios antes de competir', idea: 'No hay que quitarlos: hay que darles una tarea.',
    puntos: ['Rutina fija: misma entrada en calor, misma palabra.', 'Respirar soltando el aire más despacio de lo que se coge.', 'Una sola tarea para los primeros cinco minutos.', 'Pregunta «¿qué vas a hacer?» y no «¿estás nervioso?».'], fuentes: [] },
  { id: 'ps-familia', t: 'Qué quieren los chicos de sus padres', idea: 'Ánimo, buen tono y silencio táctico.',
    puntos: ['Antes: ayuda práctica y tranquilidad, sin presión por ganar.', 'Durante: animar tras el fallo; no discutir ni dar órdenes.', 'Después: valorar esfuerzo y actitud, cuando él esté listo para hablar.'],
    fuentes: [{ t: 'Universidad Estatal de Utah', u: 'https://youthsportparenteducation.usu.edu/parent-modules/sideline-behavior' }] },
  { id: 'ps-limite', t: 'Hasta dónde llegas tú', idea: 'Observas, escuchas y derivas. No diagnosticas.',
    puntos: ['Habla con la familia si notas cambios de ánimo, sueño o aislamiento que duran.', 'Pide al club el contacto de un psicólogo deportivo.', 'Ante violencia o riesgo, delegado de protección y 112.', 'No apuntes diagnósticos en la ficha.'], fuentes: [] },
];

export const JUEGO: Ficha[] = [
  { id: 'ju-bloque', t: 'Defender juntos: el bloque', idea: 'Proteger el centro, moverse a la vez y saltar solo con una señal.',
    puntos: ['Primero el centro: que el camino fácil sea la banda.', 'El más cercano sale; los de al lado cubren y el lado contrario cierra.', 'Señales para saltar: control malo, pase atrás o rival mirando a su portería.', 'Si uno sale solo, no es presión: es un hueco.', 'Practícalo primero sin rival, con conos de colores, y luego en 6 contra 6 y 8 contra 8.'], ojo: 'La paciencia también defiende. No hay que robar en cada pase.',
    fuentes: [{ t: 'FIFA: cerrar el centro en 1-4-4-2, sub-19 del NEC', u: 'https://www.fifatrainingcentre.com/en/practice/elite-sessions/clubs-and-academies/dutch-academies/nec-nijmegen-u19-denying-central-progression-in-a-4-4-2-versus-a-4-3-3.php' }, { t: 'FIFA: bases del bloque medio, S. Chiba', u: 'https://www.fifatrainingcentre.com/en/practice/elite-sessions/out-of-possession/chiba_said-defending-in-a-mid-block.php' }] },
  { id: 'ju-hombre', t: 'Hombre a hombre o en zona', idea: 'El hombre da claridad y duelo. La zona da ayudas. Casi todos los equipos mezclan.',
    puntos: ['A favor del hombre: cada uno sabe a quién tiene, y el rival juega incómodo.', 'En contra: un fallo deja una ocasión y el rival te mueve donde quiere.', 'Mezcla sencilla: zona en el bloque y al hombre cuando el rival entra en la tuya.', 'Al hombre en todo el campo, solo en momentos concretos y con un jugador libre detrás.', 'Mixta: uno sigue a su mejor jugador y el resto guarda su sitio.', 'Seguir o entregar la marca se decide con la voz: «¡mío!» o «¡tuyo!».'], ojo: 'Si acabas de coger al equipo, enseña antes las coberturas.',
    fuentes: [{ t: 'Manual juvenil de CONMEBOL', u: 'https://www.conmebol.com/wp-content/uploads/2022/01/Manual-Juvenil-Esp.pdf' }] },
  { id: 'ju-tr-def', t: 'Transición defensiva: apretar o volver', idea: 'Solo hay dos respuestas al perderla, y todos dan la misma.',
    puntos: ['Con dos cerca del balón: apretar enseguida para que no levante la cabeza.', 'Si están lejos: correr hacia nuestra portería por el centro y colocarse.', 'El primero frena, no se tira.', 'Una palabra para cada respuesta y que la griten ellos.', 'En la tarea, cuenta los segundos en alto.'], ojo: 'Protestar o lamentarse cuesta tres segundos.',
    fuentes: [{ t: 'FIFA: recuperar la forma, A. Idrissi', u: 'https://www.fifatrainingcentre.com/en/practice/elite-sessions/transition-to-defending/defensive-transitions.php' }, { t: 'FIFA: presión tras pérdida', u: 'https://www.fifatrainingcentre.com/en/practice/elite-sessions/transition-to-defending/counter-pressing.php' }] },
  { id: 'ju-tr-of', t: 'Transición ofensiva: robar y salir', idea: 'Sacarla de donde se robó y llenar tres carriles antes de que se ordenen.',
    puntos: ['Mirar antes de robar.', 'Primer pase lejos de la presión.', 'Uno por dentro con balón y dos por fuera, por delante.', 'Ocho o diez segundos para acabar; si no hay ventaja, conservar.', 'Dos se quedan siempre guardando.'],
    fuentes: [{ t: 'FIFA: transición al ataque', u: 'https://fifatrainingcentre.com/en/practice/elite-sessions/transition-to-attacking/transition-into-attack.php' }, { t: 'Manual juvenil de CONMEBOL', u: 'https://www.conmebol.com/wp-content/uploads/2022/01/Manual-Juvenil-Esp.pdf' }] },
  { id: 'ju-mitad', t: 'Coger un equipo a mitad de temporada', idea: 'Escuchar, ordenar y mejorar pocas cosas que se noten pronto.',
    puntos: ['Primera semana: nombres, dos normas y una idea defensiva.', 'Todos empiezan de cero, y se nota en el reparto de minutos.', 'Sistema sencillo y estable: dos líneas de cuatro es lo más rápido de enseñar.', 'Balón parado en contra desde el segundo entrenamiento.', 'Habla con el anterior entrenador para tener hechos, no etiquetas.', 'Mide conductas: distancia entre líneas, reacción al perderla, goles a balón parado.'], ojo: 'Los resultados suelen moverse poco y por poco tiempo con el simple cambio. Lo que dura es el trabajo.', fuentes: [] },
  { id: 'ju-material', t: 'Usar bien conos, petos y marcadores', idea: 'El material enseña cuando marca una decisión, no cuando decora.',
    puntos: ['Color igual a decisión: una puerta, un lado, un compañero.', 'Marcadores planos donde se corre y conos donde hace falta ver de lejos.', 'Tercer color de peto para comodines o para el jugador clave.', 'Un marcador a la vista cambia la intensidad.', 'Monta el campo de la tarea siguiente al lado, no en el agua.'], fuentes: [] },
  { id: 'ju-arbitro', t: 'Reglas de trato con el árbitro', idea: 'Una voz por equipo y respeto desde el banquillo.',
    puntos: ['Con la norma de «solo el capitán», un único jugador puede acercarse.', 'El resto queda a 4 metros como mínimo.', 'Es opcional para cada competición y será obligatoria desde el 1 de julio de 2027.', 'Si no se identifica a quien falta desde el banquillo, la tarjeta es para el entrenador principal.'],
    fuentes: [{ t: 'IFAB: solo el capitán', u: 'https://theifab.com/laws/latest/only-the-captain' }, { t: 'Regla 5, 2026/27', u: 'https://www.thefa.com/-/media/files/thefaportal/governance-docs/laws-of-the-game/2026-27/law-5---the-referee.ashx' }] },
  { id: 'ju-fases', t: 'Un idioma común para el juego', idea: 'Inicio, progresión, último tercio y contraataque; bloque alto, medio y bajo.',
    puntos: ['Elige tus palabras y escríbelas.', 'Todo el cuerpo técnico usa las mismas.', 'Los jugadores las repiten en la charla.'],
    fuentes: [{ t: 'Lenguaje del fútbol de FIFA', u: 'https://fifatrainingcentre.com/en/game/performance-analysis/football-language-analysis/the-fifa-football-language.php' }] },
  { id: 'ju-posicion', t: 'Juego de posición', idea: 'Ocupar bien el espacio para que siempre haya un jugador libre.',
    puntos: ['Amplitud, profundidad y apoyos entre líneas.', 'Atraer a un lado para acabar en el otro.', 'Tercer hombre: pasar a quien puede devolver de cara.', 'Tarea tipo: rondo con apoyos fijos y salida por puertas.'], fuentes: [] },
  { id: 'ju-relacional', t: 'Juego relacional', idea: 'Juntarse cerca del balón y crear ventajas con paredes y movilidad.',
    puntos: ['Más libertad de posición.', 'Muchos apoyos cortos y diagonales.', 'Riesgo: quedar desprotegido al perder.', 'Tarea tipo: posesión con densidad y cambio de lado tras pared.'], fuentes: [] },
  { id: 'ju-presion', t: 'Presión y tras pérdida', idea: 'Recuperar pronto o frenar y ordenarse.',
    puntos: ['Señales para saltar: mal control, pase atrás, rival de espaldas.', 'El primero orienta y los demás cierran.', 'Si no se roba en unos segundos, se repliega.', 'Tarea tipo: puntos por robo en cinco segundos.'], fuentes: [] },
  { id: 'ju-bajo', t: 'Bloque bajo y salida', idea: 'Proteger el centro y el área, y salir con pocos toques.',
    puntos: ['Distancias cortas entre líneas.', 'Dejar jugar por fuera y defender el centro.', 'Dos referencias preparadas para salir.', 'Tarea tipo: ocho contra ocho con ataque a dos porterías pequeñas.'], fuentes: [] },
  { id: 'ju-directo', t: 'Juego directo', idea: 'Saltar líneas y ganar la segunda jugada.',
    puntos: ['Envío a una zona, no a cualquier parte.', 'Tres jugadores cerca de la caída.', 'Atacar rápido tras ganarla.', 'Tarea tipo: envío, caída y finalización en ocho segundos.'], fuentes: [] },
];

const LID = 'https://www.uefa.com/news-media/news/0291-1bec194a7b15-2b525a53f8c6-1000--top-managers-share-their-coaching-advice-for-grassroots-le';
const SAB = 'https://www.uefa.com/news-media/news/02a3-202f2239bf88-dde6ece3f1ee-1000--wisdom-from-the-top-advice-every-young-coach-should-hear-fro';
const DOS = 'https://www.uefa.com/news-media/news/0250-0f8e6abbc070-0bc4b1630d0d-1000--the-dos-and-don-ts-of-coaching/';
const SKY = 'https://www.skysports.com/football/news/11661/13472228/unai-emery-and-nuno-espirito-santo-explain-secrets-of-the-team-talk';

// Ideas resumidas con palabras propias a partir de entrevistas públicas. No son citas literales.
export const ENTREVISTAS: { quien: string; rol: string; tema: string; idea: string; campo: string; f: Enlace }[] = [
  { quien: 'Ole Gunnar Solskjær', rol: 'Exentrenador del Manchester United', tema: 'Comunicación', idea: 'La relación con el jugador se construye hablando claro y de uno en uno.', campo: 'Habla dos minutos a solas con tres jugadores distintos cada semana.', f: { t: 'UEFA', u: LID } },
  { quien: 'Joachim Löw', rol: 'Exseleccionador de Alemania', tema: 'Empatía', idea: 'Entender cómo piensa y siente cada uno, con una idea de juego clara que dé confianza.', campo: 'Explica tu idea en tres frases y pide a un jugador que la repita.', f: { t: 'UEFA', u: LID } },
  { quien: 'Lee Carsley', rol: 'Fue seleccionador interino de Inglaterra', tema: 'Preguntar', idea: 'Escuchar más y hacer buenas preguntas: quieren participar en su desarrollo.', campo: 'Hoy, dos preguntas por cada instrucción.', f: { t: 'UEFA', u: LID } },
  { quien: 'Fabio Capello', rol: 'Campeón de Europa como entrenador', tema: 'Formación', idea: 'Con jóvenes, cercanía y mucha técnica.', campo: 'Diez minutos de técnica con oposición en cada sesión.', f: { t: 'UEFA', u: LID } },
  { quien: 'Michael O’Neill', rol: 'Seleccionador de Irlanda del Norte', tema: 'Ambiente', idea: 'Puedes ser su primer entrenador: un entorno amable les hace aprender y disfrutar.', campo: 'Saluda a cada jugador por su nombre al llegar.', f: { t: 'UEFA', u: LID } },
  { quien: 'Jon Dahl Tomasson', rol: 'Fue seleccionador de Suecia', tema: 'Actitud', idea: 'Lo que más pesa es la pasión por ayudar a mejorar y construir algo juntos.', campo: 'Cuenta al grupo por qué entrenas.', f: { t: 'UEFA', u: LID } },
  { quien: 'Ange Postecoglou', rol: 'Ganó la Europa League con el Tottenham', tema: 'Confianza', idea: 'Seguir aprendiendo, escuchar más que hablar y ser coherente. Primero confían en la persona.', campo: 'Cumple una promesa pequeña esta semana.', f: { t: 'UEFA', u: SAB } },
  { quien: 'Pia Sundhage', rol: 'Seleccionadora femenina', tema: 'Trato', idea: 'Humildad, hechos que respalden las palabras y un trato distinto para personas distintas.', campo: 'Apunta cómo prefiere que le corrijan cada jugador.', f: { t: 'UEFA', u: SAB } },
  { quien: 'Sean Dyche', rol: '350 partidos como entrenador en la Premier League', tema: 'Cultura', idea: 'La cultura del grupo va antes que la táctica, y las reuniones deben ser cortas y visuales.', campo: 'Baja tu charla a cinco minutos y usa un dibujo.', f: { t: 'UEFA', u: SAB } },
  { quien: 'Sabrina Wittmann', rol: 'Entrenadora del Ingolstadt', tema: 'Autenticidad', idea: 'No copies sin adaptar. Bajo presión, sigue siendo tú y explica el porqué.', campo: 'Antes de cada tarea, di para qué sirve el domingo.', f: { t: 'UEFA', u: SAB } },
  { quien: 'David Moyes', rol: 'Entrenador en la Premier League', tema: 'Honestidad', idea: 'El respeto se gana con hechos y diciendo la verdad, aunque no guste. Y hay que saber desconectar.', campo: 'Da hoy la mala noticia que estás aplazando.', f: { t: 'UEFA', u: DOS } },
  { quien: 'Howard Wilkinson', rol: 'Formador de entrenadores', tema: 'Liderazgo', idea: 'La confianza se construye poco a poco, no la da un título. Trata a la persona, no al puesto.', campo: 'Pregunta a un jugador por algo que no sea fútbol.', f: { t: 'UEFA', u: DOS } },
  { quien: 'Dany Ryser', rol: 'Campeón del mundo sub-17 con Suiza', tema: 'Autoconocimiento', idea: 'Conoce tus valores y tus límites, y que la emoción no decida por ti.', campo: 'Escribe qué haces cuando te enfadas y qué harás en su lugar.', f: { t: 'UEFA', u: DOS } },
  { quien: 'Unai Emery', rol: 'Entrenador del Aston Villa', tema: 'Descanso', idea: 'Mensajes cortos, tácticos o emotivos, después de dejarles unos minutos.', campo: 'Prepara una tarjeta con dos ideas antes del descanso.', f: { t: 'Sky Sports', u: SKY } },
  { quien: 'Nuno Espírito Santo', rol: 'Entrenador en la Premier League', tema: 'Descanso', idea: 'Llegan agotados: primero silencio y recuperación. El descanso ajusta, no arregla lo que no se preparó.', campo: 'Un minuto de silencio antes de hablar.', f: { t: 'Sky Sports', u: SKY } },
  { quien: 'Alejandro Soler', rol: 'Entrenador de fútbol base en Alicante', tema: 'Familias', idea: 'Trato cordial con los padres sin mezclarse, y que el jugador entienda el porqué de cada tarea.', campo: 'Comprueba si tu forma de trabajar encaja con el club antes de firmar.', f: { t: 'Fútbol Verdadero', u: 'https://www.elfutbolverdadero.com/entrevista-alejandro-soler-he-aprendido-que-hay-que-tener-una-identidad-deportiva-y-personal/' } },
];

export const DOCUMENTOS: { t: string; de: string; u: string; leido: 'leído' | 'resumen' }[] = [
  { t: 'Manual del entrenador juvenil', de: 'CONMEBOL', u: 'https://www.conmebol.com/wp-content/uploads/2022/01/Manual-Juvenil-Esp.pdf', leido: 'resumen' },
  { t: 'Sesiones de defensa: NEC Nijmegen, bloque medio y transiciones', de: 'FIFA Training Centre', u: 'https://www.fifatrainingcentre.com/en/practice/elite-sessions/clubs-and-academies/dutch-academies/nec-nijmegen-home.php', leido: 'resumen' },
  { t: 'Licencias UEFA: C, B, A y Pro', de: 'UEFA', u: U.todas, leido: 'resumen' },
  { t: 'Convenio de formación de entrenadores 2025', de: 'UEFA', u: 'https://fmf.md/cdn/docs/UEFA Coaching Convention 2025.pdf', leido: 'resumen' },
  { t: 'Temario mínimo UEFA C 2025', de: 'UEFA', u: 'https://kff.kz/kk/download/68a466d68b266', leido: 'resumen' },
  { t: 'Temario mínimo UEFA Pro 2025', de: 'UEFA', u: 'https://kff.kz/kk/download/68a467093adc1', leido: 'resumen' },
  { t: 'Convocatoria UEFA C con proyecto final', de: 'FCF y RFEF', u: 'https://files.fcf.cat/formacio/docs/Convocatoria_UEFA_C_2223_1.pdf', leido: 'leído' },
  { t: 'The Technician, revista para entrenadores', de: 'UEFA', u: 'https://www.uefa.com/news-media/news/028a-1a39d33de78b-ccf403fdb7af-1000--the-technician-annual-coaching-review', leido: 'resumen' },
  { t: 'Centro de entrenamiento: sesiones y análisis', de: 'FIFA', u: 'https://www.fifatrainingcentre.com/', leido: 'resumen' },
  { t: 'Reglas de juego 2026/27', de: 'IFAB', u: 'https://downloads.theifab.com/downloads/laws-of-the-game-202627-double-pages?l=en', leido: 'resumen' },
  { t: 'Generación de entornos seguros en el deporte', de: 'Save the Children', u: 'https://savethechildren.es/sites/default/files/2024-04/Manual%20de%20consulta%20-%20Generaci%C3%B3n%20de%20entornos%20seguros%20en%20entidades%20deportivas%20y%20de%20ocio%20y%20tiempo%20libre%20%282023%29%20CAS.pdf', leido: 'resumen' },
  { t: 'Protocolo editable de protección a la infancia', de: 'Gobierno Vasco', u: 'https://www.euskadi.eus/contenidos/documentacion/kiroleskola_publi_haur_bab_23/es_def/adjuntos/LC_Protocolo-de-proteccion-infancia_editable_CAS.pdf', leido: 'resumen' },
  { t: 'Guía de protección de datos en educación', de: 'AEPD', u: 'https://www.aepd.es/guias/guia-proteccion-datos-ambito-educativo.pdf', leido: 'resumen' },
];
