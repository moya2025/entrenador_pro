// La liga del equipo: calendario, clasificación, goleadores y sanciones. Los datos los trae quien entrena; aquí se leen y se cruzan.
import { GUION } from './programa';
import { marcador, partidoNuevo, seJuega } from './partidos';
import { jugadorNuevo, nuevoId, type EquipoL, type Estado, type FilaL, type Liga, type Partido, type PartidoL } from './modelo';
import { deIso, enTexto } from './reglas';

export const llano = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9:,\n-]+/g, ' ').trim();
export const equipoL = (L: Liga | undefined, id?: string): EquipoL | undefined => L?.equipos.find((x) => x.id === id);
export const nombreL = (L: Liga | undefined, id: string) => equipoL(L, id)?.n ?? id;
export const filaL = (L: Liga | undefined, id?: string): FilaL | undefined => L?.tabla.find((x) => x.eq === id);
export const jugadoL = (x: PartidoL) => x.gl !== undefined && x.gv !== undefined;
export const mios = (L: Liga) => L.partidos.filter((x) => x.l === L.propio || x.v === L.propio);
const otro = (L: Liga, x: PartidoL) => (x.l === L.propio ? x.v : x.l);
const COLORES = ['blanc', 'negr', 'roj', 'azul marino', 'celeste', 'azul', 'verde', 'amarill', 'naranja', 'morad', 'gris', 'rosa'];
const color = (t: string) => { const s = llano(t).split(',')[0]; return COLORES.map((c) => [s.indexOf(c), c] as const).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0])[0]?.[1] ?? ''; };
/** Fuera de casa cambia quien visita. */
export const ropa = (L: Liga, rival: string, casa: boolean) => { const yo = equipoL(L, L.propio), r = equipoL(L, rival); if (!yo || !r) return ''; return !casa && yo.dos && color(yo.uno) === color(r.uno) ? yo.dos : yo.uno; };

