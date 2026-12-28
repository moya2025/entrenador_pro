// Conexión opcional con la cuenta de Google del entrenador: correo, copia cifrada entre dispositivos y recordatorios.
import { alCambiar, cambiar, crearCopiaTotal, guardarOtros, leerCopia, leerDato, ponerDato, ver } from './almacen';
import { avisos } from './avisos';
import type { Estado } from './modelo';
import { iso } from './reglas';
import { useSyncExternalStore } from 'react';
import codigo from '../puente/Codigo.gs?raw';

export interface Puente { url: string; clave: string; llave: CryptoKey | null; sal: string; rev: number; sucio: boolean; auto: boolean; ultima: string }
const VACIO: Puente = { url: '', clave: '', llave: null, sal: '', rev: 0, sucio: true, auto: true, ultima: '' };
type Marcha = 'quieto' | 'trabajando' | 'conflicto' | 'error';
let p: Puente = VACIO, estado = 'quieto' as Marcha, detalle = '', trayendo = false, cambios = 0; const oyen = new Set<() => void>(); let foto: { p: Puente; estado: Marcha; detalle: string } = { p, estado, detalle };
const avisa = () => { foto = { p, estado, detalle }; oyen.forEach((o) => o()); };
export const usarPuente = () => useSyncExternalStore((o) => { oyen.add(o); return () => { oyen.delete(o); }; }, () => foto);
export const poner = (n: Partial<Puente>) => { p = { ...p, ...n }; avisa(); return ponerDato('estado', 'puente', p).catch(() => { /* sin almacén */ }); };
export const hayPuente = () => !!p.url && !!p.clave;

const b64 = (b: ArrayBuffer | Uint8Array) => { const u = new Uint8Array(b as ArrayBuffer); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const de64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const claveNueva = () => b64(crypto.getRandomValues(new Uint8Array(24))).replace(/[+/=]/g, 'x');
export const codigoCon = (clave: string) => codigo.replace('PEGA_AQUI_LA_CLAVE', clave);
export const urlValida = (u: string) => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u.trim());

export async function llaveDe(frase: string, sal: string): Promise<CryptoKey> { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(frase.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: de64(sal), iterations: 310000 }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
export async function cifrar(t: string, k: CryptoKey, sal: string): Promise<string> { const iv = crypto.getRandomValues(new Uint8Array(12)), c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(t)); return JSON.stringify({ v: 1, sal, iv: b64(iv), c: b64(c) }); }
export async function abrir(t: string, k: CryptoKey): Promise<string> { const j = JSON.parse(t); return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: de64(j.iv) }, k, de64(j.c))); }

