// Entiende lo que pides y trae tareas del banco, sin IA. Con IA, da el contexto que necesita.
import { nombreP, PRINCIPIOS } from './contenido/principios';
import { visibles } from './evolucion';
import { edadDe, ESTRATEGIAS, MOMENTOS, nuevoId, type Estado, type FichaP, type Momento, type Tarea } from './modelo';
import { DIAS, iso, jugadoresDe, m2PorJugador, minutosDe } from './reglas';
import { proximo, semanaDe } from './partidos';

const llano = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const TEMAS_: [RegExp, Partial<{ m: Momento; f: string[]; p: string[] }>][] = [
  [/tras perd|perdida|perder/, { m: 'tr_def', p: ['cinco', 'frenar'] }], [/contraataque|contra rapid|recuper|robar y/, { m: 'tr_of', f: ['Transiciones'] }], [/salida|salir|construc|iniciar/, { m: 'org_of', f: ['Salida de balón', 'Juego de posición'], p: ['progresar'] }], [/presion alta|presionar|presion/, { m: 'org_def', f: ['Presión'] }], [/bascul|bloque|replieg|defen/, { m: 'org_def', f: ['Defensa', 'Presión'] }],
  [/centro|banda|extremo/, { m: 'finalizacion', p: ['amplitud'] }], [/finaliz|remat|gol|tiro|delanter/, { m: 'finalizacion', f: ['Finalización'] }], [/corner|falta|balon parado|abp|estrategia|penalt|banda en/, { m: 'abp', f: ['Balón parado'] }], [/rondo/, { f: ['Rondos'] }], [/posesi|conserv/, { f: ['Posesión', 'Juego de posición'], m: 'org_of' }], [/posicion/, { f: ['Juego de posición'] }], [/activa|calent/, { m: 'activacion', f: ['Activación'] }], [/portero|portera/, { f: ['Porteros'] }], [/partid|condicion/, { m: 'partido', f: ['Partidos'] }], [/tecnic|control|regate|conduc/, { f: ['Técnica', 'Duelos'] }], [/duelo|uno contra uno|1 ?(c|x|vs) ?1/, { f: ['Duelos'] }], [/velocidad|fuerza|fisic|coordina/, { f: ['Físico'] }],
];
const NUM: Record<string, number> = { una: 1, un: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6 };
export interface Encargo { n: number; gente: number; temas: Partial<{ m: Momento; f: string[]; p: string[] }>[]; texto: string }
export function leerEncargo(e: Estado, q: string): Encargo {
  const s = llano(q), n = s.match(/\b(\d|una?|dos|tres|cuatro|cinco|seis)\s+(?:tareas?|ejercicios?|juegos?|partidos?|rondos?)/), g = s.match(/\b(\d{1,2})\s+(?:jugador|jugadora|nin|chic|futbolista)/), disp = e.jugadores.filter((j) => j.estado === 'disponible' || j.estado === 'tocado').length;
  return { n: n ? NUM[n[1]] ?? Math.min(6, +n[1]) : 3, gente: g ? +g[1] : e.equipo.vienen || disp || 16, temas: TEMAS_.filter(([r]) => r.test(s)).map(([, t]) => t), texto: q };
}
/** Ajusta el espacio a la edad: los pequeños necesitan distancias más cortas. */
export function adaptar(t: Tarea, edad: number): Tarea { const k = edad <= 7 ? 0.75 : edad <= 9 ? 0.82 : edad <= 11 ? 0.9 : 1; return { ...t, largo: Math.max(6, Math.round(t.largo * (t.campo && t.campo !== 'libre' ? 1 : k))), ancho: Math.max(6, Math.round(t.ancho * (t.campo && t.campo !== 'libre' ? 1 : k))), minutos: edad <= 9 ? Math.min(t.minutos, 4) : t.minutos }; }
export const copiaDe = (t: Tarea, origen: Tarea['origen'] = 'propia'): Tarea => ({ ...structuredClone(t), id: nuevoId(), origen });
/** Reparte la plantilla en petos según las fichas de la tarea. Los porteros, a la portería. */
export function vestir(e: Estado, t: Tarea): Tarea {
  const vienen = e.jugadores.filter((j) => j.estado === 'disponible' || j.estado === 'tocado'); if (!vienen.length) return t;
  const por = vienen.filter((j) => j.puesto === 'Portero').map((j) => String(j.dorsal)), res = vienen.filter((j) => j.puesto !== 'Portero').sort((a, b) => a.dorsal - b.dorsal).map((j) => String(j.dorsal)), quedan = [...res];
  const grupo = (f: FichaP) => f.e + (f.color ?? ''), usados: Record<string, string[]> = {}; let kp = 0;
  const toma = (n: string) => { const i = quedan.indexOf(n); return quedan.splice(i >= 0 ? i : 0, 1)[0]; };
  const fichas = t.fichas.map((f) => { if (!['propio', 'rival', 'portero', 'comodin'].includes(f.e)) return f; let n = f.n; if (f.e === 'portero') n = por[kp++] ?? f.n; else if (quedan.length) n = toma(f.n); else return f; (usados[grupo(f)] ??= []).push(n); return { ...f, n }; });
  const NOM: Record<string, [string, string]> = { propio: ['Azul', 'con balón'], rival: ['Naranja', 'en contra'], portero: ['Porteros', ''], comodin: ['Amarillo', 'comodines'] };
  return { ...t, fichas, petos: Object.entries(usados).map(([k, xs]) => { const b = Object.keys(NOM).find((x) => k.startsWith(x))!; return { color: b, t: NOM[b][1] ? `${NOM[b][0]}, ${NOM[b][1]}` : NOM[b][0], quien: xs.join(', ') }; }) };
}
export function traer(e: Estado, en: Encargo, ya: string[] = []): Tarea[] {
  const edad = edadDe(e.equipo.categoria), v = visibles(e), punt = (t: Tarea) => { let p = 0; for (const k of en.temas) { if (k.f?.includes(t.familia ?? '')) p += 6; if (k.m === t.momento) p += 4; p += (k.p ?? []).filter((x) => t.contenidos?.includes(x)).length * 2; } p += (t.contenidos ?? []).filter((x) => e.principios.includes(x)).length * 0.8; const n = jugadoresDe(t); if (n > en.gente) p -= 20; else p += Math.min(3, n / en.gente * 3.5); const val = e.sesiones.flatMap((s) => s.bloques.filter((b) => b.tareaId === t.id).map((b) => s.valor[b.id])); p += val.filter((x) => x === 'bien').length * 0.6 - val.filter((x) => x === 'mal').length * 2; return p + Math.random() * 0.9; };
  const raiz = (t: Tarea) => t.titulo.split(':')[0], c = v.filter((t) => t.edadMin <= edad && !ya.includes(t.titulo)).map((t) => ({ t, p: punt(t) })).sort((a, b) => b.p - a.p), r: Tarea[] = [], fam = new Map<string, number>();
  for (const { t, p } of c) { if (r.length >= en.n || (en.temas.length && p < 3)) break; if (r.some((x) => raiz(x) === raiz(t))) continue; const f = t.familia ?? 'x', tope = en.temas.length === 1 ? 2 : 1; if ((fam.get(f) ?? 0) >= tope && c.length > 20 && r.length < en.n - 1) continue; fam.set(f, (fam.get(f) ?? 0) + 1); r.push(t); }
  for (const { t } of c) if (r.length < en.n && !r.some((x) => raiz(x) === raiz(t))) r.push(t);
  return r.sort((a, b) => jugadoresDe(a) - jugadoresDe(b)).map((t) => vestir(e, { ...copiaDe(adaptar(t, edad)), familia: t.familia }));
}
/** Cambios sencillos sobre una tarea sin IA: «T2 con 12 jugadores», «más espacio», «añade un comodín». */
export function retocar(t: Tarea, q: string): { t: Tarea; hecho: string[] } {
  const s = llano(q), h: string[] = []; let r = { ...t };
  if (/mas espacio|mas grande|amplia/.test(s)) { r = { ...r, largo: Math.round(r.largo * 1.2), ancho: Math.round(r.ancho * 1.2) }; h.push(`espacio de ${r.largo} × ${r.ancho} metros`); }
  if (/menos espacio|mas pequen|reduce el espacio/.test(s)) { r = { ...r, largo: Math.round(r.largo * 0.83), ancho: Math.round(r.ancho * 0.83) }; h.push(`espacio de ${r.largo} × ${r.ancho} metros`); }
  const c = s.match(/(un|dos|1|2) comodin/); if (c && !/quita|sin/.test(s)) { const n = c[1] === 'dos' || c[1] === '2' ? 2 : 1, ps = /fuera|banda/.test(s) ? [[50, 5], [50, 95]] : [[50, 32], [50, 68]]; r = { ...r, fichas: [...r.fichas, ...ps.slice(0, n).map(([x, y]) => ({ id: nuevoId(), e: 'comodin' as const, n: 'C', x, y }))], reglas: `${r.reglas} ${n === 1 ? 'Un comodín juega' : 'Dos comodines juegan'} siempre con quien tiene el balón.` }; h.push(n === 1 ? 'un comodín' : 'dos comodines'); }
  if (/(quita|sin).*comodin/.test(s)) { r = { ...r, fichas: r.fichas.filter((f) => f.e !== 'comodin') }; h.push('sin comodines'); }
  const se = s.match(/series? de (\d{1,2})|(\d{1,2}) ?min/); if (se) { r = { ...r, minutos: Math.min(20, Math.max(1, +(se[1] ?? se[2]))) }; h.push(`series de ${r.minutos} minutos`); } const ns = s.match(/(\d) series/); if (ns) { r = { ...r, series: Math.max(1, +ns[1]) }; h.push(`${r.series} series`); }
  if (/mas intens|mas dific|mas exig/.test(s) && r.masDificil) { r = { ...r, reglas: `${r.reglas} ${r.masDificil}`, rpe: Math.min(10, r.rpe + 1) }; h.push('la versión más difícil'); } if (/mas facil|mas sencill/.test(s) && r.masFacil) { r = { ...r, reglas: `${r.reglas} ${r.masFacil}`, rpe: Math.max(1, r.rpe - 1) }; h.push('la versión más fácil'); } if (/dos toques|2 toques/.test(s)) { r = { ...r, reglas: `${r.reglas} Máximo dos toques.` }; h.push('dos toques'); }
  return { t: r, hecho: h };
}
export const md = (e: Estado, fecha: string): string => { const x = [...semanaDe(e, new Date(fecha + 'T12:00')), ...semanaDe(e, new Date(Date.parse(fecha + 'T12:00') + 6048e5))].find((d) => d.tipo === 'partido' && d.fecha >= fecha); if (!x) return ''; const n = Math.round((Date.parse(x.fecha) - Date.parse(fecha)) / 864e5); const ayer = new Date(Date.parse(fecha + 'T12:00') - (7 - n) * 864e5), hubo = n >= 6 && n < 7 && semanaDe(e, ayer).some((d) => d.tipo === 'partido' && d.fecha === iso(ayer)); return n === 0 ? 'MD' : n > 7 ? '' : n >= 6 ? (hubo ? `MD+${7 - n}` : '') : `MD-${n}`; };