/** El motivo, si se sabe. Si no, lo que se puede decir sin inventar. */
export const motivoL = (L: Liga, x: PartidoL) => x.motivo || (x.est === 'retirado' ? `${nombreL(L, [x.l, x.v].find((q) => equipoL(L, q)?.retirado) ?? otro(L, x))} se ha retirado de la competición.` : x.est ? `En la web de la federación consta como ${x.est}. No pone el motivo.` : undefined);
/** Más de cuatro días de diferencia es un aplazamiento; menos, el ajuste normal entre sábado y domingo. */
export const seAplaza = (a: string, b: string) => Math.abs(+deIso(a) - +deIso(b)) > 4 * 864e5;
/** Con partidos en sábado, los textos ya escritos no pueden decir «domingo». */
const sinDomingo = (t?: string) => t?.replace(/\bdel domingo\b/g, 'del partido').replace(/\bel domingo\b/g, 'en el partido') ?? '';
/** Cierra las gestiones que ya no hacen falta y abre las nuevas, sin repetir. */
export const ponGestiones = (gs: Estado['gestiones'], l: Pick<Liga, 'cierra' | 'abre'>): Estado['gestiones'] => { const c = new Set(l.cierra), hay = new Set(gs.map((g) => g.t)); return [...gs.map((g) => (c.has(g.t) ? { ...g, hecho: true } : g)), ...(l.abre ?? []).filter(([t]) => !hay.has(t)).map(([t, vence, grupo, nota]) => ({ id: nuevoId(), t, vence, grupo, nota, hecho: false }))]; };
/** Mete la liga en el equipo: crea o corrige partidos, añade fichas que falten y respeta todo lo que ya has hecho. */
export function sincroniza(e: Estado, L: Liga): Estado {
  const v = e.liga, l: Liga = v ? { ...L, partidos: L.partidos.map((x) => { const y = v.partidos.find((z) => z.l === x.l && z.v === x.v); return y && jugadoL(y) && !jugadoL(x) ? { ...x, gl: y.gl, gv: y.gv } : x; }) } : L;
  let ps = [...e.partidos];
  for (const x of mios(l)) {
    const rid = otro(l, x), r = equipoL(l, rid)!, casa = x.l === l.propio, i = ps.findIndex((p) => p.casa === casa && (p.rivalId === rid || (!p.rivalId && Math.abs(+deIso(p.fecha) - +deIso(x.f)) < 9 * 864e5 && (llano(p.rival).includes(llano(r.n).split(' ').filter((w) => w.length > 3)[0] ?? '?') || llano(p.rival) === llano(r.oficial))))), ya = ps[i];
    const base = { fecha: x.f, hora: x.h ?? ya?.hora ?? '', rival: r.n, rivalId: rid, jornada: x.j, lugar: casa ? equipoL(l, l.propio)!.campo : r.campo, cesped: casa ? equipoL(l, l.propio)!.cesped : r.cesped }, fin = jugadoL(x) ? { estado: 'acabado' as const, final: (casa ? [x.gl!, x.gv!] : [x.gv!, x.gl!]) as [number, number] } : {};
    // No se borra: queda a la vista, con su motivo. Si lo has escrito tú, se respeta.
    if (x.est && !jugadoL(x)) { const vx = v?.partidos.find((z) => z.l === x.l && z.v === x.v), suyo = ya?.motivo && !(vx && ya.motivo === motivoL(v!, vx)) ? ya.motivo : '', no = { estado: x.est === 'retirado' ? 'anulado' as const : 'aplazado' as const, antes: x.antes, motivo: suyo || motivoL(l, x) }; if (!ya) ps.push({ ...partidoNuevo(e, x.f), ...base, hora: x.h ?? '', casa, equipacion: ropa(l, rid, casa), convocados: [], ...no }); else if (ya.estado === 'previo' || !seJuega(ya)) ps[i] = { ...ya, ...base, ...no }; continue; }
    if (!ya) ps.push({ ...partidoNuevo(e, x.f), ...base, hora: x.h ?? '', casa, equipacion: ropa(l, rid, casa), convocados: [], ...(x.antes ? { antes: x.antes, motivo: x.motivo } : {}), ...fin });
    else if (!seJuega(ya)) ps[i] = 'estado' in fin ? { ...ya, ...base, ...fin } : ya.estado === 'aplazado' && x.f !== ya.fecha ? { ...ya, ...base, estado: 'previo', antes: ya.antes ?? ya.fecha, motivo: ya.motivo || x.motivo } : { ...ya, jornada: x.j, rivalId: rid };
    else if (ya.estado === 'previo') ps[i] = { ...ya, ...base, ...(x.antes || (ya.rivalId && seAplaza(ya.fecha, x.f)) ? { antes: ya.antes ?? x.antes ?? ya.fecha, motivo: ya.motivo || x.motivo } : {}), equipacion: ya.rivalId ? ya.equipacion : ropa(l, rid, casa), ...fin };
    else if (ya.estado === 'acabado' && !ya.eventos.length && 'final' in fin) ps[i] = { ...ya, jornada: x.j, rivalId: rid, final: fin.final };
    else ps[i] = { ...ya, jornada: x.j, rivalId: rid };
  }
  const js = [...e.jugadores];
  for (const q of l.plantilla ?? []) { const i = js.findIndex((j) => j.dorsal === q.d); if (i < 0) js.push({ ...jugadorNuevo(q.d), nombre: q.n, puesto: q.p || 'Interior', ...(q.p ? {} : { porVer: true }), pie: /izquierdo/.test(q.p) ? 'izquierdo' : 'derecho' }); else if (!js[i].nombre) js[i] = { ...js[i], nombre: q.n, ...(q.p ? { puesto: q.p } : { porVer: true }) }; }
  const dias = mios(l).filter((x) => !jugadoL(x) && !x.est).map((x) => (deIso(x.f).getDay() + 6) % 7), dia = [...new Set(dias)].sort((a, b) => dias.filter((d) => d === b).length - dias.filter((d) => d === a).length)[0];
  return { ...e, liga: { ...l, plantilla: undefined, cierra: undefined, abre: undefined }, partidos: ps, jugadores: js.sort((a, b) => a.dorsal - b.dorsal), equipo: { ...e.equipo, competicion: l.nombre, diaPartido: dia ?? e.equipo.diaPartido },
    gestiones: ponGestiones(e.gestiones, l),
    sesiones: e.sesiones.map((s) => (s.hecha || !/domingo/i.test(JSON.stringify(s)) ? s : { ...s, bloques: s.bloques.map((q) => ({ ...q, detalle: sinDomingo(q.detalle) })), ...(s.guion?.n ? { guion: GUION(s.guion.n) ?? s.guion } : {}) })) };
}
/** «Pau Ferrer» es el «FERRER SOLÀ, PAU» del acta. */
const suNombre = (corto: string, largo: string) => { const c = llano(corto).split(' ').filter((w) => w.length > 2), l = new Set(llano(largo).split(' ')); return c.length > 1 && c.every((w) => l.has(w)); };
/** Sanciones propias que siguen vivas: solo descuentan los partidos jugados después del comité. */
export function sancionados(e: Pick<Estado, 'liga' | 'partidos' | 'jugadores'>, hasta = '9999'): { id: string; quedan: number; f: string }[] {
  const L = e.liga; if (!L) return [];
  return L.sanciones.filter((s) => s.eq === L.propio).flatMap((s) => { const j = e.jugadores.find((x) => (s.dorsal ? x.dorsal === s.dorsal : suNombre(x.nombre, s.n))), n = e.partidos.filter((p) => p.estado === 'acabado' && p.tipo === 'liga' && p.fecha > s.f && p.fecha < hasta).length; return j && s.partidos > n ? [{ id: j.id, quedan: s.partidos - n, f: s.f }] : []; });
}
const f1 = (n: number) => n.toFixed(1).replace('.', ',');
export interface FichaRival { eq: EquipoL; fila?: FilaL; claves: string[]; antes?: { p: PartidoL; gf: number; gc: number }; goleadores: Liga['goleadores']; bajas: number; ropa: string }
export function rivalDe(L: Liga, id: string, casa: boolean): FichaRival | null {
  const eq = equipoL(L, id); if (!eq) return null;
  const fila = filaL(L, id), yo = filaL(L, L.propio), c: string[] = [], a = mios(L).find((x) => jugadoL(x) && otro(L, x) === id), med = L.tabla.length ? L.tabla.reduce((s, x) => s + x.gf, 0) / Math.max(1, L.tabla.reduce((s, x) => s + x.pj, 0)) : 0, gol = L.goleadores.filter((g) => g.eq === id);
  if (fila?.pj) {
    const gf = fila.gf / fila.pj, gc = fila.gc / fila.pj, u = [...fila.racha];
    c.push(`${fila.pos}.º con ${fila.pts} puntos${yo ? `, ${Math.abs(fila.pts - yo.pts)} ${fila.pts >= yo.pts ? 'más' : 'menos'} que vosotros` : ''}.`);
    c.push(`Marca ${f1(gf)} por partido (${gf > med * 1.25 ? 'mucho para este grupo: defended juntos y con paciencia' : gf < med * 0.75 ? 'poco: podéis adelantar el bloque' : 'en la media del grupo'}) y encaja ${f1(gc)}${gc > med * 1.25 ? ': hay ocasiones para vosotros' : gc < med * 0.75 ? ': tendréis pocas, preparad el balón parado' : ''}.`);
    if (u.length) { const k = (l: string, t: string) => { const n = u.filter((x) => x === l).length; return `${n} ${t}${n === 1 ? '' : 's'}`; }; c.push(`En los últimos ${u.length}: ${k('G', 'ganado')}, ${k('E', 'empatado')} y ${k('P', 'perdido')}.`); };
    if (gol[0]) c.push(`${gol[0].n} ha metido ${gol[0].g} de sus ${fila.gf} goles. Decide quién le vigila.`);
  }
  if (eq.cesped === 'natural' && !casa) c.push('Césped natural: el balón va más lento. Avisa de llevar botas para ese campo.');
  return { eq, fila, claves: c, antes: a && { p: a, gf: a.l === L.propio ? a.gl! : a.gv!, gc: a.l === L.propio ? a.gv! : a.gl! }, goleadores: gol, bajas: L.sanciones.filter((s) => s.eq === id && !L.partidos.some((x) => jugadoL(x) && x.f > s.f && (x.l === id || x.v === id)) && s.f >= ultima(L)).length, ropa: ropa(L, id, casa) };
}
const ultima = (L: Liga) => L.sanciones.reduce((a, s) => (s.f > a ? s.f : a), '');
/** Cómo estáis, en frases. */
export function comoVamos(L: Liga): string[] {
  const y = filaL(L, L.propio); if (!y?.pj) return ['Todavía no hay clasificación cargada.']; const n = L.tabla.length, arriba = L.tabla.find((x) => x.pos === y.pos - 1), abajo = L.tabla.find((x) => x.pos === y.pos + 1);
  const r = [`Vais ${y.pos}.º de ${n}, con ${y.pts} puntos en ${y.pj} partidos.`, `Marcáis ${f1(y.gf / y.pj)} y encajáis ${f1(y.gc / y.pj)} por partido.`];
  if (arriba) r.push(`El de arriba, ${nombreL(L, arriba.eq)}, está a ${arriba.pts - y.pts}${arriba.pj < y.pj ? ' y ha jugado menos' : ''}.`); if (abajo) r.push(`Por detrás, ${nombreL(L, abajo.eq)} está a ${y.pts - abajo.pts}.`);
  const j = mios(L).filter(jugadoL), c = j.filter((x) => x.l === L.propio), pt = (xs: PartidoL[]) => xs.reduce((s, x) => { const d = x.l === L.propio ? x.gl! - x.gv! : x.gv! - x.gl!; return s + (d > 0 ? 3 : d ? 0 : 1); }, 0); if (c.length > 2 && j.length - c.length > 2) r.push(`${pt(c)} puntos en casa y ${pt(j.filter((x) => x.v === L.propio))} fuera.`);
  return r;
}
/** Suma los resultados apuntados a mano a la tabla de la que se partía. */
export function apunta(L: Liga, l: string, v: string, gl: number, gv: number): Liga {
  const ant = L.partidos.find((x) => x.l === l && x.v === v), t = new Map(L.tabla.map((x) => [x.eq, { ...x }]));
  const suma = (a: number, b: number, k: number) => { for (const [id, f, c] of [[l, a, b], [v, b, a]] as const) { const x = t.get(id); if (!x) continue; x.pj += k; x.gf += f * k; x.gc += c * k; if (f > c) { x.g += k; x.pts += 3 * k; } else if (f === c) { x.e += k; x.pts += k; } else x.p += k; if (k > 0) x.racha = (x.racha + (f > c ? 'G' : f === c ? 'E' : 'P')).slice(-5); } };
  if (ant && jugadoL(ant)) suma(ant.gl!, ant.gv!, -1); suma(gl, gv, 1);
  const tabla = [...t.values()].sort((a, b) => b.pts - a.pts || b.gf - b.gc - (a.gf - a.gc) || b.gf - a.gf).map((x, i) => ({ ...x, pos: i + 1 }));
  return { ...L, tabla, partidos: L.partidos.map((x) => (x.l === l && x.v === v ? { ...x, gl, gv, est: undefined } : x)), jornada: Math.max(L.jornada, ant?.j ?? 0) };
}

