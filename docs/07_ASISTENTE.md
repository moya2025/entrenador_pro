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

Los límites son criterios propios de partida, no cifras de un estudio.

## Qué puede cambiar

Solo una lista cerrada: duración, días, hora, partido, contenido por día, reparto de tiempos, avisos, tamaño de letra, tareas, jugadas, frases y apuntes. Cada valor se recorta a límites razonables antes de enseñarlo y otra vez al aplicarlo.

**No puede cambiar su propio código.** Lo que exige programar se guarda en «Mejoras por programar» y se lleva a GitHub, donde también decides tú.

## Quién decide

- El propietario aprueba y nombra delegados. Un delegado aprueba, pero no nombra a otros.
- Con PIN, toda decisión pide firma. El PIN se guarda cifrado de forma irreversible y no viaja en las copias.
- El PIN frena errores y curiosos. No protege frente a quien controle el dispositivo.
- Decide sobre las propuestas. Los cambios que haces a mano en las pantallas no piden firma.

## Qué recibe un motor de IA

Tu mensaje, los ajustes, la lista de tareas, cifras del grupo y fragmentos de la biblioteca. Nunca la plantilla ni las observaciones de jugadores. Con un motor en la nube, además, los nombres de la plantilla se cambian por dorsales y los mensajes con datos de salud no se envían.