/** Contexto del equipo para la IA. Dorsales y puestos, nunca nombres. */
export function contexto(e: Estado): string {
  const q = e.equipo, hoy = iso(new Date()), p = proximo(e, hoy), v = e.jugadores.filter((j) => j.estado === 'disponible' || j.estado === 'tocado'), no = e.jugadores.filter((j) => j.estado === 'lesionado' || j.estado === 'ausente');
  return [`EQUIPO: ${q.categoria}, edad ${edadDe(q.categoria)}, ${q.genero ?? 'jugadores'}, modalidad ${q.modalidad ?? 'F11'}, sistema ${q.sistema ?? 'sin definir'}${q.competicion ? `, ${q.competicion}` : ''}. Entrenan ${q.vienen || v.length || 16}. Sesión de ${q.duracion} minutos. Espacio: ${q.espacio || 'sin indicar'}. Material: ${q.material || 'conos, petos y balones'}.`,
    `DÍAS: entreno ${q.dias.map((d) => DIAS[d]).join(', ')}; partido ${DIAS[q.diaPartido]}. Hoy es ${DIAS[(new Date().getDay() + 6) % 7]} (${md(e, hoy) || 'sin partido cercano'}).${p ? ` Próximo partido: ${p.fecha} contra ${p.rival || 'rival por decidir'}.${p.plan ? ` Plan: ${p.plan.slice(0, 400)}` : ''}` : ''}`,
    v.length ? `PLANTILLA DISPONIBLE (dorsal puesto): ${v.map((j) => `${j.dorsal} ${j.puesto}${j.estado === 'tocado' ? ' (sin contacto)' : ''}`).join(', ')}.` : '', no.length ? `NO DISPONIBLES: ${no.map((j) => j.dorsal).join(', ')}.` : '',
    e.principios.length ? `PRINCIPIOS DE JUEGO: ${PRINCIPIOS.map((g) => { const x = g.xs.filter((y) => e.principios.includes(y[0])); return x.length ? `${MOMENTOS[g.m]}: ${x.map((y) => y[1]).join(', ')}` : ''; }).filter(Boolean).join('. ')}.` : '', Object.entries(e.modelo).filter(([, x]) => x?.trim()).map(([k, x]) => `${MOMENTOS[k as Momento]}: ${x}`).join(' ')].filter(Boolean).join('\n');
}
export const FORMATO_TAREA = `{"titulo":"","momento":"${Object.keys(MOMENTOS).join('|')}","estrategia":"${ESTRATEGIAS.join('|')}","situacion":"Individual|Grupal|Sectorial|Intersectorial|Colectiva","edadMin":8,"objetivo":"","campo":"libre|f11|medio|area|f8","largo":30,"ancho":20,"series":3,"minutos":4,"pausa":1,"rpe":6,"material":"","reglas":"descripción completa","normas":["norma de provocación"],"conBalon":"consigna con balón","sinBalon":"consigna sin balón","masFacil":"","masDificil":"","errores":["error a corregir"],"contenidos":["${PRINCIPIOS.flatMap((g) => g.xs.map((x) => x[0])).slice(0, 12).join('","')}"],"petos":[{"color":"propio|rival|portero|comodin","t":"Azul, salen jugando","quien":"2, 4, 5"}],"fichas":[{"e":"propio|rival|portero|comodin|balon|cono|porteria|mini|pica|chino|valla|escalera","n":"4","x":20,"y":50}],"acciones":[{"tipo":"pase|conduccion|desmarque|tiro|presion","x1":20,"y1":50,"x2":40,"y2":30}],"trazos":[{"tipo":"zona|texto","pts":[10,10,40,90],"t":"Zona 1","color":"#ffc800"}]}`;
export const REGLAS_TAREA = `Reglas para el dibujo: x e y van de 0 a 100 dentro del espacio de la tarea. El número de fichas y sus dorsales coinciden con el texto. Nadie encima de otro (separación mínima de 7). Los porteros junto a su portería, en x 1 o 99. Un pase no atraviesa a un contrario. Las flechas empiezan donde está quien actúa.
Reglas de fútbol: ajusta espacio, tiempos y dificultad a la edad. Sin colas ni eliminados. Los que tienen molestias, de comodín o sin contacto. Nada de tecnicismos que un jugador de esa edad no entienda.`;
export const resumenT = (t: Tarea, i: number) => `T${i + 1} | ${t.titulo} | ${t.momento} | ${jugadoresDe(t)} jugadores | ${t.largo}x${t.ancho} m | ${m2PorJugador(t)} m² por jugador | ${minutosDe(t)} min | ${t.reglas.slice(0, 260)}`;
export { nombreP };
