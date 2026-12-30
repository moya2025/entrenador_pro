// Alineaciones según cómo es cada uno. Sin IA: puesto, características y una explicación de cada elección.
import type { Estado, Jugador, Partido } from './modelo';
import { temporada } from './partidos';
import { SISTEMAS } from './tactica';

export const RASGOS: Record<string, { t: string; mira: string }> = {
  velocidad: { t: 'Velocidad', mira: 'En la oleada, ¿llega antes que su par?' }, resistencia: { t: 'Resistencia', mira: 'En el último partido, ¿sigue volviendo?' }, duelo: { t: 'Duelo', mira: 'En el uno contra uno, ¿aguanta de pie?' }, aereo: { t: 'Juego aéreo', mira: 'En córners y centros, ¿va y gana?' },
  pase: { t: 'Pase', mira: 'En el rondo, ¿elige bien y con fuerza justa?' }, regate: { t: 'Regate', mira: 'Con espacio, ¿se atreve y se va?' }, remate: { t: 'Remate', mira: 'Cerca del área, ¿acaba la jugada?' }, lectura: { t: 'Lectura del juego', mira: '¿Mira antes de recibir? ¿Está bien colocado?' }, voz: { t: 'Voz', mira: '¿Avisa y ordena a los demás?' },
};
export const NIVEL = ['Por ver', 'A mejorar', 'Bien', 'Destaca'];
type Rol = 'portero' | 'lateral' | 'central' | 'carrilero' | 'pivote' | 'interior' | 'mediapunta' | 'extremo' | 'delantero';
const PIDE: Record<Rol, { p: string[]; r: Record<string, number>; t: string }> = {
  portero: { p: ['Portero'], r: { lectura: 2, voz: 2, pase: 1 }, t: 'portero' }, lateral: { p: ['Lateral derecho', 'Lateral izquierdo'], r: { velocidad: 3, duelo: 3, resistencia: 2, pase: 1 }, t: 'lateral' }, central: { p: ['Central', 'Pivote'], r: { duelo: 3, aereo: 3, lectura: 3, voz: 2, velocidad: 1 }, t: 'central' }, carrilero: { p: ['Lateral derecho', 'Lateral izquierdo', 'Extremo derecho', 'Extremo izquierdo'], r: { resistencia: 4, velocidad: 3, duelo: 2, regate: 1 }, t: 'carrilero' },
  pivote: { p: ['Pivote', 'Central', 'Interior'], r: { lectura: 4, pase: 3, duelo: 2, voz: 1, resistencia: 1 }, t: 'pivote' }, interior: { p: ['Interior', 'Mediapunta', 'Pivote'], r: { resistencia: 3, pase: 3, lectura: 2, duelo: 1 }, t: 'interior' }, mediapunta: { p: ['Mediapunta', 'Interior', 'Delantero'], r: { pase: 3, regate: 2, lectura: 3, remate: 2 }, t: 'mediapunta' }, extremo: { p: ['Extremo derecho', 'Extremo izquierdo', 'Mediapunta', 'Interior'], r: { velocidad: 4, regate: 3, remate: 1, resistencia: 1 }, t: 'extremo' }, delantero: { p: ['Delantero', 'Mediapunta', 'Extremo derecho', 'Extremo izquierdo'], r: { remate: 4, velocidad: 2, aereo: 2, duelo: 1 }, t: 'delantero' },
};
export function rolDe(n: number, x: number, y: number): Rol { const banda = y < 27 || y > 73; if (n === 1) return 'portero'; if (x < 33) return banda ? 'lateral' : 'central'; if (banda) return x < 49 ? 'carrilero' : 'extremo'; return x < 43 ? 'pivote' : x < 56 ? 'interior' : x < 61 ? 'mediapunta' : 'delantero'; }
const zurda = (p: string) => /izquierd/.test(p), diestra = (p: string) => /derech/.test(p);
export interface Hueco { n: string; rol: Rol; lado: 'd' | 'i' | '' }
export const huecos = (s: string): Hueco[] => (SISTEMAS[s] ?? SISTEMAS['1-4-3-3']).p.map(([n, x, y]) => ({ n: String(n), rol: rolDe(n, x, y), lado: y > 73 ? 'd' : y < 27 ? 'i' : '' }));
export function encaje(j: Jugador, h: Hueco): number {
  const q = PIDE[h.rol], pos = (p?: string) => { if (!p) return 0; const i = q.p.indexOf(p); if (i < 0) return 0; const lado = h.lado && ((h.lado === 'd' && zurda(p)) || (h.lado === 'i' && diestra(p))) ? 3 : 0; return [10, 6, 5, 5][i] + (h.rol === 'lateral' || h.rol === 'extremo' || h.rol === 'carrilero' ? (i === 1 ? 4 : 0) : 0) - lado; };
  if ((h.rol === 'portero') !== (j.puesto === 'Portero' || (h.rol === 'portero' && j.puesto2 === 'Portero'))) return h.rol === 'portero' ? -20 : -30;
  const pie = h.lado && h.rol !== 'extremo' ? (j.pie === 'ambos' || (h.lado === 'd') === (j.pie === 'derecho') ? 1 : -1) : 0; let s = 0, t = 0; for (const [k, w] of Object.entries(q.r)) { t += w; const v = j.rasgos?.[k] || 1.8; s += w * v; }
  return Math.max(j.porVer ? 3 : pos(j.puesto), pos(j.puesto2) - 2) + pie + (s / t) * 5;
}
/** El mejor reparto que encuentra: coloca y después prueba cambios hasta que ninguno mejora. */
export function mejorOnce(e: Estado, ids: string[], s: string): { once: Record<string, string>; nota: number } {
  const js = e.jugadores.filter((j) => ids.includes(j.id)), hs = huecos(s), min = Object.fromEntries(temporada(e).filas.map((f) => [f.id, f.min])), mx = Math.max(1, ...Object.values(min));
  const v = (j: Jugador | undefined, h: Hueco) => (j ? encaje(j, h) - (min[j.id] ?? 0) / mx * 0.8 - (j.estado === 'tocado' ? 3 : 0) : -40), pon: (Jugador | undefined)[] = hs.map(() => undefined), libre = [...js];
  const pares = hs.flatMap((h, i) => js.map((j) => ({ i, j, v: v(j, h) }))).sort((a, b) => b.v - a.v || a.j.dorsal - b.j.dorsal); for (const x of pares) if (!pon[x.i] && libre.includes(x.j)) { pon[x.i] = x.j; libre.splice(libre.indexOf(x.j), 1); }
  for (let k = 0, m = true; m && k < 40; k++) { m = false; for (let a = 0; a < hs.length; a++) { for (let b = a + 1; b < hs.length; b++) if (v(pon[b], hs[a]) + v(pon[a], hs[b]) > v(pon[a], hs[a]) + v(pon[b], hs[b]) + 0.01) { [pon[a], pon[b]] = [pon[b], pon[a]]; m = true; } for (let l = 0; l < libre.length; l++) if (v(libre[l], hs[a]) > v(pon[a], hs[a]) + 0.01) { const q = pon[a]; pon[a] = libre[l]; if (q) libre[l] = q; else libre.splice(l, 1); m = true; } } }
  const dentro = hs.map((h, i) => v(pon[i], h)).filter((x) => x > -15); return { once: Object.fromEntries(hs.flatMap((h, i) => (pon[i] ? [[h.n, pon[i]!.id]] : []))), nota: dentro.length ? Math.round(Math.min(100, Math.max(0, dentro.reduce((a, b) => a + b, 0) / hs.length / 25 * 100))) : 0 };
}
/** Por qué cada uno está donde está, y qué le falta al sistema. */
export function porque(e: Estado, once: Record<string, string>, s: string): { n: string; j?: Jugador; t: string; ojo: boolean }[] {
  return huecos(s).map((h) => { const j = e.jugadores.find((x) => x.id === once[h.n]), q = PIDE[h.rol]; if (!j) return { n: h.n, t: `Nadie para ${q.t}.`, ojo: true };
    if (j.porVer) return { n: h.n, j, ojo: true, t: `Aún no sé su puesto: pruébalo de ${q.t} o cámbialo.` }; const suyo = q.p[0] === j.puesto || (q.p[1] === j.puesto && ['lateral', 'extremo', 'carrilero'].includes(h.rol)), b = Object.keys(q.r).filter((k) => j.rasgos?.[k] === 3).map((k) => RASGOS[k].t.toLowerCase()), m = Object.entries(q.r).filter(([k, w]) => w >= 3 && j.rasgos?.[k] === 1).map(([k]) => RASGOS[k].t.toLowerCase()), cambiado = h.lado && ((h.lado === 'd' && zurda(j.puesto)) || (h.lado === 'i' && diestra(j.puesto)));
    return { n: h.n, j, ojo: !suyo || !!m.length || !!cambiado, t: `${suyo ? (cambiado ? `Es ${q.t}, pero del otro lado` : `Es su puesto`) : `Juega de ${q.t}, aunque es ${j.puesto.toLowerCase()}`}${b.length ? `. Destaca en ${b.join(' y ')}` : ''}${m.length ? `. Le costará en ${m.join(' y ')}` : ''}.` }; });
}
export const proponerOnce = (e: Estado, p: Pick<Partido, 'convocados' | 'sistema'>) => mejorOnce(e, p.convocados, p.sistema).once;
export const SEGUNSIS: Record<string, string> = { '1-4-4-2': 'Dos líneas de cuatro: lo más fácil de ordenar en pocos días. Pide dos bandas que vuelvan.', '1-4-3-3': 'Aprieta arriba con tres. Pide un pivote que lea bien y extremos rápidos.', '1-4-2-3-1': 'Dos pivotes protegen el centro. Pide un mediapunta que también defienda.', '1-3-5-2': 'Mucha gente por dentro. Pide dos carrileros con mucho fondo.', '1-5-3-2': 'Protege el área y sale a la contra. Pide delanteros rápidos y paciencia.' };
export const comparaSistemas = (e: Estado, ids: string[]) => Object.keys(SISTEMAS).filter((k) => SISTEMAS[k].tam === (e.equipo.modalidad === 'F8' ? 8 : e.equipo.modalidad === 'F7' ? 7 : 11)).map((s) => { const r = mejorOnce(e, ids, s); return { s, ...r, fuera: porque(e, r.once, s).filter((x) => x.ojo).length }; }).sort((a, b) => b.nota - a.nota);
export const vistos = (j: Jugador) => Object.values(j.rasgos ?? {}).filter(Boolean).length;
