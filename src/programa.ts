// Reparte el programa en los días de entreno del equipo y a su duración real.
import { PROGRAMA } from './contenido/programa';
import { todas } from './evolucion';
import { nuevoId, type Estado, type SemanaPlan, type Sesion } from './modelo';
import { comprimir, deIso, iso, lunesDe } from './reglas';

/** Charla, qué mirar y cierre de cada sesión. */
export const GUION = (n: number) => { const p = PROGRAMA.find((x) => x.n === n); return p && { charla: p.charla, fijate: p.fijate, cierre: p.cierre, n }; };
/** Próximos días de entreno desde una fecha. Se salta las fiestas y los puentes que indiques, y tus días libres. */
export function fechasDe(e: Pick<Estado, 'equipo'> & Partial<Pick<Estado, 'libres'>>, desde: string, n = PROGRAMA.length, saltar: string[] = []): string[] { const r: string[] = [], d = deIso(desde); if (!e.equipo.dias.length) return r; for (let k = 0; r.length < n && k < 400; k++, d.setDate(d.getDate() + 1)) { const f = iso(d); if (e.equipo.dias.includes((d.getDay() + 6) % 7) && !saltar.includes(f) && !e.libres?.includes(f)) r.push(f); } return r; }
/** Lo que falta por entrenar del programa, en el orden en que lo tengas puesto. */
export function pendientes(e: Pick<Estado, 'sesiones'>) { const ya = e.sesiones.filter((s) => s.guion?.n).sort((a, b) => a.fecha.localeCompare(b.fecha)), pos = (n: number) => { const i = ya.findIndex((s) => s.guion!.n === n); return i < 0 ? 100 + n : i; }; return PROGRAMA.filter((p) => !ya.some((s) => s.hecha && s.guion!.n === p.n)).sort((a, b) => pos(a.n) - pos(b.n)); }
export function aplicarPrograma(e: Estado, desde: string, saltar: string[] = []): Estado {
  const pend = pendientes(e), fs = fechasDe(e, desde, pend.length, saltar), ts = todas(e), viejas = e.sesiones.filter((s) => !s.hecha && s.guion?.n), quita = new Set(viejas.map((s) => s.fecha));
  let semanas = e.semanas.map((w) => (Object.keys(w.dias).some((f) => quita.has(f)) ? { ...w, dias: Object.fromEntries(Object.entries(w.dias).filter(([f]) => !quita.has(f))) } : w));
  const ses: Sesion[] = pend.slice(0, fs.length).map((p, i) => {
    // Si ya la tenías puesta, se mueve tal como la dejaste.
    const v = viejas.find((s) => s.guion!.n === p.n), sigue = v && Math.abs(v.bloques.reduce((a, b) => a + b.minutos, 0) - e.equipo.duracion) <= 10, bs = p.bloques.map((b) => ({ id: nuevoId(), titulo: b.t ?? ts.find((t) => t.id === b.id)?.titulo ?? '', minutos: b.m, tareaId: b.id, detalle: b.d })), l = iso(lunesDe(deIso(fs[i]))), w: SemanaPlan = semanas.find((x) => x.lunes === l) ?? { lunes: l, propio: 80, prioridades: [], dias: {} };
    semanas = [...semanas.filter((x) => x.lunes !== l), { ...w, prioridades: [...w.prioridades.filter((x) => x.t !== p.idea), { t: p.idea, porque: `Sesión ${p.n} del programa.`, de: 'propio' as const }].slice(-3), dias: { ...w.dias, [fs[i]]: { objetivo: sigue ? v.objetivo : p.objetivo, contenidos: p.contenidos, rpe: p.rpe, porque: p.porque } } }];
    return sigue ? { ...v, fecha: fs[i], aviso: v.fecha === fs[i] ? v.aviso : undefined } : { id: nuevoId(), fecha: fs[i], hora: e.equipo.hora, objetivo: p.objetivo, bloques: e.equipo.duracion === 90 ? bs : comprimir(bs, e.equipo.duracion), hecha: false, faltan: [], notas: [], valor: {}, rpe: {}, guion: { charla: p.charla, fijate: p.fijate, cierre: p.cierre, n: p.n } };
  });
  // Lo ya entrenado se respeta y lo pendiente del programa se mueve.
  const hechas = new Set(e.sesiones.filter((s) => s.hecha).map((s) => s.fecha)), quedan = e.sesiones.filter((s) => s.hecha || (!s.guion?.n && !fs.includes(s.fecha)));
  return { ...e, sesiones: [...quedan, ...ses.filter((s) => !hechas.has(s.fecha))], semanas: semanas.slice(-60), principios: e.principios.length ? e.principios : ['juntos', 'coberturas', 'media', 'uno', 'cinco', 'replegar', 'seguro', 'contra', 'papeles'] };
}
/** Marca un día sin entreno. Lo que había ese día pasa al siguiente y arrastra al resto del programa. */
export function diaLibre(e: Estado, fecha: string): Estado {
  const n: Estado = { ...e, libres: [...new Set([...(e.libres ?? []), fecha])].sort().slice(-60) }, s = e.sesiones.find((x) => x.fecha === fecha && !x.hecha); if (!s) return n;
  if (s.guion?.n) return aplicarPrograma(n, enPrograma(e).find((x) => !x.hecha)!.fecha);
  const ocupadas = new Set(e.sesiones.map((x) => x.fecha)), d = fechasDe(n, fecha, 12).find((f) => !ocupadas.has(f)); return d ? { ...n, sesiones: n.sesiones.map((x) => (x.id === s.id ? { ...x, fecha: d, aviso: undefined } : x)) } : n;
}
export const quitaLibre = (e: Estado, fecha: string): Estado => ({ ...e, libres: e.libres?.filter((x) => x !== fecha) });
export const enPrograma = (e: Estado) => e.sesiones.filter((s) => s.guion?.n).sort((a, b) => a.fecha.localeCompare(b.fecha));
