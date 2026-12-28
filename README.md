# Entrenador Pro

Aplicación para entrenadores de fútbol: modelo de juego, tareas, sesiones, semana, partidos, jugadores, vídeo y acompañamiento del curso UEFA C. Funciona sin conexión y admite cualquier motor de IA, local o en la nube.

**Estado: fase de análisis. Todavía no hay código de la aplicación**, a propósito: se construye por fases y cada una se aprueba antes de empezar la siguiente.

## Qué leer

| Documento | Para qué sirve |
|---|---|
| [docs/01_ANALISIS_VIDEO.md](docs/01_ANALISIS_VIDEO.md) | Qué hace la aplicación del vídeo, pantalla a pantalla, qué se demuestra y qué solo se dice |
| [docs/02_BASE_FUTBOL.md](docs/02_BASE_FUTBOL.md) | Curso UEFA C, metodología, corrientes, carga, psicología y fuentes |
| [docs/03_REQUISITOS.md](docs/03_REQUISITOS.md) | Requisitos numerados, con prioridad, fase y criterio de aceptación |
| [docs/04_ARQUITECTURA.md](docs/04_ARQUITECTURA.md) | Tecnología, motores de IA, datos, privacidad y vídeo |
| [docs/05_PLAN_POR_FASES.md](docs/05_PLAN_POR_FASES.md) | Orden de construcción, condición de salida de cada fase y decisiones abiertas |
| [diseno/](diseno/) | Fuente de las siete pantallas propuestas. Se ven en el lienzo de diseño, no abriendo el archivo suelto |

## Cinco principios

1. **El contexto manda.** Nada se genera sin equipo, edad, material, jugadores disponibles y modelo de juego.
2. **La IA propone y el entrenador decide.** Ninguna propuesta se guarda ni se envía sola.
3. **Los números los calcula la aplicación.** Minutos, cargas, espacios y recuentos salen de código comprobable, nunca del modelo de lenguaje.
4. **Sirve sin IA y sin internet.** La IA acelera, pero no sostiene la aplicación.
5. **Los datos de menores no salen por defecto.** Salud y notas psicológicas se quedan siempre en local.
