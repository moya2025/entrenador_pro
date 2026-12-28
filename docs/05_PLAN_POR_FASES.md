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

## Estado a 28-12-2026 (versión 0.2)

Has pedido usarla cuanto antes en el entrenamiento, así que la versión 0.1 junta lo imprescindible de varias fases.

| Fase | Estado | Falta |
|---|---|---|
| 0. Cimientos | Hecha en su mayor parte | Motor de reserva, coste por petición y prueba con motores reales: hasta ahora solo con respuestas simuladas |
| 1. Equipo y tareas | En gran parte | Modelo de juego propio, zonas y carga desde Excel. El movimiento por pasos está en Jugadas |
| 2. Sesión, semana y campo | En gran parte | Notas de voz ligadas al jugador y vista de temporada |
| 3. Mi curso UEFA C | Solo la guía de licencias | Registro de horas, proyecto y tutor |
| 4. Partidos y comunicación | Solo mensajes, frases y conversaciones | Calendario, convocatoria, directo, minutos y árbitros |
| 5. Jugadores | Ficha, observaciones, asistencia y esfuerzo | Informes e histórico |
| 6. Vídeo y rival | Sin empezar | Todo |
| 7. Club | Solo delegados que aprueban cambios en el mismo dispositivo | Varios equipos y permisos por persona |
| Añadido: asistente y jugadas | Hecho | Probarlo con motores de IA reales |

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
