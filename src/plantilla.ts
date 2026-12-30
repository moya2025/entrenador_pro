// Quitar jugadores sin dejar rastros sueltos en sesiones y partidos.
import { vacia, type Estado } from './modelo';

const sin = <T,>(o: Record<string, T> | undefined, no: Set<string>) => Object.fromEntries(Object.entries(o ?? {}).filter(([k]) => !no.has(k)));
export function quitaJugadores(e: Estado, ids: string[]): Estado {
  const no = new Set(ids); if (!no.size) return e;
  return { ...e, jugadores: e.jugadores.filter((x) => !no.has(x.id)),
    sesiones: e.sesiones.map((s) => ({ ...s, rpe: sin(s.rpe, no), faltan: s.faltan.filter((y) => !no.has(y)), ...(s.atencion ? { atencion: sin(s.atencion, no) } : {}) })),
    partidos: e.partidos.map((p) => ({ ...p, convocados: p.convocados.filter((y) => !no.has(y)), once: Object.fromEntries(Object.entries(p.once).filter(([, y]) => !no.has(y))), motivos: sin(p.motivos, no), ...(p.confirma ? { confirma: sin(p.confirma, no) } : {}), capitan: no.has(p.capitan) ? '' : p.capitan, eventos: p.eventos.filter((v) => !(v.tipo === 'cambio' && no.has(v.jug ?? '') && no.has(v.jug2 ?? ''))).map((v) => ({ ...v, jug: no.has(v.jug ?? '') ? undefined : v.jug, jug2: no.has(v.jug2 ?? '') ? undefined : v.jug2 })) })),
    videos: e.videos.map((v) => ({ ...v, marcas: v.marcas.map((m) => (no.has(m.jug ?? '') ? { ...m, jug: undefined } : m)) })), ajustes: { ...e.ajustes, mirar: e.ajustes.mirar.filter((y) => !no.has(y)) } };
}
/** Las fichas que se crearon solo con dorsal y que nadie ha usado. */
export const vacias = (e: Pick<Estado, 'jugadores'>) => e.jugadores.filter(vacia).map((j) => j.id);
