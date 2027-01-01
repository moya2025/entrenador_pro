// La liga se pone al día sola. Una tarea programada deja los datos en el espacio privado de la aplicación y aquí se comprueban y se aplican.
import { cambiar, useEstado, ver } from './almacen';
import { ponHoras } from './agenda';
import { filaL, jugadoL, mios, motivoL, nombreL, sancionados, seAplaza, sincroniza } from './liga';
import type { Estado, FilaL, Liga, PartidoL } from './modelo';
import { enTexto } from './reglas';

type D = Record<string, unknown>;
const FECHA = /^\d{4}-\d{2}-\d{2}$/, HORA = /^([01]\d|2[0-3]):[0-5]\d$/, ent = (x: unknown): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 0 && x < 1000, txt = (x: unknown, n = 80) => (typeof x === 'string' ? x.trim().slice(0, n) : ''), lista = (x: unknown): D[] => (Array.isArray(x) ? x.filter((y): y is D => !!y && typeof y === 'object') : []);
/** Une lo recibido a la liga que ya había. Lo que no cuadra se descarta entero: mejor un dato viejo que uno falso. */
export function juntar(L: Liga, docs: Record<string, D>): { liga: Liga; malos: string[] } {
  const ids = new Set(L.equipos.map((x) => x.id)), malos: string[] = [], n: Liga = { ...L, partidos: [...L.partidos], sanciones: [...L.sanciones] };
  for (const [k, d] of Object.entries(docs)) {
    if (k === 'tabla') {
      const f = lista(d.filas).map((x) => ({ eq: txt(x.eq), pos: x.pos, pts: x.pts, pj: x.pj, g: x.g, e: x.e, p: x.p, gf: x.gf, gc: x.gc, racha: txt(x.racha, 5).toUpperCase().replace(/[^GEP]/g, '') })) as FilaL[], s = (c: 'gf' | 'gc') => f.reduce((a, x) => a + x[c], 0);
      const bien = f.length >= 4 && new Set(f.map((x) => x.eq)).size === f.length && f.every((x) => ids.has(x.eq) && [x.pos, x.pj, x.g, x.e, x.p, x.gf, x.gc].every(ent) && x.pj === x.g + x.e + x.p && Number.isInteger(x.pts) && x.pts <= x.g * 3 + x.e) && Math.abs(s('gf') - s('gc')) <= 6 && f.reduce((a, x) => a + x.pj, 0) >= L.tabla.reduce((a, x) => a + x.pj, 0) - 2;
      if (bien) { n.tabla = f.sort((a, b) => a.pos - b.pos); if (ent(d.jornada)) n.jornada = Math.max(n.jornada, d.jornada); } else malos.push(k);
    } else if (k.startsWith('jornada-')) {
      for (const x of lista(d.partidos)) {
        const i = n.partidos.findIndex((y) => y.l === x.l && y.v === x.v); if (i < 0 || (x.f !== undefined && !FECHA.test(txt(x.f))) || (x.h && !HORA.test(txt(x.h))) || (x.gl !== undefined && x.gl !== null && !(ent(x.gl) && ent(x.gv)))) { malos.push(`${k}: ${txt(x.l)}-${txt(x.v)}`); continue; }
        const est = x.est === 'retirado' || x.est === 'suspendido' || x.est === 'aplazado' ? x.est : undefined, p: PartidoL = { ...n.partidos[i], ...(x.f ? { f: txt(x.f) } : {}), ...(x.h ? { h: txt(x.h) } : {}), est }; if (ent(x.gl) && ent(x.gv) && !est) { p.gl = x.gl; p.gv = x.gv; } if (est === undefined && n.partidos[i].est === 'retirado') p.est = 'retirado'; if (!p.est) delete p.est; const v = n.partidos[i], mo = txt(x.motivo, 200); if (mo) p.motivo = mo; if (FECHA.test(txt(x.antes))) p.antes = txt(x.antes); else if (!jugadoL(v) && seAplaza(v.f, p.f)) p.antes = v.antes ?? v.f; n.partidos[i] = p;
      }
    } else if (k.startsWith('comite-')) {
      const f = k.slice(7), xs = lista(d.sanciones).map((x) => ({ f, eq: txt(x.eq), n: x.eq === L.propio ? txt(x.n) : '', partidos: x.partidos as number, ...(ent(x.dorsal) && x.dorsal ? { dorsal: x.dorsal } : {}) }));
      if (FECHA.test(f) && xs.every((x) => ids.has(x.eq) && ent(x.partidos) && x.partidos > 0)) n.sanciones = [...n.sanciones.filter((x) => x.f !== f), ...xs].sort((a, b) => b.f.localeCompare(a.f)); else malos.push(k);
    } else if (k === 'goleadores') {
      const g = lista(d.lista).map((x) => ({ n: txt(x.n, 40), eq: txt(x.eq), pj: x.pj as number, g: x.g as number, pen: (x.pen ?? 0) as number })); if (g.length && g.every((x) => x.n && ids.has(x.eq) && ent(x.pj) && ent(x.g) && ent(x.pen))) n.goleadores = g.sort((a, b) => b.g - a.g).slice(0, 20); else malos.push(k);
    } else if (k === 'plantilla') {
      const j = lista(d.jugadores).map((x) => ({ d: x.d as number, n: txt(x.n, 40), p: txt(x.p, 30) })); if (j.length > 10 && j.every((x) => ent(x.d) && x.d > 0 && x.d < 100 && x.n) && new Set(j.map((x) => x.d)).size === j.length) n.plantilla = j; else malos.push(k);
    }
  }
  return { liga: n, malos };
}
/** Qué ha cambiado, contado en frases cortas. */
export function novedades(a: Estado, b: Estado): string[] {
  const A = a.liga, B = b.liga; if (!A || !B) return []; const r: string[] = [], fa = filaL(A, A.propio), fb = filaL(B, B.propio);
  for (const x of mios(B)) { const y = A.partidos.find((z) => z.l === x.l && z.v === x.v), riv = nombreL(B, x.l === B.propio ? x.v : x.l); if (jugadoL(x) && !(y && jugadoL(y))) r.push(`Resultado contra ${riv}: ${x.l === B.propio ? `${x.gl} a ${x.gv}` : `${x.gv} a ${x.gl}`}.`); else if (!jugadoL(x) && y && x.est !== y.est && x.est) r.push(`El partido contra ${riv} del ${enTexto(x.f)} ${x.est === 'retirado' ? 'no se juega' : `queda ${x.est}`}. ${motivoL(B, x)}`); else if (!jugadoL(x) && y && (x.f !== y.f || (x.h && x.h !== y.h))) r.push(`${seAplaza(x.f, y.f) ? 'Aplazado' : 'Cambia'} el partido contra ${riv}: ${enTexto(x.f)}${x.h ? `, ${x.h}` : ''}.${seAplaza(x.f, y.f) && x.motivo ? ` ${x.motivo}` : ''}`); }
  if (fa && fb && fa.pos !== fb.pos) r.push(`${fb.pos < fa.pos ? 'Subís' : 'Bajáis'} del ${fa.pos}.º al ${fb.pos}.º.`);
  const sa = new Set(sancionados(a).map((x) => x.id + x.f)); for (const s of sancionados(b)) if (!sa.has(s.id + s.f)) { const j = b.jugadores.find((x) => x.id === s.id)!; r.push(`Sancionado: ${j.mote || j.nombre}, ${s.quedan === 1 ? 'un partido' : `${s.quedan} partidos`}.`); }
  const n = b.jugadores.length - a.jugadores.length; if (n > 0) r.push(n === 1 ? 'Hay un jugador nuevo en la plantilla oficial.' : `Hay ${n} jugadores nuevos en la plantilla oficial.`);
  return r.slice(0, 8);
}
/** Aplica una lectura nueva, una sola vez. */
export function aplicaLectura(e: Estado, docs: Record<string, D>): Estado {
  const u = txt(docs.estado?.ultima, 30); if (!e.liga || !u || u <= (e.liga.ultima ?? '') || docs.estado?.propio !== e.liga.propio) return e;
  const { liga } = juntar(e.liga, docs), c = ponHoras(e.citas, docs.citas?.lista), n = sincroniza(e, { ...liga, fecha: u.slice(0, 10), ultima: u }), nov = [...novedades(e, n), ...c.dice].slice(0, 8); return { ...n, ...(c.citas ? { citas: c.citas } : {}), liga: { ...n.liga!, novedades: nov.length ? nov : e.liga.novedades } };
}
let docs: Record<string, D> = {}, reloj = 0;
const ocupado = (e: Estado) => !!e.campo || e.partidos.some((x) => x.estado === 'juego' || x.estado === 'pausa');
export function repasa() { if (ocupado(ver())) return; const a = ver(), n = aplicaLectura(a, docs); if (n === a) return; cambiar(() => n, true); dispatchEvent(new CustomEvent('aviso', { detail: { t: n.liga!.novedades !== a.liga?.novedades && n.liga!.novedades?.length ? `Liga al día. ${n.liga!.novedades[0]}` : 'Liga al día', deshacer: false } })); }
export let conAuto = false;
export async function arrancarLiga() {
  const c = (window as any).claude; if (!c?.use) return; try { const db = await c.use('db'); if (!db) return; conAuto = true;
    db.collection('liga').onSnapshot((s: any) => { docs = Object.fromEntries((s.docs ?? []).map((x: any) => [x.id, x.data()])); clearTimeout(reloj); reloj = window.setTimeout(repasa, 400); }, () => { /* sin conexión: se reintenta solo */ }); setInterval(repasa, 5000);
  } catch { /* sin espacio privado */ }
}
/** Cuándo toca la próxima lectura: lunes o miércoles por la noche. */
export function proximaLectura(d = new Date()): string { for (let i = 0; i < 8; i++) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i); if ((x.getDay() === 1 || x.getDay() === 3) && (i || d.getHours() < 21)) return x.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', ''); } return ''; }
export const usarLectura = () => useEstado((e) => e.liga?.ultima);
