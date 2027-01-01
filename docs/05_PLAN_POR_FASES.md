# 5. Plan por fases

Cada fase deja algo que se puede usar en un entrenamiento real. No se empieza la siguiente sin tu visto bueno.

| Fase | Qué tendrás | Condición de salida |
|---|---|---|
| **0. Cimientos** | Aplicación que arranca en tu ordenador, base de datos, conexión con motores de IA, filtro de datos y modo solo local | El mismo encargo da una respuesta válida con Ollama y con un motor de nube; en solo local no hay conexiones a servicios de IA |
| **1. Equipo y tareas** | Equipo, plantilla, permisos, modelo de juego, pizarra, fichas y creador de tareas | Diseñas tres tareas para tu equipo y las imprimes |
| **2. Sesión, semana y campo** | Microciclo, sesión, modo campo en el móvil, asistencia y valoración | Diriges una sesión completa solo con el móvil, sin cobertura |
| **3. Mi curso UEFA C** | Horas, prácticas, proyecto, biblioteca y tutor | Exportas tu registro de prácticas y ves qué falta del proyecto |
| **4. Partidos y comunicación** | Calendario, convocatoria, directo, minutos, árbitros, avisos y correo | Llevas un partido desde la convocatoria hasta el correo posterior |
| **5. Jugadores** | Fichas, objetivos, 5 C, esfuerzo, disponibilidad e informes | Entregas un informe a una familia y otro interno del mismo jugador |
| **6. Vídeo y rival** | Etiquetado, clips, propuestas de IA, informe, plan y charla | Un partido tuyo analizado, con el acierto de la IA medido |
| **7. Club** | Varios equipos, permisos por rol, metodología común y vídeo avanzado | Otro entrenador lo usa sin ayuda |

**Por qué el curso va en la fase 3.** Es tu necesidad con fecha y depende de tareas y sesiones, que quedan hechas en las fases 1 y 2. Si empiezas antes, el registro de prácticas (CU-02) se adelanta a la fase 1.

## Estado a 28-12-2026 (versión 1.0)

| Fase | Estado | Falta |
|---|---|---|
| 0. Cimientos | Hecha | Motor de reserva y coste por petición |
| 1. Equipo y tareas | Hecha: modelo, pizarra completa, creador y 186 tareas | Carga desde Excel (se pega como lista) |
| 2. Sesión, semana y campo | Hecha | Notas de voz guardadas como audio |
| 3. Mi curso UEFA C | Hecha: horas, prácticas, proyecto, plazos y preguntas | Ajustarla a tu convocatoria cuando la tengas |
| 4. Partidos y comunicación | Hecha: convocatoria, directo, minutos, árbitros, avisos y correo | Probar el envío con una cuenta de Google real |
| 5. Jugadores | Hecha: seguimiento, charlas, informes | Comparar temporadas |
| 6. Vídeo y rival | Etiquetado, clips, dibujos, propuestas de IA, informe y plan | Medir el acierto de la IA. Seguimiento automático de jugadores |
| 7. Club | Varios equipos en un dispositivo y colores del club | Usuarios, permisos por persona y datos compartidos: exige servidor y contrato de datos |

### Versión 1.1 (29-12-2026)

Programa de ocho sesiones para un equipo a mitad de temporada, trece tareas nuevas de marca al hombre, bloque y transiciones, material por sesión, características y onces razonados, convocatoria con confirmaciones, gestiones, revisión semanal y compañero de voz en todas las pantallas. 106 pruebas de cálculo y recorrido en cinco tamaños de pantalla.

### Versión 1.2 (30-12-2026)

Liga completa: calendario, resultados, clasificación, goleadores y sanciones que se leen de lo copiado en la web de la federación. Ficha de cada rival, sancionados fuera de la convocatoria y del once, y la tabla se mueve al cerrar un partido. Chat del equipo: mensajes para el grupo y lectura local del chat exportado de WhatsApp. 118 pruebas de cálculo.

