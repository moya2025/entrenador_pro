import { describe, expect, it } from 'vitest';
import { avisos, ics } from '../src/avisos';
import { BANCO, FAMILIAS } from '../src/contenido/banco';
import { PRINCIPIOS } from '../src/contenido/principios';
import { TAREAS_BASE } from '../src/contenido/tareasBase';
import { adaptar, contexto, leerEncargo, md, retocar, traer, vestir } from '../src/creador';
import { estadoEjemplo } from '../src/ejemplo';
import { comprobarTarea, leerCreador, leerInformeV, leerPlan, leerRetoque, leerSemana, leerSesion } from '../src/ia/trabajos';
import { edadDe, estadoInicial, type Partido } from '../src/modelo';
import { arbitros, justos, marcador, minutosDe, partidoNuevo, temporada } from '../src/partidos';
import { proponerOnce } from '../src/perfil';
import { planBase, planNuevo, planTexto } from '../src/planes';
import { deIso, iso, jugadoresDe, lunesDe, minutosDe as dura, suma } from '../src/reglas';
import { charlaBase, CUANDO, datosDe, duraCharla, guionBase, senales, TEMAS, type Cuando, type Tema } from '../src/seguimiento';
import { proponerSemana, sesionDe } from '../src/semana';
import { contraste, oscurecer, sobre } from '../src/tema';
import { contar } from '../src/video';

