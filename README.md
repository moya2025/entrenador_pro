# Entrenador Pro

Cuerpo técnico en la tablet para entrenadores de fútbol, de prebenjamines a sénior: semana, tareas, sesiones, partidos, vídeo, seguimiento de cada jugador y el curso UEFA C. Funciona sin conexión y se conecta, si quieres, a cualquier IA.

**Versión 1.5.0.** Abrir: <https://moya2025.github.io/entrenador_pro/>. Funciona en el navegador de iPad, iPhone, Android y ordenador, y se instala sin tienda.

## Qué hace

| Apartado | Para qué |
|---|---|
| Inicio | Sesión de hoy, semana, pendientes, con quién hablar y estado de la IA |
| Mi equipo y modelo | Plantilla, escudo y colores, 42 principios de juego y varios equipos |
| Seguimiento | Señales, guion para hablar con cada jugador o su familia, acuerdos y revisiones |
| Comunicar | Frases, charlas, conversaciones difíciles (árbitro y familias incluidos) y mensajes |
| Semana y sesiones | Objetivo, esfuerzo y motivo de cada día. Sesión montada, imprimible y dirigida desde el campo |
| Creador de tareas | Se piden con palabras, salen dibujadas como T1, T2… y se cambian hablando |
| Diseñador, tareas base y porteros | Pizarra con petos, material, acciones y zonas. 200 tareas propias |
| Ejercicios en movimiento y en vídeo | Cada tarea se mueve paso a paso en la pizarra y enlaza con vídeos públicos de YouTube comprobados. Las principales traen guía para montarla, dirigirla y corregirla |
| Programa de arranque | Ocho sesiones para coger un equipo a mitad de temporada: bloque, transiciones y marca al hombre |
| Material e ideas | Qué llevar a cada sesión, qué te falta e ideas con conos, petos y marcadores |
| Conocer y alinear | Nueve características por jugador, onces razonados y comparación de sistemas |
| Gestiones y revisión semanal | Papeleo con fechas y repaso de la semana con cifras |
| Liga | Clasificación, calendario, próximo rival, goleadores y sanciones, copiados de la web de tu federación. En la versión privada se actualiza sola |
| Carteles | Convocatoria, día de partido y resultado como imagen, con tu escudo y tus colores |
| Chat del equipo | Mensajes listos para el grupo y lectura de las respuestas desde el chat exportado, sin entrar en WhatsApp |
| Jugadas | Pasos, animación, espacios y campo en 3D |
| Mi agenda | Tus planes fuera del equipo, cruzados con entrenamientos y partidos: puedes ir, llegas justo o coincide |
| Partidos | Anulados y aplazados a la vista, con su motivo. Convocatoria con aviso y confirmaciones, once, directo, minutos, árbitros y pospartido |
| Plan de partido | Cruza tu modelo con el análisis del rival. Charla y presentación |
| Análisis de vídeo e informes | Marcar, dibujar, cortar clips, propuestas de la IA e informe en láminas |
| Mi curso UEFA | Horas, prácticas, proyecto, plazos y autoevaluación |
| Compañero, asistente y biblioteca | El botón «Pregúntame» contesta en cualquier pantalla, por escrito o de voz. Propone cambios con su porqué. Decide el propietario |

Cómo se usa: [docs/08_GUIA_DE_USO.md](docs/08_GUIA_DE_USO.md). Qué falta y qué no está probado: [docs/05_PLAN_POR_FASES.md](docs/05_PLAN_POR_FASES.md).

## Arrancar

Necesitas [Node.js](https://nodejs.org/) 22 o posterior.

```bash
npm install
npm run dev        # para desarrollar
npm run build      # genera la carpeta dist
npm run servir     # la sirve en tu red, para abrirla desde la tablet
npm test           # pruebas de cálculos, banco, privacidad e IA
```

Los datos se guardan en cada dispositivo. **No subas nunca datos reales de jugadores, ni sus fotos, ni la liga copiada de una federación, a este repositorio.**

## Documentos

| Documento | Para qué sirve |
|---|---|
| [01 Análisis del vídeo](docs/01_ANALISIS_VIDEO.md) | Punto de partida: qué hacía la aplicación del curso |
| [02 Base de fútbol](docs/02_BASE_FUTBOL.md) | Curso UEFA C, metodología, carga, psicología y fuentes |
| [03 Requisitos](docs/03_REQUISITOS.md) | Requisitos numerados y criterio de aceptación |
| [04 Arquitectura](docs/04_ARQUITECTURA.md) | Tecnología, IA, datos y privacidad |
| [05 Estado y plan](docs/05_PLAN_POR_FASES.md) | Hecho, pendiente y sin probar |
| [06 Instalar y conectar](docs/06_INSTALAR.md) | iPhone, iPad, Android, ordenador, IA y Google |
| [07 Asistente](docs/07_ASISTENTE.md) | Cómo propone y quién decide |
| [08 Guía de uso](docs/08_GUIA_DE_USO.md) | Un día, una semana y un partido con la aplicación |

## Cinco principios

1. **El contexto manda.** Equipo, edad, material, disponibles y modelo de juego.
2. **La IA propone y el entrenador decide.** Nada se envía solo, y todo cambio se puede deshacer.
3. **Los números los calcula la aplicación.** Minutos, cargas y recuentos salen de código comprobable.
4. **Sirve sin IA y sin internet.** La IA mejora el resultado, pero no sostiene la aplicación.
5. **Los datos de menores no salen por defecto.** A una IA en la nube no le llegan nombres ni datos de salud reconocidos.

Diseño, textos y banco de tareas son propios. No se ha copiado contenido de la aplicación que sirvió de referencia.
