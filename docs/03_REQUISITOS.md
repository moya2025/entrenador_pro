# 3. Requisitos

**Prioridad:** A imprescindible, B importante, C más adelante. **Fase:** ver [plan](05_PLAN_POR_FASES.md). **Origen:** V vídeo, M petición del propietario, N propuesta nueva.

## 3.1 Equipo y modelo

| Id | Requisito | P | F | Origen | Se acepta cuando |
|---|---|---|---|---|---|
| EQ-01 | Datos de club y equipo: categoría, modalidad (F7, F8, F11, sala), días, horario, campo y material | A | 1 | V | Las propuestas usan solo el material y los días declarados |
| EQ-02 | Escudo y colores | B | 1 | V | Aparecen en la aplicación y en los PDF con contraste legible |
| EQ-03 | Plantilla: dorsal, puestos, pie, disponibilidad, contacto familiar | A | 1 | V+M | Se carga desde CSV o Excel y a mano |
| EQ-04 | Modelo de juego por momentos, con principios propios | A | 1 | V | Se añaden y redactan principios, no solo se marcan |
| EQ-05 | Corriente y estilo: posición, relacional, directo, presión, bloque bajo | B | 1 | M | Cambiar de estilo cambia las tareas propuestas |
| EQ-06 | Diccionario del cuerpo técnico | B | 1 | N | Los textos generados usan esas palabras |
| EQ-07 | Varios equipos y varios miembros con permisos | B | 7 | V | El preparador ve cargas; las familias, solo lo suyo |

## 3.2 Tareas y pizarra

| Id | Requisito | P | F | Origen | Se acepta cuando |
|---|---|---|---|---|---|
| TA-01 | Pizarra: jugadores, material, zonas, pases, desmarques, conducción, tiro | A | 1 | V | Se maneja con ratón, dedo y teclado |
| TA-02 | Movimiento por pasos | B | 1 | V | Se ve en orden y vuelve al inicio |
| TA-03 | Ficha con objetivo, momento, espacio, series, material, consignas y petos | A | 1 | V | Se imprime en una hoja |
| TA-04 | Crear tareas por texto o voz | A | 1 | V | El resultado es editable y pasa las comprobaciones o explica por qué no |
| TA-05 | Pedir cambios sobre una tarea | A | 1 | V | Se ve el antes y el después, y se puede deshacer |
| TA-06 | Comprobación sin IA: m² por jugador, tiempo, número y lesionados | A | 1 | N | Los avisos coinciden con el cálculo a mano |
| TA-07 | Progresión y regresión con un toque | B | 2 | N | Cambia una sola condición cada vez |
| TA-08 | Banco propio, con búsqueda y procedencia | A | 1 | V | Toda tarea indica si es propia, adaptada o generada |
| TA-09 | Fotografiar una tarea en papel y pasarla a la pizarra | C | 7 | N | Se revisa antes de guardar |
| TA-10 | Porteros: tareas específicas e integradas | B | 2 | V | La sesión reserva trabajo de portero |

## 3.3 Sesión, semana y campo

| Id | Requisito | P | F | Origen | Se acepta cuando |
|---|---|---|---|---|---|
| SE-01 | Sesión por bloques con tiempos | A | 2 | V | La suma nunca supera la duración sin avisar |
| SE-02 | Semana según días reales, partido y rival | A | 2 | V | Con 2, 3 o 4 días da repartos distintos |
| SE-03 | Equilibrio entre trabajo propio y rival | B | 2 | V | En fútbol base parte de prioridad propia |
| SE-04 | Temporada: bloques, objetivos y contenidos trabajados | B | 2 | M | Muestra qué principios llevan semanas sin aparecer |
| SE-05 | Modo campo en el móvil, sin cobertura | A | 2 | N | Funciona en modo avión y sincroniza después |
| SE-06 | Asistencia y ajuste al número real | A | 2 | M | Con 17 propone el reparto sin IA |
| SE-07 | Nota de voz ligada a tarea y jugador | B | 2 | N | Se transcribe en local |
| SE-08 | Valoración posterior: funcionó, a medias, no | A | 2 | N | Influye en las siguientes propuestas |
| SE-09 | Rutinas individuales de activación, fuerza o readaptación | B | 5 | M | Las de lesionados exigen indicación de un profesional |

## 3.4 Mi curso UEFA C

| Id | Requisito | P | F | Origen | Se acepta cuando |
|---|---|---|---|---|---|
| CU-01 | Cargar horas, plazos y piezas de tu convocatoria | A | 3 | M | No hay datos de curso fijos en el código |
| CU-02 | Registro de prácticas con pruebas | A | 3 | N | Exporta horas y sesiones para el tutor |
| CU-03 | Seguimiento del proyecto final | A | 3 | N | Cada pieza indica qué falta |
| CU-04 | Tutor que pregunta y corrige | B | 3 | N | No redacta el texto que se entrega |
| CU-05 | Biblioteca de apuntes propios con citas | B | 3 | M | Cada respuesta cita documento y página, o dice que no lo encuentra |
| CU-06 | Capturas anotadas para el análisis individual | A | 3 | N | Bloquea imágenes sin permiso |

## 3.5 Partidos, árbitros y comunicación