const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const titulo = (s: string) => s.trim().replace(/(^|[\s-])([a-z])/g, (_, a, b) => a + b.toUpperCase());
const persona = (s: string) => { const [a, n] = s.split(',').map((x) => x.trim()); return titulo(n ? `${n} ${a.split(' ')[0]}` : a); };
const entero = (s: string) => { const [a, n] = s.split(',').map((x) => x.trim()); return titulo(n ? `${n} ${a}` : a); };
export type Leido = { liga: Liga; tipo: 'clasificación' | 'partidos' | 'goleadores' | 'sanciones'; n: number };
/** Entiende el texto copiado de la página oficial, sea de la pantalla que sea. */
export function leerPegado(texto: string, L: Liga, hoy: string): Leido | null {
  let s = ' ' + llano(texto).replace(/\s+/g, ' ') + ' ';
  for (const q of [...L.equipos].sort((a, b) => b.oficial.length - a.oficial.length)) s = s.split(' ' + llano(q.oficial) + ' ').join(` @${q.id}@ `);
  const fechas = [...s.matchAll(/(\d{1,2}) (?:de )?([a-z]+)(?: de)? (\d{4})/g)].flatMap((m) => { const k = MES.indexOf(m[2]); return k < 0 ? [] : [{ i: m.index, f: `${m[3]}-${String(k + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}` }]; }), dia = (i: number) => fechas.filter((x) => x.i < i).at(-1)?.f;
  if (/comite de competicion/.test(s)) {
    const f = fechas[0]?.f ?? hoy, xs = [...s.matchAll(/@([a-z]+)@([^@]*)/g)].flatMap((m) => [...m[2].replace(/articulo:? ?[\d-]+/g, '|').matchAll(/([a-z' -]+, ?[a-z' -]+?) (\d{1,2}) partidos?/g)].map((q) => ({ f, eq: m[1], n: m[1] === L.propio ? entero(q[1]) : '', partidos: +q[2] })));
    return xs.length ? { tipo: 'sanciones', n: xs.length, liga: { ...L, fecha: hoy, sanciones: [...L.sanciones.filter((x) => x.f !== f), ...xs].sort((a, b) => b.f.localeCompare(a.f)).slice(0, 60) } } : null;
  }
  const tb = [...s.matchAll(/@([a-z]+)@ ((?:-?\d+ ){7,8})((?:[gep] ){0,5})/g)].map((m, i) => { const n = m[2].trim().split(' ').map(Number); return { eq: m[1], pos: i + 1, pts: n[0], pj: n[1], g: n[2], e: n[3], p: n[4], gf: n[5], gc: n[6], racha: m[3].replace(/ /g, '').toUpperCase() }; }).filter((x) => x.pj === x.g + x.e + x.p);
  if (tb.length >= Math.min(6, L.equipos.length)) return { tipo: 'clasificación', n: tb.length, liga: { ...L, fecha: hoy, tabla: tb.map((x) => ({ ...x, racha: x.racha || filaL(L, x.eq)?.racha || '' })), jornada: Math.max(L.jornada, ...tb.map((x) => x.pj)) } };
  const go = [...s.matchAll(/ \d{1,3} (?:foto de [a-z', -]+? )?([a-z][a-z', -]{2,60}?) @([a-z]+)@ (\d{1,2}) (\d{1,3}) (\d{1,2})(?= )/g)].map((m) => ({ n: persona(m[1]), eq: m[2], pj: +m[3], g: +m[4], pen: +m[5] }));
  if (go.length >= 3) return { tipo: 'goleadores', n: go.length, liga: { ...L, fecha: hoy, goleadores: go } };
  const eq = [...s.matchAll(/@([a-z]+)@/g)]; let l = L, n = 0;
  for (let k = 0; k + 1 < eq.length; k++) {
    const a = eq[k], b = eq[k + 1], x = l.partidos.find((y) => y.l === a[1] && y.v === b[1]); if (!x) continue;
    const mid = s.slice(a.index + a[0].length, b.index), fin = s.slice(b.index + b[0].length, eq[k + 2]?.index ?? s.length), m1 = mid.match(/ (\d{1,2}) (?!de )/), f1b = fin.match(/^\D{0,12}(\d{1,2}) (?!de |\w+ de 20)/), dos = fin.match(/^ (\d{1,2}) ?-? ?(\d{1,2}) /), h = fin.match(/(\d{1,2}:\d\d)/)?.[1] ?? mid.match(/(\d{1,2}:\d\d)/)?.[1], r = m1 && f1b ? [+m1[1], +f1b[1]] : !m1 && dos ? [+dos[1], +dos[2]] : null, d = dia(a.index), est = /retirad/.test(fin.slice(0, 60)) ? 'retirado' as const : /aplazad/.test(fin.slice(0, 60)) ? 'aplazado' as const : /suspendid/.test(fin.slice(0, 60)) ? 'suspendido' as const : undefined;
    if (r || h || est) { n++; l = { ...l, partidos: l.partidos.map((y) => (y === x ? { ...y, ...(d ? { f: d } : {}), ...(h ? { h: h.padStart(5, '0') } : {}), ...(r && !est ? { gl: r[0], gv: r[1], est: undefined } : est ? { est } : {}) } : y)) }; k++; }
  }
  return n ? { tipo: 'partidos', n, liga: { ...l, fecha: hoy } } : null;
}
/** Lleva a la liga el resultado de un partido cerrado en la aplicación. */
export function cierraPartido(e: Estado, p: Partido): Estado {
  const L: Liga | undefined = e.liga; if (!L || !p.rivalId || p.tipo !== 'liga') return e; const m = marcador(p), x = mios(L).find((y) => (p.casa ? y.v : y.l) === p.rivalId && (p.casa ? y.l : y.v) === L.propio);
  // Si la tabla pegada ya cuenta ese partido, se guarda el resultado sin sumarlo otra vez.
  if (!x || (!jugadoL(x) && (filaL(L, L.propio)?.pj ?? 0) > mios(L).filter(jugadoL).length)) return { ...e, liga: { ...L, partidos: L.partidos.map((y) => (y === x ? { ...y, gl: p.casa ? m.gf : m.gc, gv: p.casa ? m.gc : m.gf } : y)) } };
  return { ...e, liga: p.casa ? apunta(L, L.propio, p.rivalId, m.gf, m.gc) : apunta(L, p.rivalId, L.propio, m.gc, m.gf) };
}
export const cuentaLiga = (L: Liga) => `${comoVamos(L).join(' ')} Datos del ${enTexto(L.fecha).replace(/^\w+ /, '')}.`;
/** Primera carga, sin nada previo: monta los equipos desde la clasificación copiada. */
export function ligaDesdeTabla(texto: string, hoy: string): Liga | null {
  const xs = [...texto.replace(/[\t ]+/g, ' ').matchAll(/(?:^|\n) ?(\d{1,2})\s+(\D[^\n]*?|\D[^\n]*?\n[^\n\d][^\n]*?)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)(?:\s+-?\d+)?((?:\s+[GEP]\b){0,5})/g)].map((m) => ({ n: m[2].trim(), v: m.slice(3, 10).map(Number), r: m[10].replace(/\s/g, '') })).filter((x) => x.v[1] === x.v[2] + x.v[3] + x.v[4]);
  if (xs.length < 4) return null; const id = (i: number) => 'eq' + String.fromCharCode(97 + Math.floor(i / 26)) + String.fromCharCode(97 + i % 26);
  return { nombre: 'Mi liga', temporada: '', fecha: hoy, jornada: Math.max(...xs.map((x) => x.v[1])), propio: '', fuente: '', equipos: xs.map((x, i) => ({ id: id(i), n: x.n, oficial: x.n, campo: '', dir: '', cesped: 'artificial', uno: '', dos: '' })), partidos: [], tabla: xs.map((x, i) => ({ eq: id(i), pos: i + 1, pts: x.v[0], pj: x.v[1], g: x.v[2], e: x.v[3], p: x.v[4], gf: x.v[5], gc: x.v[6], racha: x.r })), goleadores: [], sanciones: [] };
}
/** Un archivo de liga o una copia de equipo que la lleve dentro. */
export function ligaDeArchivo(texto: string): Liga | null { try { const j = JSON.parse(texto), l = j?.datos?.liga ?? j?.liga ?? j; return Array.isArray(l?.equipos) && Array.isArray(l?.partidos) && Array.isArray(l?.tabla) && typeof l.propio === 'string' ? { goleadores: [], sanciones: [], ...l } : null; } catch { return null; } }
