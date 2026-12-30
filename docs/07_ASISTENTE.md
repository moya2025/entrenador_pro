# 7. El asistente y cómo evoluciona la aplicación

```
 Tus sesiones ─┐
 Lo que pides ─┼─> Propuesta ──> Tú decides ──> Se aplica ──> Se puede deshacer
 La IA ────────┘   con porqué     (firma)          │
                   y pruebas         └─ Rechazada: no vuelve con los mismos datos
```

## Tres formas de proponer

| Origen | Cuándo | Necesita IA |
|---|---|---|
| Tus sesiones | Al cerrar cada una. Reglas en `src/evolucion.ts` | No |
| Lo que le pides | Cuando le escribes o dictas | No para órdenes sencillas |
| La IA conectada | Al conversar. También al cerrar sesión si lo activas | Sí |

## Qué detecta en tus sesiones

| Señal | Propone |
|---|---|
| Una tarea no funciona dos o más veces | Más espacio, o dejar de proponerla |
| Una tarea funciona tres veces sin fallar | Subir su nivel |
| Los bloques se alargan | Reservar tiempo para agua y organización |
| Esfuerzo medio de 7,5 o más, dos veces | Acortar la sesión |
| Un momento del juego con cero minutos | Un día para trabajarlo |
| Hablas el 20 % de la sesión o más | Un aviso a los 45 segundos |
| Hay jugadores a los que no te diriges | Señalarlos el próximo día |
| Se repiten los goles recibidos en un momento del juego | Un día para trabajarlo |
| Un jugador suma pocos minutos | Tenerlo en cuenta en el próximo once |

Los límites son criterios propios de partida, no cifras de un estudio.

## Qué puede cambiar

Solo una lista cerrada: duración, días, hora, partido, contenido por día, reparto de tiempos, avisos, tamaño de letra, tareas, jugadas, frases y apuntes. Cada valor se recorta a límites razonables antes de enseñarlo y otra vez al aplicarlo.

**No puede cambiar su propio código.** Lo que exige programar se guarda en «Mejoras por programar» y se lleva a GitHub, donde también decides tú.

También puede rehacer una sesión que aún no has dado y apuntar una gestión. Pasa por la misma aprobación.

## El botón «Pregúntame»

Está en todas las pantallas. Las preguntas sobre tu día (sesión, material, partido, rival, liga, sanciones, once, gestiones, semana) se contestan con tus datos, al momento y sin conexión. Lo demás va a la biblioteca o, si hay una IA conectada, a ella, con la pantalla abierta, el programa y la plantilla por dorsal. Puede dictarse y contestar en voz alta si lo activas.

## Quién decide

- El propietario aprueba y nombra delegados. Un delegado aprueba, pero no nombra a otros.
- Con PIN, toda decisión pide firma. El PIN se guarda cifrado de forma irreversible y no viaja en las copias.
- El PIN frena errores y curiosos. No protege frente a quien controle el dispositivo.
- Decide sobre las propuestas. Los cambios que haces a mano en las pantallas no piden firma.

## Qué recibe un motor de IA

| Trabajo | Recibe |
|---|---|
| Tareas, semana y plan | Categoría, material, días, principios, dorsales, puestos y disponibilidad. Nunca nombres |
| Una conversación | Puesto, minutos, asistencia, objetivo y tus observaciones, sin nombre |
| Vídeo | Hasta 12 imágenes por tramo, solo si declaras que tienes permiso y todos los tuyos lo tienen firmado |
| Chat del equipo | Nada. Los mensajes se leen en el dispositivo y no se guardan |
| Liga | Puestos, goles y racha de los equipos, sin nombres de personas |
| Asistente | Tu mensaje, ajustes, lista de tareas y fragmentos de la biblioteca |

En la nube, los nombres de la plantilla se cambian por dorsales y un mensaje con datos de salud reconocidos no se envía. El filtro puede fallar con apodos o textos raros: revisa lo que escribes.
