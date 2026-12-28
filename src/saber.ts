// De dónde sale lo que el asistente responde. Cada respuesta puede citar su origen.
import { DOCUMENTOS, ENTREVISTAS, FISICO, JUEGO, LICENCIAS, PSICO, RUTINAS } from './contenido/biblioteca';
import { GUIAS } from './contenido/guias';
import type { Estado } from './modelo';

export interface Trozo { id: string; grupo: string; t: string; texto: string; f: { t: string; u?: string }[] }
export const GRUPOS: Record<string, { t: string; d: string }> = {
  propio: { t: 'Tus apuntes', d: 'Lo que tú le enseñas. Pesa más que el resto.' },
  licencias: { t: 'Licencias C, B, A y Pro', d: 'Páginas de UEFA y convocatorias de federación.' },
  fisico: { t: 'Preparación física', d: 'Estudios y guías de calentamiento, fuerza y carga.' },
  psico: { t: 'Psicología', d: 'Modelo de las 5 C y guías de comunicación con jóvenes.' },
  juego: { t: 'Juego', d: 'Reglas, espacios y formas de jugar.' },
  guias: { t: 'Conversaciones', d: 'Guías propias de la aplicación.' },
  entrevistas: { t: 'Entrevistas', d: 'Ideas de entrenadores, resumidas y enlazadas.' },
};
const fijo: Trozo[] = [
  ...LICENCIAS.map((l) => ({ id: 'l-' + l.id, grupo: 'licencias', t: `Licencia ${l.t}`, texto: `${l.para} Acceso: ${l.acceso} Hay que dominar: ${l.domina.join('; ')}. Mínimo UEFA: ${l.uefa} horas.${l.rfef ? ` En convocatorias RFEF: ${l.rfef} horas.` : ''}`, f: l.fuentes })),
  ...([['fisico', FISICO], ['psico', PSICO], ['juego', JUEGO]] as const).flatMap(([g, xs]) => xs.map((x) => ({ id: x.id, grupo: g, t: x.t, texto: `${x.idea} ${x.puntos.join(' ')}${x.ojo ? ` Ojo: ${x.ojo}` : ''}`, f: x.fuentes }))),
  ...RUTINAS.map((r) => ({ id: r.id, grupo: 'fisico', t: r.t, texto: `${r.min} minutos. ${r.para}. ${r.pasos.join('. ')}.`, f: [] })),
  ...GUIAS.map((g) => ({ id: 'g-' + g.id, grupo: 'guias', t: g.t, texto: `${g.cuando} ${g.pasos.join(' ')} Puedes decir: «${g.di[0]}» Evita: ${g.evita.join(' ')}`, f: [] })),
  ...ENTREVISTAS.map((x, i) => ({ id: 'e-' + i, grupo: 'entrevistas', t: `${x.tema}, según ${x.quien}`, texto: `${x.idea} En tu campo: ${x.campo}`, f: [x.f] })),
];
export const corpus = (e: Pick<Estado, 'saberes' | 'apagadas'>): Trozo[] => [...e.saberes.map((s) => ({ id: s.id, grupo: 'propio', t: s.t, texto: s.texto, f: [{ t: s.fuente || 'Tus apuntes' }] })), ...fijo].filter((x) => !e.apagadas.includes(x.grupo));
export const cuantos = (e: Pick<Estado, 'saberes'>, g: string) => (g === 'propio' ? e.saberes.length : fijo.filter((x) => x.grupo === g).length);
export const fuentesDe = (g: string) => [...new Map(fijo.filter((x) => x.grupo === g).flatMap((x) => x.f).filter((f) => f.u).map((f) => [f.u, f])).values()];
export const documentos = DOCUMENTOS;

const llano = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const VACIAS = new Set('como que cual cuando donde quien para por con sin los las una unos unas del este esta esto eso mis tus sus hay muy mas pero les nos ser son hacer hago puedo debo tengo tiene quiero digo decir dime sobre algo cada todo todos bien mal cosa the'.split(' '));
const raices = (s: string) => llano(s).split(/[^a-z0-9ñ]+/).filter((w) => w.length > 2 && !VACIAS.has(w)).map((w) => w.replace(/(es|s)$/, '').slice(0, 7));
/** Busca los trozos que mejor responden. El título pesa el triple y tus apuntes, algo más. */
export function buscar(e: Pick<Estado, 'saberes' | 'apagadas'>, q: string, n = 3): Trozo[] {
  const c = corpus(e), ws = [...new Set(raices(q))]; if (!ws.length) return [];
  const idx = c.map((x) => ({ x, t: raices(x.t), b: raices(x.texto) }));
  const peso = Object.fromEntries(ws.map((w) => [w, Math.log(1 + c.length / (1 + idx.filter((i) => i.t.includes(w) || i.b.includes(w)).length))]));
  return idx.map((i) => { const da = ws.filter((w) => i.t.includes(w) || i.b.includes(w)); return { x: i.x, da: da.length, p: da.reduce((s, w) => s + peso[w] * (i.t.includes(w) ? 3 : 1), 0) * (i.x.grupo === 'propio' ? 1.4 : 1) }; })
    .filter((r) => r.da >= Math.min(2, ws.length) || (r.da === 1 && r.p > 6)).sort((a, b) => b.p - a.p).slice(0, n).map((r) => r.x);
}
