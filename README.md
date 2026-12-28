# Entrenador Pro

Aplicación para entrenadores de fútbol: modelo de juego, tareas, sesiones, semana, partidos, jugadores, vídeo y acompañamiento del curso UEFA C. Funciona sin conexión y admite cualquier motor de IA, local o en la nube.

**Estado: versión 0.2.** Se puede llevar al campo, pero no está completa. Funciona en iPad, iPhone, Android y ordenador.

## Qué hace ya

| Pantalla | Para qué |
|---|---|
| Hoy | Sesión del día, frase para la llegada, pendientes y semana |
| Entrenar | Banco de 13 tareas, pizarra táctil, comprobaciones sin IA y sesión montada al minuto |
| Jugadas | Campo táctico por pasos, en pizarra y en 3D, con animación, líneas de pase, espacios, fuera de juego y vídeo para el equipo. Más «Y si…», para decidir antes del partido |
| Asistente | Conversa, propone cambios justificados y aprende de tus sesiones. Decide el propietario |
| Campo | Reloj grande que sigue aunque se cierre, lista, grupos, qué decir, notas, valoración y esfuerzo. Tiempo que hablas, a quién te diriges y cambio de plan |
| Equipo | Plantilla, disponibilidad, permiso de imagen, familias, observaciones y copia de seguridad |
| Comunicar | Frases por momento, 27 conversaciones guiadas, qué pedir a cada uno y 7 mensajes |
| Biblioteca | Licencias C, B, A y Pro, físico, psicología, juego, entrevistas, documentos y de dónde aprende el asistente |
| IA | Ollama, LM Studio, ChatGPT, Claude, Gemini, Grok, Mistral, DeepSeek, OpenRouter y otros compatibles |

## Qué falta

Partidos y árbitros, registro del curso UEFA C, informes de jugador, vídeo, envío directo de correos y avisos. Están en el [plan](docs/05_PLAN_POR_FASES.md).

## Arrancar

Necesitas [Node.js](https://nodejs.org/) 22 o posterior.

```bash
npm install
npm run dev        # para desarrollar
npm run build      # genera la carpeta dist
npm run servir     # la sirve en tu red, para abrirla desde la tablet
npm test           # pruebas de cálculos, contenido, privacidad y motores
```

Para instalarla en una tablet o un móvil: [docs/06_INSTALAR.md](docs/06_INSTALAR.md).

Los datos se guardan en cada dispositivo. **No subas nunca datos reales de jugadores a este repositorio.**

## Qué leer

| Documento | Para qué sirve |
|---|---|
| [docs/01_ANALISIS_VIDEO.md](docs/01_ANALISIS_VIDEO.md) | Qué hace la aplicación del vídeo, pantalla a pantalla, qué se demuestra y qué solo se dice |
| [docs/02_BASE_FUTBOL.md](docs/02_BASE_FUTBOL.md) | Curso UEFA C, metodología, corrientes, carga, psicología y fuentes |
| [docs/03_REQUISITOS.md](docs/03_REQUISITOS.md) | Requisitos numerados, con prioridad, fase y criterio de aceptación |
| [docs/04_ARQUITECTURA.md](docs/04_ARQUITECTURA.md) | Tecnología, motores de IA, datos, privacidad y vídeo |
| [docs/05_PLAN_POR_FASES.md](docs/05_PLAN_POR_FASES.md) | Orden de construcción, condición de salida de cada fase y decisiones abiertas |
| [docs/06_INSTALAR.md](docs/06_INSTALAR.md) | Instalar en iPhone, iPad, Android y ordenador, y conectar la IA |
| [docs/07_ASISTENTE.md](docs/07_ASISTENTE.md) | Cómo propone, quién decide y qué no puede hacer |
| [diseno/](diseno/) | Fuente de las siete pantallas propuestas. Se ven en el lienzo de diseño, no abriendo el archivo suelto |

## Cinco principios

1. **El contexto manda.** Nada se genera sin equipo, edad, material, jugadores disponibles y modelo de juego.
2. **La IA propone y el entrenador decide.** Ninguna propuesta se guarda ni se envía sola.
3. **Los números los calcula la aplicación.** Minutos, cargas, espacios y recuentos salen de código comprobable, nunca del modelo de lenguaje.
4. **Sirve sin IA y sin internet.** La IA acelera, pero no sostiene la aplicación.
5. **Los datos de menores no salen por defecto.** Salud y notas psicológicas se quedan siempre en local.
