// Un equipo ya montado que viaja junto a la aplicación privada. En la versión pública no hay ninguno.
import { cambiar, entrarEquipo, leerCopia, otrosEquipos, ver } from './almacen';
import { ponGestiones, sincroniza } from './liga';
import { quitaJugadores, vacias } from './plantilla';
import type { Estado } from './modelo';

let dato: Estado | null | undefined;
export function equipoPreparado(): Estado | null { if (dato !== undefined) return dato; try { const t = document.getElementById('equipo-preparado')?.textContent; dato = t ? leerCopia(t) : null; } catch { dato = null; } return dato; }
export const hayPreparado = () => { const p = equipoPreparado(); return !!p && !mismo(ver(), p) && ver().id !== p.id && ver().preparado !== p.id && !otrosEquipos().some((x) => x.id === p.id); };
/** Lo abre sin pisar nada: si ya tenías un equipo tuyo, entra como uno más. */
export async function ponerPreparado(): Promise<void> {
  const p = equipoPreparado(), e = ver(); if (!p) return;
  const n: Estado = { ...p, listo: true, preparado: p.id };
  if (e.listo && !e.ejemplo) await entrarEquipo(n);
  else cambiar((x) => ({ ...n, ia: x.ia, gobierno: x.gobierno, tareas: x.ejemplo ? [] : x.tareas }));
}
/** Es el mismo equipo aunque lo hayas creado tú y no te llegara completo: mismo grupo y mismo club. */
const mismo = (e: Estado, p: Estado) => e.id === p.id || e.preparado === p.id || (!!e.liga && !!p.liga && e.liga.propio === p.liga.propio && e.liga.nombre === p.liga.nombre);
/** Cambia las sesiones sin hacer del programa por las que vienen y apunta los días libres. Lo tuyo de otros días se queda. */
function conSesionesDe(e: Estado, p: Estado): Estado {
  const libres = [...new Set([...(e.libres ?? []), ...(p.libres ?? [])])].sort(), van = new Set(p.sesiones.map((s) => s.fecha)), sem = new Set(p.semanas.map((w) => w.lunes));
  return { ...e, libres, sesiones: [...e.sesiones.filter((s) => s.hecha || (!s.guion?.n && !van.has(s.fecha) && !libres.includes(s.fecha))), ...p.sesiones], semanas: [...e.semanas.filter((w) => !sem.has(w.lunes)), ...p.semanas] };
}
/** Corrige la hora de entreno solo donde seguía la que puse yo. */
const conHora = (e: Estado, h?: [string, string]): Estado => (!h || e.equipo.hora !== h[0] ? e : { ...e, equipo: { ...e.equipo, hora: h[1] }, sesiones: e.sesiones.map((s) => (s.hecha || s.hora !== h[0] ? s : { ...s, hora: h[1], ...(s.aviso ? { aviso: s.aviso.replaceAll(h[0], h[1]) } : {}) })) });
/** Suma citas a tu agenda. Las que ya están se quedan como las tengas. */
const conCitas = (e: Estado, cs?: Estado['citas']): Estado => (cs?.length ? { ...e, citas: [...(e.citas ?? []), ...cs.filter((c) => !e.citas?.some((x) => x.id === c.id))] } : e);
/** Añade lo que falte sin pisar nada tuyo: escudo, colores, fotos, liga y plantilla. Y quita las fichas vacías. */
export function completa(e: Estado, p: Estado): Estado {
  const q = e.equipo, o = p.equipo, sinEscudo = !q.escudo, x: Estado = { ...e, marca: p.marca, sesiones: e.sesiones.length ? e.sesiones : p.sesiones, gestiones: e.gestiones.length ? e.gestiones : p.gestiones, modelo: Object.values(e.modelo).some(Boolean) ? e.modelo : p.modelo, equipo: { ...q, escudo: q.escudo ?? o.escudo, fotos: { ...o.fotos, ...q.fotos }, ...(sinEscudo ? { uno: o.uno, dos: o.dos, vestir: o.vestir } : {}), club: q.club || o.club, entrenador: q.entrenador || o.entrenador } };
  // Con la liga ya en marcha no se pisa: se repasa para que aparezca lo que antes se escondía, como un partido anulado.
  const y = e.liga?.ultima ? sincroniza(x, e.liga) : p.liga && (e.liga?.fecha ?? '') <= p.liga.fecha ? sincroniza(x, p.liga) : x, oficiales = p.liga?.plantilla?.length ?? 0, z = oficiales > 10 ? quitaJugadores(y, vacias(y)) : y, g0 = p.liga ? { ...z, gestiones: ponGestiones(z.gestiones, p.liga) } : z, g = conCitas(conHora(g0, p.retoca?.hora), p.citas);
  // Un cambio de calendario que has pedido: solo mueve lo que no se ha entrenado.
  // Si ya tenías el programa anterior, solo se cambian las sesiones nombradas. Tu hora, tus notas y las faltas se quedan.
  if (p.retoca && e.marca && e.marca >= p.retoca.desde) return p.retoca.hasta && e.marca >= p.retoca.hasta ? g : { ...g, sesiones: g.sesiones.map((s) => { const n = !s.hecha && p.retoca!.fechas.includes(s.fecha) && p.sesiones.find((q) => q.fecha === s.fecha); return n ? { ...n, id: s.id, hora: s.hora, faltan: s.faltan, notas: s.notas, rpe: s.rpe } : s; }) };
  return p.sustituye && !g.sesiones.some((s) => s.hecha && s.guion?.n) ? conSesionesDe(g, p) : g;
}
/** Se hace solo, una vez por cada versión de los datos. */
export function alDia(): boolean { const p = equipoPreparado(), e = ver(); if (!p?.marca || !e.listo || e.ejemplo || e.marca === p.marca || !mismo(e, p)) return false; cambiar((x) => completa(x, p), true); return true; }
