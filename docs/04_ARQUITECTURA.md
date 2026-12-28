# 4. Arquitectura propuesta

## 4.1 Decisión

**Cambio respecto a la propuesta inicial (28-12-2026).** La primera idea era un servidor en tu ordenador al que se conectaba el móvil. No sirve en un campo sin cobertura. Ahora la aplicación completa vive dentro de cada dispositivo.

| Pieza | Elección | Motivo |
|---|---|---|
| Interfaz | React + TypeScript, web instalable (PWA) | La misma aplicación en Android, iPhone, iPad y ordenador |
| Sin conexión | Service worker propio | Abre y funciona sin cobertura |
| Datos | IndexedDB, en el dispositivo | No hay servidor con datos de menores |
| Copia | Archivo o texto | Pasa los datos de un dispositivo a otro. Nunca incluye claves |
| Pizarra | SVG propio | Dedo, ratón y teclado; la IA la edita como datos |
| IA | Llamada directa del dispositivo al motor elegido | Sin intermediarios |

```
          Tablet, móvil u ordenador
 ┌──────────────────────────────────────────┐
 │ Pantallas · Reglas de fútbol · Contenido │
 │ Datos en el dispositivo                  │
 │ Filtro de datos personales               │
 └────────────────────┬─────────────────────┘
        Ollama · ChatGPT · Claude · Gemini · Grok · otros
```

**Lo que esto implica**

- Entre dispositivos hay tres caminos: la copia en archivo, tu cuenta de Google (cifrada con tu frase) o, dentro de Claude, tu espacio privado. Los dos últimos hay que activarlos.
- Las claves de IA quedan en el dispositivo **sin cifrar**. Conviene usar claves con límite de gasto.
- Los clips se graban en el propio navegador y tardan lo que duran. El seguimiento de jugadores necesitaría un programa en el ordenador.
- Publicarla en App Store y Google Play es posible más adelante con un envoltorio nativo sobre este mismo código.

## 4.2 Por qué no es «un agente con skills»

Es un producto con base de datos, pantallas, reglas y pruebas. La IA es una pieza sustituible con entradas y salidas definidas. Si se quita, la aplicación sigue en pie.

## 4.3 Contrato con los motores de IA

**Hecho en la versión 1.0:** crear, cambiar y redibujar tareas, semana, sesión, plan de partido, charla, conversación, propuestas e informe de vídeo, mensajes y asistente, con los pasos 1 a 4 y 6. Todo pasa por `src/ia/conexion.ts`. El reintento automático del paso 5 sigue pendiente.

La aplicación pide **un trabajo**, no una conversación libre: `crear_tarea`, `cambiar_tarea`, `planificar_semana`, `redactar_correo`, `proponer_jugadas`, `resumir_notas`.

1. Reúne solo el contexto que ese trabajo necesita.
2. Pasa el filtro de datos personales.
3. Envía el esquema JSON exigido.
4. **Valida la respuesta en la aplicación**, sin fiarse del proveedor.
5. Aplica las reglas de fútbol. Si falla, devuelve el error al motor una vez.
6. Muestra la propuesta. Solo se guarda si la persona acepta.

