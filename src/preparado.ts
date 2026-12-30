// Un equipo ya montado que viaja junto a la aplicación privada. En la versión pública no hay ninguno.
import { cambiar, entrarEquipo, leerCopia, otrosEquipos, ver } from './almacen';
import { sincroniza } from './liga';
import type { Estado } from './modelo';

let dato: Estado | null | undefined;
export function equipoPreparado(): Estado | null { if (dato !== undefined) return dato; try { const t = document.getElementById('equipo-preparado')?.textContent; dato = t ? leerCopia(t) : null; } catch { dato = null; } return dato; }
export const hayPreparado = () => { const p = equipoPreparado(); return !!p && ver().id !== p.id && ver().preparado !== p.id && !otrosEquipos().some((x) => x.id === p.id); };
/** Lo abre sin pisar nada: si ya tenías un equipo tuyo, entra como uno más. */
export async function ponerPreparado(): Promise<void> {
  const p = equipoPreparado(), e = ver(); if (!p) return;
  const n: Estado = { ...p, listo: true, preparado: p.id };
  if (e.listo && !e.ejemplo) await entrarEquipo(n);
  else cambiar((x) => ({ ...n, ia: x.ia, gobierno: x.gobierno, tareas: x.ejemplo ? [] : x.tareas }));
}
/** El equipo ya está abierto y lo que viaja con la aplicación trae datos de liga más nuevos. */
export const hayLigaNueva = () => { const p = equipoPreparado(), e = ver(); return !!p?.liga && (e.id === p.id || e.preparado === p.id) && (e.liga?.fecha ?? '') < p.liga.fecha; };
export const ponerLigaNueva = () => { const p = equipoPreparado(); if (p?.liga) cambiar((e) => sincroniza(e, p.liga!), true); };