### Versión 1.3 (30-12-2026)

Liga que se actualiza sola dentro de la versión privada, con comprobación de cada dato antes de aplicarlo y lista de novedades. Motes en toda la aplicación, fichas con camiseta, fichas vacías que se quitan de una vez, fotos del equipo y de la afición, próximo partido en grande, goles por partido y carteles para el grupo. 123 pruebas de cálculo.

### Sin probar todavía

- El chat exportado desde un teléfono real y el envío directo desde Android. Se ha probado con archivos hechos a mano con los formatos de Android y de iPhone.

- Dictado y voz con un micrófono y un altavoz reales, sobre todo con el ruido de un campo.

- iPad, iPhone y Android físicos, y Safari. Todo se ha recorrido en Chromium con esos tamaños.
- Motores de IA reales con clave. Las respuestas son simuladas en las pruebas.
- El código de Google con una cuenta real.
- Uso con un equipo de verdad y revisión de las tareas por un entrenador titulado.

### Versión 1.4 (30-12-2026)

| Qué | Estado |
|---|---|
| Cada tarea se mueve paso a paso | Hecho en las 200. Coreografía propia en activación, «Y» y bascular; el resto sale de su dibujo y sus reglas |
| Vídeos de YouTube | 32 enlaces comprobados: existen y se han visto fotogramas o su ficha. No se han visto enteros. Tareas del programa sin vídeo propio: roba la cola, reacción a colores, puertas y falta lateral |
| Guía para montar, dirigir y corregir | Seis tipos de ejercicio |
| Tarea nueva | «El bloque contra el balón: bascular de banda a banda» |
| Sin probar | Reproducción de YouTube en un móvil real |

### Versión 1.5 (1-1-2027)

- Un partido anulado o aplazado ya no desaparece: se ve en Inicio, Semana, Partidos y Liga con su motivo y la fecha que tenía.
- Se puede marcar a mano que no se juega, con el motivo, la fecha nueva si la hay y el aviso para el grupo.
- Lo que escribes tú se respeta cuando llega la lectura de la liga.
- Mi agenda: planes fuera del equipo, cruzados con entrenamientos y partidos. Con hora por confirmar, mira cada día y cada hora posibles.

## Fase 0 en detalle

1. Estructura del repositorio, pruebas e integración continua.
2. Modelo de datos inicial con migraciones y un equipo ficticio.
3. Contrato de IA con dos adaptadores: compatible con OpenAI y Anthropic.
4. Validación con esquema, un reintento y error comprensible.
5. Filtro de datos personales, con casos de prueba.
6. Pantalla «Motores de IA» conectada de verdad.
7. Primera regla de fútbol: espacio, tiempo y número de jugadores.

## Decisiones abiertas

| Decisión | Propuesta por defecto | Qué cambia |
|---|---|---|
| ¿Solo para ti, para clubes o para vender? | Para ti primero, preparada para crecer | Usuarios, licencias y alojamiento |
| ¿Qué equipo entrenarás en las prácticas? | Cadete, F11, tres días | Formatos, espacios y reglas por edad |
| ¿Qué ordenador tienes? | Windows sin tarjeta gráfica dedicada | Qué modelo local es viable |
| ¿Convocatoria y fecha del curso? | Estructura RFEF de 250 horas | Plazos y piezas del proyecto |
| Nombre definitivo | «Entrenador Pro», provisional | Marca |
| Repositorio público o privado | Privado antes de cargar cualquier dato real | Los datos de jugadores nunca se suben, sea cual sea |

## Cómo se comprueba cada entrega

- Pruebas automáticas de cálculos, filtro de datos y contrato de IA.
- Recorrido real de cada pantalla en ordenador y móvil antes de avisarte.
- Resultado explicado en la conversación, sin necesidad de abrir GitHub.
- Revisión futbolística por un entrenador titulado antes de usar propuestas con un equipo real.
