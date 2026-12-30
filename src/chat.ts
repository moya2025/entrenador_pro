// El chat del equipo, sin entrar en WhatsApp: tú exportas ese chat, o copias mensajes, y se leen aquí, en el dispositivo.
import { llano } from './liga';
import type { Estado, Jugador, Partido } from './modelo';

export interface MensajeW { t: number; quien: string; texto: string }
export type Dice = 'si' | 'no' | 'duda' | 'mirar';
const FECHA = /^\[?(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?,? +(\d{1,2}):(\d\d)(?::\d\d)?\s*([ap])?\.?\s*(?:m\.?)?\]?(?:\s*[-–])?\s+/i, HORA1 = /^\[?(\d{1,2}):(\d\d)(?::\d\d)?\s*([ap])?\.?\s*(?:m\.?)?,? +(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?\]?(?:\s*[-–])?\s+/i;
/** Entiende el archivo de «Exportar chat» de Android y de iPhone, y los mensajes copiados. */
export function leerChat(texto: string, hoy = new Date()): MensajeW[] {
  const r: MensajeW[] = []; let ultimo: MensajeW | null = null;
  for (const l0 of texto.replace(/[\u200e\u200f\u202a-\u202e\ufeff]/g, '').replace(/[\u00a0\u202f]/g, ' ').split(/\r?\n/)) {
    const m = l0.match(FECHA), n = m ? null : l0.match(HORA1), z = m ?? n;
    if (!z) { if (ultimo) ultimo.texto += '\n' + l0; continue; }
    const [d, me, a, h, mi, ap] = m ? [m[1], m[2], m[3], m[4], m[5], m[6]] : [n![4], n![5], n![6], n![1], n![2], n![3]];
    let H = +h; if (ap) H = H % 12 + (ap.toLowerCase() === 'p' ? 12 : 0);
    let año = a ? (+a < 100 ? 2000 + +a : +a) : hoy.getFullYear(); if (!a && +new Date(año, +me - 1, +d) > +hoy + 2 * 864e5) año--;
    const c = l0.slice(z[0].length), q = c.match(/^([^:\n]{1,60}): ?([\s\S]*)$/); if (!q) { ultimo = null; continue; }
    ultimo = { t: +new Date(año, +me - 1, +d, H, +mi), quien: q[1].replace(/^~ ?/, '').trim(), texto: q[2] }; r.push(ultimo);
  }
  return r.map((x) => ({ ...x, texto: x.texto.trim() })).filter((x) => x.texto && !/^<.*(omitid|omitted|Multimedia).*>$|^(imagen|video|vídeo|audio|sticker|foto|GIF) omitid|(eliminaste|se elimin[oó]) este mensaje/i.test(x.texto));
}
/** iPhone entrega un .zip con el texto dentro. Se abre aquí, sin subirlo a ningún sitio. */
export async function textoDeArchivo(f: Blob): Promise<string> {
  const b = new Uint8Array(await f.arrayBuffer()), v = new DataView(b.buffer); if (b.length < 30 || v.getUint32(0, true) !== 0x04034b50) return new TextDecoder().decode(b);
  let fin = b.length - 22; while (fin > 0 && v.getUint32(fin, true) !== 0x06054b50) fin--; if (fin <= 0) throw new Error('No he podido abrir el archivo comprimido.');
  let p = v.getUint32(fin + 16, true); const n = v.getUint16(fin + 10, true);
  for (let i = 0; i < n && v.getUint32(p, true) === 0x02014b50; i++) {
    const met = v.getUint16(p + 10, true), tam = v.getUint32(p + 20, true), ln = v.getUint16(p + 28, true), le = v.getUint16(p + 30, true), lc = v.getUint16(p + 32, true), loc = v.getUint32(p + 42, true), nom = new TextDecoder().decode(b.subarray(p + 46, p + 46 + ln));
    if (/\.txt$/i.test(nom)) { const ini = loc + 30 + v.getUint16(loc + 26, true) + v.getUint16(loc + 28, true), dat = b.slice(ini, ini + tam); return met === 0 ? new TextDecoder().decode(dat) : new Response(new Blob([dat]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text(); }
    p += 46 + ln + le + lc;
  }
  throw new Error('Dentro del archivo no hay ningún chat. Expórtalo «sin archivos».');
}
/** Qué contesta un mensaje. Ante la duda, lo dejo para que lo mires tú. */
export function queDice(texto: string): Dice | null {
  const s = ` ${llano(texto).replace(/[\n,-]/g, ' ').replace(/\s+/g, ' ')} `, corto = s.trim().split(' ').length <= 3;
  if (/ (no se si|no lo se|a lo mejor|quizas?|puede que|depende|en duda|no estoy segur[oa]|luego (te|os) (digo|confirmo)|ya (te|os) (digo|dire|confirmo)|manana (te|os) digo|intentare|creo que) /.test(s)) return 'duda';
  if (/ (no (puedo|puede|podre|podra|podemos|voy|va|ire|ira|llego|estare|estara|vamos|contad|cuentes|cuenten|juego)|imposible|no me es posible|soy baja|sera baja|me es imposible) /.test(s)) return 'no';
  if (/\?/.test(texto)) return null;
  if (/ (voy|ire|ira|va|vamos|alli estare|alli estara|alli estaremos|ahi estare|estare|cuenta conmigo|cuenta con el|contad conmigo|confirmo|confirmado|confirmada|presente|puedo|puede|me apunto) /.test(s) && s.length < 160) return 'si';
  if (corto && /^ (si|sii+|yes|yo) /.test(s)) return 'si'; if (corto && /^ (no|nop) /.test(s)) return 'no';
  if (/^\s*(👍|✅|👌|💪|🙋)[\s\S]{0,8}$/u.test(texto) || (corto && / (ok|okey|vale|perfecto|recibido) /.test(s))) return 'mirar';
  return null;
}
export const SALUD_W = /lesi[oó]n|lesionad|esguince|rotura|fiebre|enferm|m[eé]dico|hospital|urgencias|dolor|me duele|rodilla|tobillo|vomit|v[oó]mit|mareo|contractura|fisio/i;
const palabras = (s: string) => llano(s).split(/[ \n,-]+/).filter((w) => w.length > 2);
/** De quién es ese contacto: lo que ya me dijiste o, si no, el nombre cuando solo encaja con uno. */
export function deQuien(js: Jugador[], quien: string): Jugador | undefined {
  const k = llano(quien), ya = js.find((j) => (j.wa ?? '').split('|').includes(k)); if (ya) return ya; const ws = palabras(quien); if (!ws.length) return undefined;
  const n = js.map((j) => ({ j, n: [...palabras(j.nombre), ...palabras(j.mote ?? '')].filter((w) => ws.includes(w)).length })).filter((x) => x.n).sort((a, b) => b.n - a.n); return n[0] && n[0].n > (n[1]?.n ?? 0) ? n[0].j : undefined;
}
/** Si el mensaje nombra a otro jugador, habla de él: «Adam no puede ir». */
const nombrado = (js: Jugador[], texto: string) => { const ws = palabras(texto), xs = js.filter((j) => { const p = [palabras(j.nombre)[0], ...palabras(j.mote ?? '')]; return p.some((w) => w && ws.includes(w)); }); return xs.length === 1 ? xs[0] : undefined; };
export interface Lectura { desde: number; total: number; resp: { id: string; dice: Dice; texto: string; quien: string }[]; sin: { quien: string; dice: Dice; texto: string }[]; preguntas: { quien: string; texto: string; salud: boolean; t: number }[] }
export function leeRespuestas(e: Pick<Estado, 'jugadores' | 'equipo' | 'chatOtros'>, ms: MensajeW[], p?: Partido): Lectura {
  const yo = palabras(e.equipo.entrenador)[0], mio = (q: string) => /^(tu|you|yo)$/.test(llano(q)) || (!!yo && palabras(q)[0] === yo), aviso = (m: MensajeW) => /^\*?CONVOCATORIA/.test(m.texto);
  let i = -1; ms.forEach((m, k) => { if (aviso(m) && (!p?.rival || llano(m.texto).includes(llano(p.rival)))) i = k; }); if (i < 0) ms.forEach((m, k) => { if (aviso(m)) i = k; });
  const corte = i >= 0 ? i + 1 : ms.findIndex((m) => m.t > (ms.at(-1)?.t ?? 0) - 5 * 864e5), xs = corte < 0 ? [] : ms.slice(corte), otros = new Set(e.chatOtros ?? []), resp = new Map<string, Lectura['resp'][0]>(), sin = new Map<string, Lectura['sin'][0]>(), preg: Lectura['preguntas'] = [];
  xs.forEach((m, k) => {
    if (mio(m.quien) || aviso(m)) return; const d = queDice(m.texto), otro = nombrado(e.jugadores, m.texto), j = d && otro && !(deQuien(e.jugadores, m.quien)?.id === otro.id) && !/ (y yo|voy) /.test(` ${llano(m.texto)} `) ? otro : deQuien(e.jugadores, m.quien);
    if (d && j) { const ya = resp.get(j.id); if (!ya || d !== 'mirar') { resp.delete(j.id); resp.set(j.id, { id: j.id, dice: d, texto: m.texto, quien: m.quien }); } } else if (d && !otros.has(llano(m.quien))) sin.set(m.quien, { quien: m.quien, dice: d, texto: m.texto });
    const salud = SALUD_W.test(m.texto); if ((/[?¿]/.test(m.texto) || salud) && !xs.slice(k + 1).some((y) => mio(y.quien) && y.t - m.t < 2 * 864e5 && y.texto.length > 1 && !salud)) preg.push({ quien: m.quien, texto: m.texto, salud, t: m.t });
  });
  return { desde: xs[0]?.t ?? 0, total: xs.length, resp: [...resp.values()], sin: [...sin.values()], preguntas: preg.slice(-12) };
}
/** Guarda solo la respuesta de cada uno. Los mensajes no se conservan. */
export const ponRespuestas = (p: Partido, r: { id: string; dice: Dice }[]): Partido => ({ ...p, confirma: { ...p.confirma, ...Object.fromEntries(r.filter((x) => x.dice !== 'mirar' && p.convocados.includes(x.id)).map((x) => [x.id, x.dice as 'si' | 'no' | 'duda'])) } });