| Id | Requisito | P | F | Origen | Se acepta cuando |
|---|---|---|---|---|---|
| PA-01 | Calendario, rival, campo, césped, clima y equipación | A | 4 | M | El clima se rellena con conexión o a mano |
| PA-02 | Convocatoria, once y motivos de ausencia | A | 4 | V | Avisa de lesionados y sancionados |
| PA-03 | Directo: cambios, goles, tarjetas y minutos | A | 4 | V | Dos toques por acción |
| PA-04 | Reparto de minutos con mínimo propio | A | 4 | V+N | Señala a quien queda por debajo |
| PA-05 | Árbitros: nombre del acta, partidos y tarjetas | B | 4 | M | Solo datos del acta; sin opiniones personales |
| PA-06 | Pospartido: resultado, notas y prioridades | A | 4 | V | Alimenta la semana siguiente |
| CO-01 | Avisos de sesión, permisos, cumpleaños y plazos | B | 4 | M | Cada aviso se puede apagar |
| CO-02 | Correo de convocatorias, sesiones e informes | A | 4 | M | Siempre se ve antes de enviar; destinatarios en copia oculta |
| CO-03 | Texto listo para WhatsApp | B | 4 | V | Se copia; no se envía solo |
| CO-04 | Mensajes a menores con la familia en copia | A | 4 | N | No se puede desactivar por debajo de 18 años |

## 3.6 Jugadores

| Id | Requisito | P | F | Origen | Se acepta cuando |
|---|---|---|---|---|---|
| JU-01 | Ficha: minutos, asistencia, objetivos y evolución | A | 5 | M | Cada cifra enlaza a su origen |
| JU-02 | Observación técnica, táctica, física y de las 5 C | A | 5 | M | Nota con fecha, contexto y conducta |
| JU-03 | Objetivos acordados con el jugador | B | 5 | N | Máximo tres activos y medibles |
| JU-04 | RPE y bienestar en menos de 20 segundos | B | 5 | M | Desde el móvil y sin instalar nada |
| JU-05 | Disponibilidad y lesiones | A | 5 | M | Solo la ven quienes tienen permiso; nunca va a la nube |
| JU-06 | Informe individual en PDF | A | 5 | M | Versión interna y versión para la familia, distintas |
| JU-07 | Permisos de imagen y datos | A | 1 | N | Con finalidad, firma y caducidad |

## 3.7 Vídeo, análisis y plan

| Id | Requisito | P | F | Origen | Se acepta cuando |
|---|---|---|---|---|---|
| VI-01 | Cargar vídeo de móvil, cámara o archivo | A | 6 | M | Admite partidos completos sin bloquear la aplicación |
| VI-02 | Etiquetar con botonera propia y atajos | A | 6 | M | Un partido se etiqueta sin tocar el ratón |
| VI-03 | Clips, dibujos y rótulos | A | 6 | V+M | Exporta MP4 |
| VI-04 | La IA propone jugadas con minuto y seguridad | B | 6 | V | Nada cuenta hasta confirmarlo |
| VI-05 | Recuento de patrones con muestra | A | 6 | V | Con pocos casos dice «indicio», no «patrón» |
| VI-06 | Informe de rival y propio, por fases | A | 6 | V | Qué hace, qué le hacen y qué haríamos |
| VI-07 | Plan de partido y charla | A | 6 | V | Sale en PDF, diapositivas y texto |
| VI-08 | Seguimiento automático de jugadores | C | 7 | M | Solo tras medir su acierto con vídeo tuyo |

## 3.8 Inteligencia artificial

| Id | Requisito | P | F | Origen | Se acepta cuando |
|---|---|---|---|---|---|
| IA-01 | Motores: Ollama, ChatGPT, Claude, Gemini, Grok, Mistral, DeepSeek y cualquier servicio compatible | A | 0 | M | Añadir uno compatible no exige programar |
| IA-02 | Motor por tipo de trabajo, con alternativa | A | 0 | M | Si cae uno, avisa y ofrece el siguiente; no cambia de local a nube solo |
| IA-03 | Modo solo local | A | 0 | M | En ese modo no hay ninguna conexión a servicios de IA |
| IA-04 | Vista de lo que se envía | A | 0 | N | Se ve antes del primer envío de cada tipo |
| IA-05 | Coste y registro por petición | B | 0 | N | Suma del mes por motor y tope configurable |
| IA-06 | Banco de pruebas de motores | B | 1 | N | Mismos encargos, resultados comparables |

## 3.9 Calidad

| Id | Requisito | Se acepta cuando |
|---|---|---|
| CA-01 | Instalación en Windows sin conocimientos técnicos | Un instalador y ningún comando |
| CA-02 | Copia de seguridad y exportación total | Se restaura en otro equipo |
| CA-03 | Accesible y legible al sol | Contraste 4,5:1 y botones de 44 px o más |
| CA-04 | Español primero; textos preparados para otros idiomas | Ningún texto fijo en el código |
| CA-05 | Pruebas automáticas | Cada cálculo y cada pantalla principal tienen la suya |

## 3.10 Fuera de alcance

- Diagnóstico médico o psicológico, y predicción de lesiones.
- Reconocimiento facial o de emociones.
- Decidir solo la convocatoria o el once.
- Copiar bancos de tareas de federaciones u otras aplicaciones.
- Fichas personales de árbitros o rivales más allá de lo deportivo.
