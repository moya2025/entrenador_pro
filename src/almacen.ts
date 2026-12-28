// Guarda el estado en IndexedDB, dentro del dispositivo, y avisa a las pantallas.
import { useSyncExternalStore } from 'react';
import { estadoInicial, type Estado } from './modelo';

let estado: Estado = estadoInicial();
const oyentes = new Set<() => void>();
const deshacer: Estado[] = [];
export let fallaGuardado = false;

const abrir = () => new Promise<IDBDatabase>((si, no) => {
  const r = indexedDB.open('entrenador-pro', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('estado');
  r.onsuccess = () => si(r.result); r.onerror = () => no(r.error);
});
async function leer(): Promise<Estado | undefined> {
  const bd = await abrir();
  return new Promise((si, no) => { const r = bd.transaction('estado').objectStore('estado').get('actual'); r.onsuccess = () => { bd.close(); si(r.result); }; r.onerror = () => no(r.error); });
}
async function escribir(e: Estado) {
  const bd = await abrir();
  return new Promise<void>((si, no) => { const t = bd.transaction('estado', 'readwrite'); t.objectStore('estado').put(e, 'actual'); t.oncomplete = () => { bd.close(); si(); }; t.onerror = () => no(t.error); });
}

// Mientras se escribe, los cambios se acumulan y solo se guarda el último. Arrastrar una ficha genera decenas por segundo.
let escribiendo = false, pendiente = false;
function guardar() {
  if (escribiendo) { pendiente = true; return; }
  escribiendo = true; pendiente = false;
  escribir(estado).then(() => { if (fallaGuardado) { fallaGuardado = false; avisar(); } }, () => { if (!fallaGuardado) { fallaGuardado = true; avisar(); } })
    .finally(() => { escribiendo = false; if (pendiente) guardar(); });
}
const avisar = () => oyentes.forEach((o) => o());

export async function arrancar() {
  try { const e = await leer(); if (e) estado = normalizar(e); } catch { fallaGuardado = true; }
  // Pide al navegador que no borre los datos si falta espacio.
  try { navigator.storage?.persist?.().catch(() => {}); } catch { /* no disponible */ }
}
export const normalizar = (e: Partial<Estado>): Estado => { const b = estadoInicial(); return { ...b, ...e, version: 1, equipo: { ...b.equipo, ...e.equipo }, ia: { ...b.ia, ...e.ia }, ajustes: { ...b.ajustes, ...e.ajustes }, gobierno: { ...b.gobierno, ...e.gobierno } }; };

export const ver = () => estado;
export function cambiar(f: (e: Estado) => Estado, conDeshacer = false) {
  if (conDeshacer) { deshacer.push(estado); if (deshacer.length > 20) deshacer.shift(); }
  const antes = estado; estado = f(estado);
  if (estado !== antes) { avisar(); guardar(); }
}
export function volverAtras() { const e = deshacer.pop(); if (e) { estado = e; avisar(); guardar(); } }

export function useEstado<T>(f: (e: Estado) => T): T {
  return useSyncExternalStore((o) => { oyentes.add(o); return () => oyentes.delete(o); }, () => f(estado));
}

// --- Copia de seguridad. Nunca incluye las claves de los motores de IA.
export function crearCopia(): string {
  const { ia, gobierno: g, ...resto } = estado;
  // Ni claves ni PIN viajan en la copia.
  const gobierno = { ...g, propietario: { ...g.propietario, pin: null }, delegados: g.delegados.map((d) => ({ ...d, pin: null })) };
  return JSON.stringify({ app: 'entrenador-pro', fecha: new Date().toISOString(), datos: { ...resto, gobierno, ia: { ...ia, motores: Object.fromEntries(Object.entries(ia.motores).map(([k, m]) => [k, { ...m, clave: '' }])) } } });
}
export function leerCopia(texto: string): Estado {
  let j: { app?: string; datos?: Partial<Estado> };
  try { j = JSON.parse(texto); } catch { throw new Error('El texto no es una copia válida: está incompleto o modificado.'); }
  if (j?.app !== 'entrenador-pro' || !j.datos || !Array.isArray(j.datos.jugadores) || !Array.isArray(j.datos.sesiones)) throw new Error('Este archivo no es una copia de Entrenador Pro.');
  return normalizar(j.datos);
}
