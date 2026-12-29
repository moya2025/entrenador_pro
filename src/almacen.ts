// Guarda el estado en IndexedDB, dentro del dispositivo, y avisa a las pantallas.
import { useSyncExternalStore } from 'react';
import { estadoInicial, type Estado } from './modelo';

let estado: Estado = estadoInicial();
const oyentes = new Set<() => void>();
const deshacer: Estado[] = [];
export let fallaGuardado = false;

const abrir = () => new Promise<IDBDatabase>((si, no) => {
  const r = indexedDB.open('entrenador-pro', 2);
  r.onupgradeneeded = () => { for (const n of ['estado', 'imagenes']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n); };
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
/** Lectura y escritura sueltas: imágenes y conexión con Google. No entran en la copia. */
export async function leerDato<T>(caja: 'estado' | 'imagenes', clave: string): Promise<T | undefined> { const bd = await abrir(); return new Promise((si, no) => { const r = bd.transaction(caja).objectStore(caja).get(clave); r.onsuccess = () => { bd.close(); si(r.result); }; r.onerror = () => no(r.error); }); }
export async function ponerDato(caja: 'estado' | 'imagenes', clave: string, v: unknown): Promise<void> { const bd = await abrir(); return new Promise((si, no) => { const t = bd.transaction(caja, 'readwrite'), o = t.objectStore(caja); if (v === undefined) o.delete(clave); else o.put(v, clave); t.oncomplete = () => { bd.close(); si(); }; t.onerror = () => no(t.error); }); }

let escribiendo = false, pendiente = false;
function guardar() {
  if (escribiendo) { pendiente = true; return; }
  escribiendo = true; pendiente = false;
  escribir(estado).then(() => { if (fallaGuardado) { fallaGuardado = false; avisar(); } }, () => { if (!fallaGuardado) { fallaGuardado = true; avisar(); } })
    .finally(() => { escribiendo = false; if (pendiente) guardar(); });
}
const avisar = () => oyentes.forEach((o) => o());

export async function arrancar() {
  try { const e = await leer(); if (e) estado = normalizar(e); lista = (await leerDato<EnLista[]>('estado', 'equipos')) ?? []; } catch { fallaGuardado = true; }
  // Pide al navegador que no borre los datos si falta espacio.
  try { navigator.storage?.persist?.().catch(() => {}); } catch { /* no disponible */ }
}
export const normalizar = (e: Partial<Estado>): Estado => { const b = estadoInicial(); return { ...b, ...e, version: 1, equipo: { ...b.equipo, ...e.equipo }, ia: { ...b.ia, ...e.ia }, ajustes: { ...b.ajustes, ...e.ajustes }, curso: { ...b.curso, ...e.curso }, gobierno: { ...b.gobierno, ...e.gobierno } }; };

export const ver = () => estado;
export const alCambiar = (o: () => void) => { oyentes.add(o); return () => { oyentes.delete(o); }; };
export function cambiar(f: (e: Estado) => Estado, conDeshacer = false) {
  if (conDeshacer) { deshacer.push(estado); if (deshacer.length > 20) deshacer.shift(); }
  const antes = estado; estado = f(estado);
  if (estado !== antes) { avisar(); guardar(); }
}
export function volverAtras() { const e = deshacer.pop(); if (e) { estado = e; avisar(); guardar(); } }

export function useEstado<T>(f: (e: Estado) => T): T {
  return useSyncExternalStore((o) => { oyentes.add(o); return () => oyentes.delete(o); }, () => f(estado));
}

// --- Varios equipos. Cada uno tiene su plantilla, sesiones y partidos; lo del entrenador va con él.
export interface EnLista { id: string; nombre: string; categoria: string }
let lista: EnLista[] = [];
const ficha = (e: Estado): EnLista => ({ id: e.id, nombre: e.equipo.nombre, categoria: e.equipo.categoria });
export const otrosEquipos = () => lista.filter((x) => x.id !== estado.id);
const comun = (e: Estado) => ({ ia: e.ia, gobierno: e.gobierno, curso: e.curso, saberes: e.saberes, apagadas: e.apagadas, frasesPropias: e.frasesPropias, favoritas: e.favoritas, etiquetas: e.etiquetas, tareas: e.tareas, jugadas: e.jugadas, examen: undefined });
const guardaLista = () => ponerDato('estado', 'equipos', lista);
export async function abrirEquipo(id: string): Promise<boolean> { const n = await leerDato<Estado>('estado', 'eq:' + id); if (!n) return false; await ponerDato('estado', 'eq:' + estado.id, estado); lista = [...lista.filter((x) => x.id !== estado.id), ficha(estado)]; await guardaLista(); const { examen: _x, ...c } = comun(estado); estado = normalizar({ ...n, ...c }); deshacer.length = 0; avisar(); guardar(); return true; }
export async function crearEquipo(nombre: string, categoria: Estado['equipo']['categoria']): Promise<void> { await ponerDato('estado', 'eq:' + estado.id, estado); const { examen: _x, ...c } = comun(estado), b = estadoInicial(); lista = [...lista.filter((x) => x.id !== estado.id), ficha(estado)]; estado = { ...b, ...c, listo: true, equipo: { ...b.equipo, nombre, categoria, club: estado.equipo.club, entrenador: estado.equipo.entrenador, escudo: estado.equipo.escudo, uno: estado.equipo.uno, dos: estado.equipo.dos, vestir: estado.equipo.vestir } }; lista.push(ficha(estado)); await guardaLista(); deshacer.length = 0; avisar(); guardar(); }
/** Abre un equipo que llega de fuera sin tocar el que había. */
export async function entrarEquipo(n: Estado): Promise<void> { await ponerDato('estado', 'eq:' + estado.id, estado); const { examen: _x, ...c } = comun(estado), antes = ficha(estado); estado = normalizar({ ...n, ...c }); lista = [...lista.filter((x) => x.id !== antes.id && x.id !== n.id), antes, ficha(estado)]; await guardaLista(); deshacer.length = 0; avisar(); guardar(); }
export async function borrarEquipo(id: string): Promise<void> { if (id === estado.id) return; await ponerDato('estado', 'eq:' + id, undefined); lista = lista.filter((x) => x.id !== id); await guardaLista(); avisar(); }
/** Copia de todos los equipos, para sincronizar. */
export async function crearCopiaTotal(): Promise<string> { const j = JSON.parse(crearCopia()); j.otros = (await Promise.all(otrosEquipos().map((x) => leerDato<Estado>('estado', 'eq:' + x.id)))).filter(Boolean).map((x) => { const { ia: _i, gobierno: _g, ...r } = x!; return r; }); return JSON.stringify(j); }
export async function guardarOtros(texto: string): Promise<void> { let o: Partial<Estado>[] = []; try { o = JSON.parse(texto).otros ?? []; } catch { return; } if (!Array.isArray(o)) return; for (const x of o) if (x?.id && Array.isArray(x.jugadores)) await ponerDato('estado', 'eq:' + x.id, normalizar(x)); const b = estado; lista = [ficha(b), ...o.filter((x) => x?.id && x.id !== b.id).map((x) => ficha(normalizar(x)))]; await guardaLista(); avisar(); }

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
