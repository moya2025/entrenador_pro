// Reparte el programa en los días de entreno del equipo y a su duración real.
import { PROGRAMA } from './contenido/programa';
import { todas } from './evolucion';
import { nuevoId, type Estado, type SemanaPlan, type Sesion } from './modelo';
import { comprimir, deIso, iso, lunesDe } from './reglas';

/** Charla, qué mirar y cierre de cada sesión. */
export const GUION = (n: number) => { const p = PROGRAMA.find((x) => x.n === n); return p && { charla: p.charla, fijate: p.fijate, cierre: p.cierre, n }; };
/** Próximos días de entreno desde una fecha. Se salta las que indiques: fiestas, puentes. */
export function fechasDe(e: Pick<Estado, 'equipo'>, desde: string, n = PROGRAMA.length, saltar: string[] = []): string[] { const r: string[] = [], d = deIso(desde); if (!e.equipo.dias.length) return r; for (let k = 0; r.length < n && k < 400; k++, d.setDate(d.getDate() + 1)) { const f = iso(d); if (e.equipo.dias.includes((d.getDay() + 6) % 7) && !saltar.includes(f)) r.push(f); } return r; }
export function aplicarPrograma(e: Estado, desde: string, saltar: string[] = []): Estado {
  const fs = fechasDe(e, desde, PROGRAMA.length, saltar), ts = todas(e); let semanas = e.semanas;
  const ses: Sesion[] = PROGRAMA.slice(0, fs.length).map((p, i) => {
    const bs = p.bloques.map((b) => ({ id: nuevoId(), titulo: b.t ?? ts.find((t) => t.id === b.id)?.titulo ?? '', minutos: b.m, tareaId: b.id, detalle: b.d })), l = iso(lunesDe(deIso(fs[i]))), w: SemanaPlan = semanas.find((x) => x.lunes === l) ?? { lunes: l, propio: 80, prioridades: [], dias: {} };
    semanas = [...semanas.filter((x) => x.lunes !== l), { ...w, prioridades: [...w.prioridades.filter((x) => x.t !== p.idea), { t: p.idea, porque: `Sesión ${p.n} del programa.`, de: 'propio' as const }].slice(-3), dias: { ...w.dias, [fs[i]]: { objetivo: p.objetivo, contenidos: p.contenidos, rpe: p.rpe, porque: p.porque } } }];
    return { id: nuevoId(), fecha: fs[i], hora: e.equipo.hora, objetivo: p.objetivo, bloques: e.equipo.duracion === 90 ? bs : comprimir(bs, e.equipo.duracion), hecha: false, faltan: [], notas: [], valor: {}, rpe: {}, guion: { charla: p.charla, fijate: p.fijate, cierre: p.cierre, n: p.n } };
  });
  // Si se vuelve a repartir, lo ya entrenado se respeta y lo pendiente del programa se mueve.
  const hechas = new Set(e.sesiones.filter((s) => s.hecha).map((s) => s.fecha)), quedan = e.sesiones.filter((s) => s.hecha || (!s.guion?.n && !fs.includes(s.fecha)));
  return { ...e, sesiones: [...quedan, ...ses.filter((s) => !hechas.has(s.fecha))], semanas: semanas.slice(-60), principios: e.principios.length ? e.principios : ['juntos', 'coberturas', 'media', 'uno', 'cinco', 'replegar', 'seguro', 'contra', 'papeles'] };
}
export const enPrograma = (e: Estado) => e.sesiones.filter((s) => s.guion?.n).sort((a, b) => a.fecha.localeCompare(b.fecha));