| Adaptador | Cubre |
|---|---|
| Compatible con OpenAI | ChatGPT, Ollama, Gemini, Grok, Mistral, DeepSeek, LM Studio, OpenRouter y otros servicios con ese formato |
| Nativo de Anthropic | Claude. Su capa compatible está pensada sobre todo para pruebas ([comparativa](https://www.requesty.ai/blog/openai-compatible-api.md)) |
| Cuenta de Claude | Solo dentro de Claude, sin clave (`src/ia/cuenta.ts`) |

Ollama ofrece esa interfaz compatible ([documentación](https://docs.ollama.com/api/openai-compatibility.md)) y permite imponer un esquema JSON, también con modelos de visión ([documentación](https://docs.ollama.com/capabilities/structured-outputs)). El soporte de esquemas cambia entre proveedores, y por eso el paso 4 es obligatorio.

**Aviso realista.** Un modelo local pequeño dibujará peores tareas que uno grande de nube, y la velocidad depende de tu ordenador. El banco de pruebas (IA-06) lo medirá antes de recomendar un modelo.

Las claves se guardan en el dispositivo y nunca en el repositorio ni en las copias. El almacén seguro del sistema llegará con la versión nativa.

## 4.4 La tarea como datos

```json
{
  "titulo": "Salida 6+portero contra 4",
  "momento": "organizacion_ofensiva",
  "principios": ["jugador_libre", "tercer_hombre"],
  "espacio_m": [44, 40],
  "series": 3, "minutos_serie": 5, "pausa_min": 1,
  "rpe_previsto": 7,
  "grupos": [
    {"rol": "propio", "dorsales": [1, 2, 3, 4, 5, 6, 8]},
    {"rol": "rival", "dorsales": [7, 9, 10, 11]}
  ],
  "dibujo": {"fichas": [], "acciones": [], "zonas": []},
  "consignas": {"con_balon": [], "sin_balon": []},
  "procedencia": {"tipo": "generada", "motor": "ollama", "revisada": true}
}
```

Reglas calculadas para este ejemplo: 11 jugadores en 1.760 m² son **160 m² por jugador**, y 3 × 5 + 2 pausas son **17 minutos**.

## 4.5 Datos principales

`club`, `equipo`, `temporada`, `persona`, `jugador`, `permiso`, `principio`, `tarea`, `sesion`, `bloque`, `asistencia`, `carga`, `partido`, `participacion`, `evento_partido`, `arbitro`, `observacion`, `objetivo`, `lesion`, `video`, `jugada`, `clip`, `informe`, `mensaje`, `curso`, `evidencia`, `documento`, `peticion_ia`.

- Cada dato sensible lleva un nivel: **público del equipo**, **cuerpo técnico** o **protegido**. Lo protegido (salud, notas psicológicas, contactos) no llega a los adaptadores de nube.
- Borrar a un jugador borra también sus clips y notas, con constancia de la fecha.

## 4.6 Filtro antes de la nube

- Nombre → dorsal o alias temporal, que se deshace al volver la respuesta.
- Teléfonos, correos, fechas de nacimiento y centro escolar: eliminados.
- Salud: se traduce a una limitación deportiva («sin contacto»), sin la causa.
- Fotogramas: solo de jugadores con permiso para esa finalidad.
- Texto libre: el filtro puede fallar. Por eso existe la vista previa y el modo solo local.

## 4.7 Vídeo en tres escalones

| Escalón | Qué hace | Riesgo |
|---|---|---|
| 1 | Etiquetado manual, clips, dibujos y recuentos | Bajo. Se puede partir del codificador que ya existe en `agente-scouting-pro` |
| 2 | La IA mira fotogramas y propone jugadas con minuto | Medio. Se mide el acierto contra un partido etiquetado a mano |
| 3 | Detección y seguimiento de jugadores | Alto. Solo si el escalón 2 se queda corto |

**Licencias.** Ultralytics YOLO se ofrece con AGPL-3.0 o licencia de pago ([Ultralytics](https://ultralytics.com/licenses)). Si algún día quieres vender la aplicación sin abrir su código, conviene partir de RF-DETR, cuyos modelos Nano a Large son Apache 2.0 ([Roboflow](https://roboflow.com/blog/apache-2-rf-detr-vs-agpl)).

**Derechos.** Un partido descargado de televisión puede tener derechos de terceros. La aplicación guardará la procedencia de cada vídeo.

## 4.8 Correo y avisos

Conexión con Gmail, Outlook o un servidor SMTP propio. Flujo fijo: borrador, vista previa con destinatarios, confirmación y registro. Ninguna IA puede pulsar «enviar».

## 4.9 Riesgos

| Riesgo | Respuesta |
|---|---|
| Tareas bonitas pero sin sentido | Reglas previas, valoración posterior y revisión de un entrenador titulado |
| Dibujo que no coincide con el texto | Texto y dibujo salen del mismo objeto; prueba automática de número y posiciones |
| Fuga de datos de menores | Clasificación por niveles, filtro, vista previa y modo solo local |
| Alcance enorme | Fases con condición de salida |
| Dependencia de un proveedor | Contrato propio y dos motores probados desde la fase 0 |
