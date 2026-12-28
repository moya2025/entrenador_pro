# 6. Instalar y conectar

## 6.0 Publicación

La aplicación está en `https://moya2025.github.io/entrenador_pro/`. Cada cambio en `main` pasa las pruebas y se publica solo.

## 6.1 En la tablet o el móvil

La instalación completa, con uso sin cobertura, necesita que la aplicación esté publicada en una dirección `https`. Es una exigencia de Android y de Apple.

| Dispositivo | Pasos |
|---|---|
| iPhone o iPad | Abre la dirección en Safari, pulsa Compartir y «Añadir a pantalla de inicio» |
| Android | Abre la dirección en Chrome, menú y «Instalar aplicación» |
| Ordenador | Chrome o Edge, icono de instalar en la barra de direcciones |

Ábrela una vez con conexión. Después funciona sin ella.

**En iPhone y iPad, instálala siempre.** Safari puede borrar los datos de una web que no usas durante siete días. Las instaladas llevan su propia cuenta, pero haz copias igualmente.

## 6.2 En tu red, sin publicarla

1. En el ordenador: `npm install`, `npm run build` y `npm run servir`.
2. Aparece una dirección como `http://192.168.1.20:4173`.
3. Ábrela en la tablet, conectada a la misma wifi.

Sirve para probar y para usar Ollama en casa. **No funciona sin conexión**, porque la dirección no es `https`. Además, los datos de esta dirección y los de la publicada son independientes: pásalos con la copia.

## 6.3 Copia de seguridad

Mi equipo → Copia. Guarda un archivo o copia el texto, y recupéralo en el otro dispositivo. Recuperar **sustituye** lo que haya. La copia contiene datos de menores: no la mandes por grupos ni la subas a este repositorio.

## 6.4 Conectar un motor de IA

La aplicación funciona sin ninguno. Se eligen en «Conectar IA».

**Dentro de Claude.** La versión que se abre como artefacto usa tu cuenta de Claude, sin clave. La primera vez pide permiso y cada petición gasta de tu límite de uso. En «Correo y dispositivos» puedes guardar allí tu copia para tener lo mismo en tablet y móvil. Sus datos son independientes de los de la web: pásalos con la copia.

**En la nube** (ChatGPT, Claude, Gemini, Grok y otros). Necesitas una clave de API, que se paga aparte de la suscripción al chat. Desactiva «Solo local», pega la clave y pulsa «Probar conexión». Algunos servicios no admiten llamadas directas desde un navegador; si ocurre, OpenRouter suele servir de alternativa.

**Ollama en el mismo ordenador.** Instala [Ollama](https://ollama.com), descarga un modelo y abre la aplicación desde `http://localhost:4173`.

**Ollama desde la tablet.** El modelo sigue en el ordenador. Arranca Ollama con estas dos variables y reinícialo:

```
OLLAMA_HOST=0.0.0.0
OLLAMA_ORIGINS=http://192.168.1.20:4173
```

Usa la dirección real de tu ordenador. Abre la aplicación como en 6.2 y escribe `http://192.168.1.20:11434/v1` en «Dirección». Hazlo solo en una red de confianza: cualquiera conectado a ella podrá usar tu Ollama. Desde la versión publicada con `https`, los navegadores suelen bloquear esta conexión.

## 6.5 Correo, avisos y varios dispositivos con Google

«Correo y dispositivos» da el código y los pasos para crear, en tu propia cuenta, un pequeño programa de Google Apps Script. Con él la aplicación envía tus correos, guarda una copia **cifrada con tu frase secreta** y te manda cada mañana la agenda. Es opcional. Quien tenga la dirección y la clave podría enviar correos en tu nombre: no las compartas.

## 6.6 Qué está probado y qué no

- **Probado:** creador, semana, plan, vídeo, partido y seguimiento de principio a fin; recorrido automático en Chromium con pantallas de iPad, móvil, tablet Android y móvil pequeño; uso sin conexión; copia entre dispositivos; reloj tras recargar.
- **Sin probar todavía:** un iPad, un iPhone o un Android físicos, Safari, y motores de IA reales con clave.
- En iPhone y iPad no hay vibración. El pitido depende de que el dispositivo no esté en silencio.
