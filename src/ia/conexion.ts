// Un solo lugar para saber qué IA hay y hablar con ella.
import { cambiar, useEstado, ver } from '../almacen';
import type { Estado } from '../modelo';
import { enVista } from '../componentes/ui';
import { filtrar } from './filtro';
import { buscarCuenta, hayCuenta, preguntarCuenta, usarCuenta } from './cuenta';
import { confDe, ErrorIA, esLocal, MOTORES, preguntar } from './motores';

export interface Activa { listo: boolean; nube: boolean; nombre: string; modelo: string; cuenta: boolean; imagenes: number }
export function activa(e: Estado): Activa {
  if (hayCuenta().hay && (e.ia.activo === 'cuenta' || !e.ia.activo || enVista)) return { listo: true, nube: true, nombre: 'Claude, con tu cuenta', modelo: '', cuenta: true, imagenes: hayCuenta().imagenes };
  const m = MOTORES.find((x) => x.id === e.ia.activo), c = m && confDe(m, e.ia.motores[m.id]), nube = !!c && !esLocal(c.url);
  return { listo: !!m && !!c?.modelo && !(e.ia.soloLocal && nube) && !enVista, nube, nombre: m?.t ?? '', modelo: c?.modelo ?? '', cuenta: false, imagenes: 12 };
}
/** Envía una petición. En la nube, los nombres de la plantilla y los datos personales se quitan aquí, sin excepción. */
export async function consultar(sistema: string, texto: string, o: { imagenes?: string[]; alEscribir?: (t: string) => void; signal?: AbortSignal } = {}): Promise<string> {
  const e = ver(), a = activa(e); if (!a.listo) throw new ErrorIA('No hay ninguna IA conectada.');
  const l = (t: string) => (a.nube ? filtrar(t, e.jugadores).texto : t);
  if (a.cuenta) return preguntarCuenta(l(sistema), l(texto), o.imagenes, o.alEscribir, o.signal);
  const m = MOTORES.find((x) => x.id === e.ia.activo)!; return preguntar(m, confDe(m, e.ia.motores[m.id]), e.ia.soloLocal, l(sistema), l(texto), o.imagenes);
}
export function usarIA() {
  const e = useEstado((x) => x); usarCuenta(); const a = activa(e);
  return { ...a, e, prepara: (t: string) => (a.nube ? filtrar(t, e.jugadores) : { texto: t, salud: [] as string[], cambios: 0 }) };
}
export const arrancarIA = () => buscarCuenta().then((si) => { if (si && !ver().ia.activo) cambiar((e) => ({ ...e, ia: { ...e.ia, activo: 'cuenta' } })); });
/** Saca el objeto JSON de una respuesta, aunque venga con texto alrededor. */
export function objeto(bruto: string): any { const i = bruto.indexOf('{'), f = bruto.lastIndexOf('}'); try { return JSON.parse(bruto.slice(i, f + 1)); } catch { throw new ErrorIA('La respuesta de la IA llegó cortada o con otro formato. Pídelo otra vez o pide menos cosas.'); } }