const HOY = new Date(), e = estadoEjemplo(HOY);
describe('banco de tareas', () => {
  it('tiene tareas de sobra, sin repetir y completas', () => {
    expect(BANCO.length).toBeGreaterThan(160); expect(new Set(TAREAS_BASE.map((t) => t.id)).size).toBe(TAREAS_BASE.length); expect(new Set(TAREAS_BASE.map((t) => t.titulo)).size).toBe(TAREAS_BASE.length);
    const p = new Set(PRINCIPIOS.flatMap((g) => g.xs.map((x) => x[0]))), mal: string[] = [];
    for (const t of BANCO) { if (t.reglas.length < 25 || !t.objetivo || !t.conBalon || !t.sinBalon || !t.masFacil || !t.masDificil) mal.push(`${t.titulo}: incompleta`); if (!jugadoresDe(t)) mal.push(`${t.titulo}: sin gente`); if (dura(t) > 40) mal.push(`${t.titulo}: ${dura(t)} min`); for (const c of t.contenidos ?? []) if (!p.has(c)) mal.push(`${t.titulo}: ${c}`); }
    expect(mal).toEqual([]); expect(FAMILIAS).toContain('Porteros');
  });
  it('nadie encima de otro y todo dentro del campo', () => {
    const mal: string[] = []; for (const t of BANCO) { const js = t.fichas.filter((f) => ['propio', 'rival', 'portero', 'comodin'].includes(f.e)), k = 1 / Math.min(2, Math.max(1.05, t.largo / t.ancho)); for (const f of t.fichas) if (f.x < 0 || f.x > 100 || f.y < 0 || f.y > 100) mal.push(`${t.titulo} fuera ${f.e}${f.n}`); js.forEach((a, i) => js.slice(i + 1).forEach((b) => { if (Math.hypot(a.x - b.x, (a.y - b.y) * k) < 4.6) mal.push(`${t.titulo}: ${a.n} y ${b.n}`); })); }
    expect(mal).toEqual([]);
  });
  it('un pase no atraviesa a un rival', () => {
    const mal: string[] = []; for (const t of BANCO) { const k = 1 / Math.min(2, Math.max(1.05, t.largo / t.ancho)); for (const a of t.acciones.filter((x) => x.tipo === 'pase')) for (const r of t.fichas.filter((f) => f.e === 'rival')) { const dx = a.x2 - a.x1, dy = (a.y2 - a.y1) * k, l = dx * dx + dy * dy || 1, u = ((r.x - a.x1) * dx + (r.y - a.y1) * k * dy) / l; if (u < 0.08 || u > 0.92) continue; if (Math.hypot(a.x1 + u * dx - r.x, a.y1 * k + u * dy - r.y * k) < 2.4) mal.push(`${t.titulo}: rival ${r.n}`); } }
    expect(mal).toEqual([]);
  });
  it('hay tareas para cada edad', () => { for (const a of [7, 9, 11, 13]) expect(TAREAS_BASE.filter((t) => t.edadMin <= a).length).toBeGreaterThan(20); });
});
describe('creador sin IA', () => {
  it('entiende el encargo', () => { const x = leerEncargo(e, 'Hazme 4 tareas de presión tras pérdida, con 16 jugadores'); expect([x.n, x.gente]).toEqual([4, 16]); const r = traer(e, x); expect(r).toHaveLength(4); expect(r.filter((t) => t.momento === 'tr_def' || t.contenidos?.includes('cinco')).length).toBeGreaterThanOrEqual(2); expect(new Set(r.map((t) => t.titulo.split(':')[0])).size).toBe(4); });
  it('respeta la edad y el grupo', () => { const n = { ...e, equipo: { ...e.equipo, categoria: 'prebenjamin' as const, vienen: 8 } }; for (const t of traer(n, leerEncargo(n, '3 rondos'))) { expect(t.edadMin).toBeLessThanOrEqual(7); expect(jugadoresDe(t)).toBeLessThanOrEqual(8); expect(t.minutos).toBeLessThanOrEqual(4); } });
  it('cambia lo que se pide', () => { const t = BANCO[20], r = retocar(t, 'más espacio, dos comodines y series de 3 minutos'); expect(r.t.largo).toBeGreaterThan(t.largo); expect(r.t.fichas.length).toBe(t.fichas.length + 2); expect(r.t.minutos).toBe(3); expect(r.hecho).toHaveLength(3); expect(retocar(t, 'hola').hecho).toEqual([]); });
  it('viste con la plantilla sin repetir dorsales', () => { const t = vestir(e, adaptar(TAREAS_BASE.find((x) => x.momento === 'partido')!, 15)), ns = t.fichas.filter((f) => ['propio', 'rival', 'portero'].includes(f.e)).map((f) => f.n); expect(new Set(ns).size).toBe(ns.length); });
  it('el contexto para la IA no lleva nombres', () => { const c = contexto(e); for (const j of e.jugadores) expect(c).not.toMatch(new RegExp(`(^|[^\\p{L}])${j.nombre}($|[^\\p{L}])`, 'u')); });
});
describe('respuestas de la IA', () => {
  const T = { titulo: 'Rondo', reglas: 'Conservan', momento: 'org_of', fichas: [{ e: 'propio', n: '4', x: 200, y: -5 }, { e: 'dragon', x: 1, y: 1 }], trazos: [{ tipo: 'zona', pts: [10, 10] }], contenidos: ['cinco', 'inventado'], largo: 9999 };
  it('limpia una tarea', () => { const t = comprobarTarea(T); expect(t.fichas).toHaveLength(1); expect([t.fichas[0].x, t.fichas[0].y, t.largo]).toEqual([99, 2, 110]); expect(t.contenidos).toEqual(['cinco']); expect(t.trazos![0].pts).toHaveLength(4); });
  it('crea, cambia y quita', () => { const a = [comprobarTarea(T), comprobarTarea({ ...T, titulo: 'B' })], r = leerCreador(`Claro:\n${JSON.stringify({ respuesta: 'Listo', cambiar: [{ n: 2, tarea: { ...T, titulo: 'C' } }, { n: 9, tarea: T }], crear: [T, { titulo: 'sin reglas' }], quitar: [1] })}\nfin`, a); expect(r.tareas.map((t) => t.titulo)).toEqual(['C', 'Rondo']); expect(r.tareas[0].id).toBe(a[1].id); });
  it('redibujar no toca el texto', () => { const t = BANCO[3], r = leerRetoque(JSON.stringify({ respuesta: 'ok', tarea: { ...T, titulo: 'Otro' } }), t, true); expect([r.t.titulo, r.t.reglas]).toEqual([t.titulo, t.reglas]); expect(r.t.fichas).toHaveLength(1); });
  it('rechaza lo vacío', () => { expect(() => leerSemana('{}', '2026-09-14', ['2026-09-15'], 70)).toThrow(); expect(() => leerPlan('nada', planNuevo(e))).toThrow(); expect(() => leerInformeV('{"fases":[]}')).toThrow(); expect(() => leerSesion('{"bloques":[{"id":"no-existe","minutos":10}]}', e)).toThrow(); });
});
describe('semana y sesiones', () => {
  const l = lunesDe(HOY), w = proponerSemana(e, l, 70);
  it('cada entreno lleva objetivo, motivo y contenidos', () => { expect(Object.keys(w.dias).length).toBeGreaterThan(0); for (const d of Object.values(w.dias)) expect(d.objetivo && d.porque && d.contenidos.length).toBeTruthy(); });
  it('las prioridades dicen de dónde salen', () => { expect(w.prioridades.length).toBeGreaterThan(1); for (const p of w.prioridades) expect(p.porque.length).toBeGreaterThan(10); expect(proponerSemana(e, l, 100).prioridades.every((p) => p.de === 'propio')).toBe(true); });
  it('la sesión dura lo previsto y trabaja sus contenidos', () => { for (const [f, d] of Object.entries(w.dias)) { const s = sesionDe(e, f, d); expect(suma(s.bloques)).toBe(e.equipo.duracion); const cs = s.bloques.flatMap((b) => TAREAS_BASE.find((t) => t.id === b.tareaId)?.contenidos ?? []); expect(cs.some((c) => d.contenidos.includes(c)), `${f} ${d.contenidos}`).toBe(true); } });
  it('un equipo recién creado también recibe semana', () => { const n = { ...estadoInicial(), listo: true }, s = proponerSemana(n, l, 70); expect(Object.keys(s.dias).length).toBe(3); expect(sesionDe(n, Object.keys(s.dias)[0], Object.values(s.dias)[0]).bloques.length).toBeGreaterThan(3); });
  it('cuenta los días hasta el partido', () => { const p = e.partidos.find((x) => x.estado === 'previo')!; expect(md(e, p.fecha)).toBe('MD'); const v = deIso(p.fecha); v.setDate(v.getDate() - 1); expect(md(e, iso(v))).toBe('MD-1'); });
});
describe('partidos', () => {
  const j = e.jugadores, p: Partido = { ...partidoNuevo(e, '2026-09-20'), partes: 2, minutos: 40, minimo: 20, convocados: j.slice(0, 14).map((x) => x.id), once: { 1: j[0].id, 9: j[8].id }, estado: 'acabado', parte: 2, duraciones: [2400, 2400], eventos: [{ id: 'a', parte: 2, seg: 600, tipo: 'cambio', jug: j[8].id, jug2: j[11].id }, { id: 'b', parte: 1, seg: 60, tipo: 'gol', jug: j[8].id }, { id: 'c', parte: 2, seg: 60, tipo: 'golrival' }] };
  it('reparte los minutos con los cambios', () => { const m = minutosDe(p).seg; expect([m[j[0].id], m[j[8].id], m[j[11].id]]).toEqual([4800, 3000, 1800]); expect(marcador(p)).toEqual({ gf: 1, gc: 1 }); });
  it('avisa de quien no llega al mínimo', () => { expect(justos({ ...p, estado: 'pausa', duraciones: [2400], acum: 1500, eventos: [] }).map((x) => x.id)).toContain(j[11].id); });
  it('propone un once completo y sin repetir', () => { const o = Object.values(proponerOnce(e, e.partidos.find((x) => x.estado === 'previo')!)); expect(o).toHaveLength(11); expect(new Set(o).size).toBe(11); });
  it('suma la temporada y los árbitros', () => { const t = temporada(e); expect(t.n).toBe(2); expect(t.r.g + t.r.e + t.r.p).toBe(2); expect(arbitros(e.partidos)[0].n).toBe(2); });
});
describe('plan, vídeo y calendario', () => {
  it('el plan usa el análisis del rival y el modelo propio', () => { const p = planBase(e, planNuevo(e)); expect(p.danar.join(' ')).toMatch(/lateral izquierdo/); expect(p.con[0]).toMatch(/Salimos en corto/); expect(p.charla).toHaveLength(4); expect(planTexto(p)).toContain('*Con balón*'); });
  it('sin datos no se inventa nada del rival', () => { const n = estadoInicial(); expect(planBase(n, planNuevo(n)).danar[0]).toMatch(/Sin datos/); });
  it('cuenta jugadas con prudencia', () => { const r = contar(e.videos[0], e.etiquetas); expect(r.find((x) => x.e.id === 'superan')!.n).toBe(4); expect(r.every((x) => x.n >= 5 || x.peso === 'indicio')).toBe(true); });
  it('hace un calendario válido', () => { const c = ics(avisos(e, iso(HOY), 14)); expect(c).toMatch(/^BEGIN:VCALENDAR\r\n/); expect(c.split('BEGIN:VEVENT').length).toBe(c.split('END:VEVENT').length); expect(c.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true); });
});
describe('seguimiento y charlas', () => {
  it('pone primero lo que toca revisar', () => { const s = senales(e, iso(HOY)); expect([s[0].j.dorsal, s[0].tema]).toEqual([14, 'revisar']); });
  it('hay guion para todo, con quien sea y a cualquier edad', () => { for (const c of ['prebenjamin', 'cadete', 'senior'] as const) for (const t of Object.keys(TEMAS) as Tema[]) for (const con of ['jugador', 'familia'] as const) { const n = { ...e, equipo: { ...e.equipo, categoria: c } }, g = guionBase(n, n.jugadores[13], con, t); expect(g.abrir && g.preguntas.length && g.decir.length && g.evitar.length && g.acuerdo && g.siguiente, `${c} ${t} ${con}`).toBeTruthy(); expect(JSON.stringify(g)).not.toMatch(/undefined|\{nombre/); } });
  it('los datos para la IA no llevan el nombre', () => { expect(datosDe(e, e.jugadores[13])).not.toMatch(/Saúl/); });
  it('charlas cortas, más aún con los pequeños', () => { for (const c of ['benjamin', 'juvenil'] as const) for (const k of Object.keys(CUANDO) as Cuando[]) { const n = { ...e, equipo: { ...e.equipo, categoria: c } }, t = charlaBase(n, k, 'Ayudarnos. Pedir el balón. Volver rápido. Otra más', []); expect(duraCharla(t)).toBeLessThan(edadDe(c) <= 11 ? 45 : 60); expect(t).toMatch(/\?/); expect(t).not.toMatch(/\{/); } });
});
it('los colores del club siempre se leen', () => { for (const c of ['#ffffff', '#ffe600', '#00ff88', '#7a1733', 'basura']) expect(contraste(oscurecer(c), '#ffffff')).toBeGreaterThanOrEqual(6); for (const c of ['#ffffff', '#111111', '#e0b13c']) expect(contraste(c, sobre(c))).toBeGreaterThan(4.5); });
