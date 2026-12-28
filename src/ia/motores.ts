// Conexión con motores de IA. Un formato común para casi todos y uno propio para Claude.
import type { MotorConf } from '../modelo';

export interface Motor { id: string; t: string; url: string; tipo: 'compatible' | 'claude'; local: boolean; ayuda: string }
export const MOTORES: Motor[] = [
  { id: 'ollama', t: 'Ollama', url: 'http://localhost:11434/v1', tipo: 'compatible', local: true, ayuda: 'En tu ordenador, gratis y sin internet. Desde la tablet, escribe la dirección de tu ordenador.' },
  { id: 'lmstudio', t: 'LM Studio', url: 'http://localhost:1234/v1', tipo: 'compatible', local: true, ayuda: 'Otra forma de usar modelos en tu ordenador.' },
  { id: 'openai', t: 'ChatGPT (OpenAI)', url: 'https://api.openai.com/v1', tipo: 'compatible', local: false, ayuda: 'Necesita una clave de la API de OpenAI.' },
  { id: 'claude', t: 'Claude (Anthropic)', url: 'https://api.anthropic.com/v1', tipo: 'claude', local: false, ayuda: 'Necesita una clave de la API de Anthropic.' },
  { id: 'gemini', t: 'Gemini (Google)', url: 'https://generativelanguage.googleapis.com/v1beta/openai', tipo: 'compatible', local: false, ayuda: 'Necesita una clave de Google AI Studio.' },
  { id: 'grok', t: 'Grok (xAI)', url: 'https://api.x.ai/v1', tipo: 'compatible', local: false, ayuda: 'Necesita una clave de xAI.' },
  { id: 'mistral', t: 'Mistral', url: 'https://api.mistral.ai/v1', tipo: 'compatible', local: false, ayuda: 'Necesita una clave de Mistral.' },
  { id: 'deepseek', t: 'DeepSeek', url: 'https://api.deepseek.com/v1', tipo: 'compatible', local: false, ayuda: 'Necesita una clave de DeepSeek.' },
  { id: 'openrouter', t: 'OpenRouter', url: 'https://openrouter.ai/api/v1', tipo: 'compatible', local: false, ayuda: 'Una sola clave para muchos modelos.' },
  { id: 'otro', t: 'Otro compatible', url: '', tipo: 'compatible', local: false, ayuda: 'Cualquier servicio con el formato de OpenAI.' },
];

/** Una dirección solo es local si apunta al propio dispositivo o a la red de casa. */
export function esLocal(url: string): boolean {
  let h: string; try { h = new URL(url).hostname.replace(/^\[|\]$/g, ''); } catch { return false; }
  if (h === 'localhost' || h === '::1' || h.endsWith('.local')) return true;
  // Solo direcciones IP completas: «192.168.1.20.otra.com» es un nombre de internet, no tu red.
  return /^\d+\.\d+\.\d+\.\d+$/.test(h) && /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h);
}
export const confDe = (m: Motor, c?: MotorConf): MotorConf => ({ url: c?.url || m.url, clave: c?.clave ?? '', modelo: c?.modelo ?? '' });

const cabeceras = (m: Motor, c: MotorConf): Record<string, string> => m.tipo === 'claude'
  ? { 'content-type': 'application/json', 'x-api-key': c.clave, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }
  : { 'content-type': 'application/json', ...(c.clave ? { authorization: `Bearer ${c.clave}` } : {}) };

export class ErrorIA extends Error {}
async function pedir(m: Motor, c: MotorConf, soloLocal: boolean, ruta: string, cuerpo?: unknown): Promise<any> {
  // El cierre va aquí, en la única puerta de salida, y no solo en las pantallas.
  if (soloLocal && !esLocal(c.url)) throw new ErrorIA('Tienes activado «solo local». No se ha enviado nada.');
  if (!c.url) throw new ErrorIA('Falta la dirección del servicio.');
  const corte = new AbortController(), t = setTimeout(() => corte.abort(), cuerpo ? 300000 : 15000);
  try {
    const r = await fetch(c.url.replace(/\/$/, '') + ruta, { method: cuerpo ? 'POST' : 'GET', headers: cabeceras(m, c), body: cuerpo ? JSON.stringify(cuerpo) : undefined, signal: corte.signal, redirect: soloLocal ? 'error' : 'follow' });
    if (r.status === 401 || r.status === 403) throw new ErrorIA(esLocal(c.url) ? 'El motor local rechaza la conexión. En Ollama, permite esta dirección con OLLAMA_ORIGINS.' : 'La clave no es válida o no tiene permiso.');
    if (r.status === 404) throw new ErrorIA('No se encuentra el modelo o la dirección. Revisa el nombre del modelo.');
    if (r.status === 429) throw new ErrorIA('Has llegado al límite del servicio. Espera un poco o revisa tu saldo.');
    if (!r.ok) throw new ErrorIA(`El servicio ha respondido con un error (${r.status}).`);
    return await r.json();
  } catch (e) {
    if (e instanceof ErrorIA) throw e;
    if (corte.signal.aborted) throw new ErrorIA('El motor ha tardado demasiado en responder.');
    if (location.protocol === 'https:' && c.url.startsWith('http:') && !/localhost|127\.0\.0\.1/.test(c.url)) throw new ErrorIA('El navegador no deja que esta página segura llame a tu ordenador. Abre la aplicación desde la dirección de tu ordenador.');
    throw new ErrorIA('No se ha podido conectar. Comprueba que hay conexión, que el motor está encendido y que permite llamadas desde el navegador.');
  } finally { clearTimeout(t); }
}

export async function listarModelos(m: Motor, c: MotorConf, soloLocal: boolean): Promise<string[]> {
  const j = await pedir(m, c, soloLocal, '/models');
  return ((j?.data ?? []) as { id: string }[]).map((x) => String(x.id).replace(/^models\//, '')).sort();
}
export async function preguntar(m: Motor, c: MotorConf, soloLocal: boolean, sistema: string, texto: string, imagenes: string[] = []): Promise<string> {
  if (!c.modelo) throw new ErrorIA('Elige un modelo antes de pedir nada.');
  if (m.tipo === 'claude') {
    const j = await pedir(m, c, soloLocal, '/messages', { model: c.modelo, max_tokens: 12000, system: sistema, messages: [{ role: 'user', content: imagenes.length ? [...imagenes.map((d) => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: d.split(',')[1] } })), { type: 'text', text: texto }] : texto }] });
    return (j?.content ?? []).map((b: { text?: string }) => b.text ?? '').join('');
  }
  const j = await pedir(m, c, soloLocal, '/chat/completions', { model: c.modelo, messages: [{ role: 'system', content: sistema }, { role: 'user', content: imagenes.length ? [{ type: 'text', text: texto }, ...imagenes.map((url) => ({ type: 'image_url', image_url: { url } }))] : texto }] });
  return j?.choices?.[0]?.message?.content ?? '';
}