const ERR: Record<string, string> = { clave: 'La clave no coincide con la del código de Google. Copia el código otra vez.', cuota: 'Google no te deja enviar más correos hoy.', destinatarios: 'Hay una dirección de correo mal escrita, o son demasiadas.', conflicto: 'Hay cambios en los dos dispositivos.', accion: 'El código de Google es antiguo. Cópialo otra vez.' };
export async function llamar(accion: string, datos: object = {}, con = p): Promise<any> {
  let r: Response;
  // text/plain evita una consulta previa que Google no responde.
  try { r = await fetch(con.url, { method: 'POST', headers: { 'content-type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ accion, clave: con.clave, ...datos }) }); } catch { throw new Error('No hay conexión con tu cuenta de Google. Comprueba internet y que la aplicación web permita el acceso a cualquier usuario.'); }
  let j: any; try { j = await r.json(); } catch { throw new Error('Google ha respondido con una página y no con datos. Revisa que la implementación permita el acceso a cualquier usuario.'); }
  if (j?.error) { const x = new Error(ERR[j.error] ?? `Google ha dado un error: ${j.detalle ?? j.error}`); (x as any).codigo = j.error; throw x; }
  return j;
}
export const enviarCorreo = (id: string, para: string[], asunto: string, cuerpo: string) => llamar('enviar', { id, para, asunto, cuerpo, nombre: ver().equipo.entrenador });

const ocupado = (e: Estado) => !!e.campo || e.partidos.some((x) => x.estado === 'juego' || x.estado === 'pausa');
/** Trae los datos y respeta lo que es de este dispositivo: claves de IA, PIN y sesión en marcha. */
async function traer(datos: string, rev: number) { const t = await abrir(datos, p.llave!), n = leerCopia(t); trayendo = true; cambiar((e) => ({ ...n, listo: true, ia: e.ia, gobierno: e.gobierno.propietario.pin ? e.gobierno : n.gobierno, campo: e.campo }), true); await guardarOtros(t); trayendo = false; await poner({ rev, sucio: false, ultima: new Date().toISOString() }); }
async function subir(base: number) { const antes = cambios, j = await llamar('guardar', { base, datos: await cifrar(await crearCopiaTotal(), p.llave!, p.sal) }); await poner({ rev: j.rev, sucio: cambios !== antes, ultima: new Date().toISOString() }); llamar('agenda', { lista: avisos(ver(), iso(new Date()), 21).map((x) => ({ f: x.fecha, h: x.hora ?? '', t: x.t })) }).catch(() => { /* lo intentará la próxima vez */ }); }

/** Sube, trae o pregunta. Nunca pisa cambios de otro dispositivo sin tu decisión. */
export async function sincronizar(elige?: 'este' | 'otro'): Promise<void> {
  if (!hayPuente() || !p.llave || estado === 'trabajando' || ver().ejemplo) return;
  estado = 'trabajando'; detalle = ''; avisa();
  try {
    const cambiosAntes = p.sucio, r = await llamar('traer');
    if (!r.rev) await subir(0);
    else if (elige === 'este') await subir(r.rev);
    else if (elige === 'otro' || (r.rev !== p.rev && !cambiosAntes)) { if (ocupado(ver()) && !elige) { estado = 'quieto'; avisa(); return; } await traer(r.datos, r.rev); }
    else if (r.rev === p.rev) { if (p.sucio) await subir(r.rev); }
    else { estado = 'conflicto'; detalle = r.cuando; avisa(); return; }
    estado = 'quieto';
  } catch (x) { estado = (x as any).codigo === 'conflicto' ? 'conflicto' : 'error'; detalle = (x as Error).name === 'OperationError' ? 'La frase secreta no es la misma que en el otro dispositivo.' : (x as Error).message; }
  avisa();
}
/** Primera conexión de la sincronización: usa la misma sal que ya haya en Google. */
export async function activarSincro(frase: string): Promise<void> {
  const r = await llamar('traer'), sal = r.datos ? JSON.parse(r.datos).sal as string : b64(crypto.getRandomValues(new Uint8Array(16))), llave = await llaveDe(frase, sal);
  if (r.datos) try { await abrir(r.datos, llave); } catch { throw new Error('La frase secreta no es la misma que en el otro dispositivo.'); }
  // Un dispositivo vacío recibe; uno con datos pregunta.
  const vacio = !ver().jugadores.length && !ver().sesiones.length; await poner({ llave, sal, rev: 0, sucio: !vacio || !r.datos }); await sincronizar();
}
export async function arrancarPuente() {
  try { p = { ...VACIO, ...(await leerDato<Puente>('estado', 'puente')) }; } catch { return; }
  avisa(); let t = 0;
  alCambiar(() => { if (trayendo || !p.llave) return; cambios++; if (!p.sucio) poner({ sucio: true }); clearTimeout(t); if (p.auto) t = window.setTimeout(() => sincronizar(), 15000); });
  const mira = () => { if (document.visibilityState === 'visible' && p.auto && navigator.onLine && estado !== 'conflicto') sincronizar(); };
  document.addEventListener('visibilitychange', mira); addEventListener('online', mira); mira();
}
