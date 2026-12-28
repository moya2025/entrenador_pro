import { FRASES, type Frase, type MomentoFrase } from './contenido/frases';
import type { Estado } from './modelo';
import { edadDe } from './modelo';

export const grupoDe = (e: Estado) => { const a = edadDe(e.equipo.categoria); return a <= 11 ? 'ninos' : a <= 18 ? 'jovenes' : 'adultos'; };
export function frasesDe(e: Estado, m: MomentoFrase): Frase[] {
  const g = grupoDe(e);
  return [...e.frasesPropias.filter((f) => f.m === m).map((f) => ({ ...f, m, g: 'todas' as const, propia: true })), ...FRASES.filter((f) => f.m === m && (f.g === 'todas' || f.g === g))];
}
/** Propone primero lo que nunca has usado y después lo más antiguo, para no repetirte. */
export const proponer = (e: Estado, m: MomentoFrase) => [...frasesDe(e, m)].sort((a, b) => (e.usadas[a.id] ?? '').localeCompare(e.usadas[b.id] ?? ''))[0];
export const conNombre = (t: string, n?: string) => n ? t.replaceAll('{nombre}', n) : t.replace(/, \{nombre\}(?=[.,])/g, '').replaceAll('{nombre}', 'vuestro compañero');
