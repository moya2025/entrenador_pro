// Dentro de Claude, la aplicación puede usar la cuenta de quien la abre. Sin claves y con su permiso.
import { useSyncExternalStore } from 'react';
type Muestra = ((x: unknown, o?: object) => Promise<{ text: string; truncated: boolean }>) & { limits(): Promise<{ images?: { maxCount: number } }> };
let fn: Muestra | null = null, imgs = 0, foto = { hay: false, imagenes: 0 }; const oyen = new Set<() => void>();
export async function buscarCuenta(): Promise<boolean> {
  const c = (window as any).claude; if (!c?.use) return false;
  try { fn = await c.use('sample'); if (!fn) return false; imgs = (await fn.limits().catch(() => null))?.images?.maxCount ?? 0; foto = { hay: true, imagenes: imgs }; oyen.forEach((o) => o()); return true; } catch { return false; }
}
export const usarCuenta = () => useSyncExternalStore((o) => { oyen.add(o); return () => { oyen.delete(o); }; }, () => foto);
export const hayCuenta = () => foto;
const ERR: Record<string, string> = { not_granted: 'No has dado permiso para usar Claude en esta página. Recárgala y acéptalo.', rate_limited: 'Has llegado al límite de uso de tu cuenta. Espera un poco.', session_expired: 'Tu sesión de Claude ha caducado. Entra otra vez.', refused: 'Claude no ha querido responder a esto. Cambia lo que pides.', cancelled: 'Parado.', prompt_too_large: 'Es demasiado texto para una sola petición.', image_rejected: 'Alguna imagen no se ha podido leer.', images_unavailable: 'Aquí no se pueden enviar imágenes.', sampling_disabled: 'Claude no está disponible en esta cuenta.' };
const aBlob = (d: string) => { const [h, b] = d.split(','), s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Blob([u], { type: h.match(/:(.*?);/)?.[1] ?? 'image/jpeg' }); };
export async function preguntarCuenta(sistema: string, texto: string, imagenes: string[] = [], alEscribir?: (t: string) => void, signal?: AbortSignal): Promise<string> {
  if (!fn) throw new Error('Claude no está disponible en esta página.');
  try { return (await fn([{ role: 'user', content: sistema }, { role: 'user', content: texto }], { cache: false, ...(signal ? { signal } : {}), ...(alEscribir ? { onText: (x: { text: string }) => alEscribir(x.text) } : {}), ...(imagenes.length ? { images: imagenes.map(aBlob) } : {}) })).text; } catch (x: any) { throw new Error(ERR[x?.code] ?? 'Claude no ha podido responder. Prueba otra vez.'); }
}
