// Dentro de Claude: los datos, guardados en el espacio privado de quien abre la aplicación. Solo si lo activa.
import { useSyncExternalStore } from 'react';
import { alCambiar, cambiar, crearCopiaTotal, guardarOtros, leerCopia, leerDato, ponerDato, ver } from './almacen';

interface Mio { rev: number; sucio: boolean; activo: boolean; ultima: string }
interface Meta { rev: number; caja: string; n: number; zip: boolean; cuando: string }
type Marcha = 'no hay' | 'quieto' | 'trabajando' | 'conflicto' | 'error';
let m: Mio = { rev: 0, sucio: true, activo: false, ultima: '' }, estado: Marcha = 'no hay', detalle = '', col: any = null, trayendo = false, cambios = 0, reloj = 0; const oyen = new Set<() => void>(); let foto: { m: Mio; estado: Marcha; detalle: string } = { m, estado, detalle };
const avisa = () => { foto = { m, estado, detalle }; oyen.forEach((o) => o()); };
export const usarNube = () => useSyncExternalStore((o) => { oyen.add(o); return () => { oyen.delete(o); }; }, () => foto);
const poner = (n: Partial<Mio>) => { m = { ...m, ...n }; avisa(); return ponerDato('estado', 'nube', m).catch(() => { /* sin almacén */ }); };

const TROZO = 40000, b64 = (u: Uint8Array) => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const pasa = async (b: Uint8Array<ArrayBuffer>, t: GenericTransformStream) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(t as ReadableWritablePair<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>)).arrayBuffer());
export async function partir(t: string): Promise<{ zip: boolean; xs: string[] }> { const u = new TextEncoder().encode(t), zip = typeof CompressionStream !== 'undefined', s = b64(zip ? await pasa(u, new CompressionStream('gzip')) : u), xs: string[] = []; for (let i = 0; i < s.length; i += TROZO) xs.push(s.slice(i, i + TROZO)); return { zip, xs }; }
export async function unir(xs: string[], zip: boolean): Promise<string> { const u = Uint8Array.from(atob(xs.join('')), (c) => c.charCodeAt(0)); return new TextDecoder().decode(zip ? await pasa(u, new DecompressionStream('gzip')) : u); }

/** Lee la portada. Si la respuesta no viene del servidor, no se da por buena: podría ser antigua o incompleta. */
async function portada(): Promise<Meta | null> { const s = await col.doc('portada').get(); if (s.metadata?.fromCache) throw new Error('No hay conexión con tu cuenta. Los datos siguen en este dispositivo.'); return s.exists ? (s.data() as Meta) : null; }
async function traer(k: Meta) {
  const xs: string[] = []; for (let i = 0; i < k.n; i++) { const s = await col.doc(`${k.caja}${i}`).get(), d = s.exists ? s.data() : null; if (!d || d.rev !== k.rev) throw new Error('La copia de tu cuenta está incompleta. No he cambiado nada aquí.'); xs.push(d.t); }
  const t = await unir(xs, k.zip), n = leerCopia(t); trayendo = true; cambiar((e) => ({ ...n, listo: true, ia: e.ia, gobierno: e.gobierno.propietario.pin ? e.gobierno : n.gobierno, campo: e.campo }), true); await guardarOtros(t); trayendo = false; await poner({ rev: k.rev, sucio: false, activo: true, ultima: k.cuando });
}
// Se escribe en la caja libre y solo al final se cambia la portada: si se corta a medias, la copia anterior sigue entera.
async function subir(k: Meta | null) {
  const antes = cambios, { zip, xs } = await partir(await crearCopiaTotal()), rev = (k?.rev ?? 0) + 1, caja = k?.caja === 'a' ? 'b' : 'a'; for (let i = 0; i < xs.length; i++) await col.doc(`${caja}${i}`).set({ rev, t: xs[i] });
  const ya = await portada(); if ((ya?.rev ?? 0) !== (k?.rev ?? 0)) { estado = 'conflicto'; detalle = ya!.cuando; return; } const cuando = new Date().toISOString(); await col.doc('portada').set({ rev, caja, n: xs.length, zip, cuando } satisfies Meta); await poner({ rev, sucio: cambios !== antes, activo: true, ultima: cuando });
}
const ocupado = () => { const e = ver(); return !!e.campo || e.partidos.some((x) => x.estado === 'juego' || x.estado === 'pausa'); };
export async function sincronizarNube(elige?: 'este' | 'otro'): Promise<void> {
  if (!col || estado === 'trabajando' || ver().ejemplo) return; estado = 'trabajando'; detalle = ''; avisa();
  try { const k = await portada(), sin = !ver().jugadores.length && !ver().sesiones.length; estado = 'quieto';
    if (!k) { if (m.activo) await subir(null); } else if (elige === 'este') await subir(k); else if (elige === 'otro' || (k.rev !== m.rev && (!m.sucio || sin))) { if (!ocupado() || elige) await traer(k); } else if (k.rev === m.rev) { if (m.sucio) await subir(k); } else { estado = 'conflicto'; detalle = k.cuando; }
  } catch (x) { trayendo = false; estado = 'error'; detalle = (x as Error).message || 'No he podido guardar en tu cuenta.'; }
  avisa();
}
export async function activarNube() { await poner({ activo: true, sucio: true, rev: 0 }); await sincronizarNube(); }
/** Deja de guardar y borra lo que hay en la cuenta. Lo de este dispositivo no se toca. */
export async function borrarNube() { clearTimeout(reloj); const k = await portada(); await col.doc('portada').delete(); for (const c of ['a', 'b']) for (let i = 0; i < Math.max(12, (k?.n ?? 0) + 4); i++) { const s = await col.doc(`${c}${i}`).get(); if (!s.exists) break; await col.doc(`${c}${i}`).delete(); } await poner({ activo: false, rev: 0, sucio: true, ultima: '' }); }
export async function arrancarNube() {
  const c = (window as any).claude; if (!c?.use) return;
  try { const [db, us] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !us) return; const id = await us.id(); if (!id) return; col = db.collection('data/users/' + id); m = { ...m, ...(await leerDato<Mio>('estado', 'nube')) }; } catch { return; }
  estado = 'quieto'; avisa(); const va = () => { if (m.activo && estado !== 'conflicto') sincronizarNube(); };
  alCambiar(() => { if (trayendo) return; cambios++; if (!m.sucio) poner({ sucio: true }); clearTimeout(reloj); reloj = window.setTimeout(va, 10000); });
  document.addEventListener('visibilitychange', () => { clearTimeout(reloj); va(); });
  // Si ya lo activaste en otro dispositivo, aquí aparece tu copia.
  if (!m.activo) { try { if (await portada()) m.activo = true; } catch { return; } } if (m.activo) await sincronizarNube();
}
