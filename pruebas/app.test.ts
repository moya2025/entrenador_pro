import { afterEach, describe, expect, it, vi } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { FRASES, MOMENTOS_FRASE } from '../src/contenido/frases';
import { GUIAS, MENSAJES, PEDIR, DESTINOS } from '../src/contenido/guias';
import { DOCUMENTOS, ENTREVISTAS, FISICO, JUEGO, PSICO } from '../src/contenido/biblioteca';
import { TAREAS_BASE } from '../src/contenido/tareasBase';
import { estadoEjemplo } from '../src/ejemplo';
import { filtrar } from '../src/ia/filtro';
import { confDe, esLocal, MOTORES, preguntar } from '../src/ia/motores';
import { leerTarea } from '../src/ia/trabajos';
import { CATEGORIAS, edadDe, estadoInicial, MOMENTOS, type Momento } from '../src/modelo';
import { deIso, grupos, iso, m2PorJugador, montarSesion, reloj, revisar, semana, suma } from '../src/reglas';
import { leerCopia } from '../src/almacen';
import { conNombre } from '../src/frasesDia';

afterEach(() => vi.unstubAllGlobals());

describe('sesiones', () => {
  it('siempre suman la duración pedida, en todas las categorías', () => {
    for (const c of CATEGORIAS) for (let d = 30; d <= 150; d++) for (const ms of [['org_of', 'tr_of'], ['abp'], ['org_def', 'tr_def']] as Momento[][]) {
      const b = montarSesion(d, ms, TAREAS_BASE, edadDe(c.id));
      expect(suma(b), `${c.id} ${d}`).toBe(d); expect(b.every((x) => x.minutos >= 1)).toBe(true);
    }
  });
  it('no propone tareas por encima de la edad', () => {
    for (const c of CATEGORIAS) for (const b of montarSesion(90, ['org_of', 'org_def'], TAREAS_BASE, edadDe(c.id))) { const t = TAREAS_BASE.find((x) => x.id === b.tareaId); if (t) expect(t.edadMin).toBeLessThanOrEqual(edadDe(c.id)); }
  });
  it('la semana tiene siete días seguidos, también con el cambio de hora', () => {
    for (const f of ['2026-03-29', '2026-10-25', '2026-12-31', '2027-01-01']) { const s = semana(estadoInicial().equipo, deIso(f)); expect(new Set(s.map((d) => d.fecha)).size).toBe(7); expect(s.some((d) => d.fecha === f)).toBe(true); expect(s[0].dia).toBe(0); }
  });
  it('reparte grupos sin perder a nadie', () => { const x = Array.from({ length: 17 }, (_, i) => i), g = grupos(x, 3); expect(g.flat().sort((a, b) => a - b)).toEqual(x); expect(Math.max(...g.map((y) => y.length)) - Math.min(...g.map((y) => y.length))).toBeLessThanOrEqual(1); });
  it('escribe el reloj', () => { expect(reloj(0)).toBe('00:00'); expect(reloj(605)).toBe('10:05'); expect(iso(deIso('2026-12-28'))).toBe('2026-12-28'); });
});

describe('tareas del banco', () => {
  it('cubren los momentos y son coherentes', () => {
    expect(new Set(TAREAS_BASE.map((t) => t.id)).size).toBe(TAREAS_BASE.length);
    for (const m of Object.keys(MOMENTOS).filter((x) => x !== 'calma')) expect(TAREAS_BASE.some((t) => t.momento === m), m).toBe(true);
    for (const t of TAREAS_BASE) { expect(m2PorJugador(t)).toBeGreaterThan(0); expect(revisar(t, t.edadMin, 18).length).toBeGreaterThan(0); for (const f of t.fichas) { expect(f.x).toBeGreaterThanOrEqual(0); expect(f.x).toBeLessThanOrEqual(100); expect(f.y).toBeGreaterThanOrEqual(0); expect(f.y).toBeLessThanOrEqual(100); } }
  });
});

describe('contenido', () => {
  it('hay frases para cada momento y ninguna repetida', () => {
    expect(new Set(FRASES.map((f) => f.t)).size).toBe(FRASES.length); expect(new Set(FRASES.map((f) => f.id)).size).toBe(FRASES.length);
    for (const m of Object.keys(MOMENTOS_FRASE)) for (const g of ['ninos', 'jovenes', 'adultos']) expect(FRASES.filter((f) => f.m === m && (f.g === 'todas' || f.g === g)).length, `${m} ${g}`).toBeGreaterThanOrEqual(3);
  });
  it('las frases se leen bien sin nombre', () => { for (const f of FRASES) { const t = conNombre(f.t); expect(t).not.toMatch(/[{}]|\s[.,]|,,|^\W*,/); } });
  it('hay guías para todos los destinos', () => { for (const d of Object.keys(DESTINOS)) expect(GUIAS.filter((g) => g.para === d).length, d).toBeGreaterThanOrEqual(2); expect(new Set(GUIAS.map((g) => g.id)).size).toBe(GUIAS.length); expect(PEDIR.length + MENSAJES.length).toBeGreaterThan(10); });
  it('cada entrevista y documento tiene enlace', () => { for (const u of [...ENTREVISTAS.map((x) => x.f.u), ...DOCUMENTOS.map((x) => x.u), ...[...FISICO, ...PSICO, ...JUEGO].flatMap((x) => x.fuentes.map((f) => f.u))]) expect(u).toMatch(/^https:\/\//); });
});

describe('privacidad', () => {
  const js = estadoEjemplo().jugadores;
  it('quita nombres, correos y teléfonos', () => { const n = js[5].nombre; const r = filtrar(`Habla con ${n.toUpperCase()} (ana@correo.es, 612 345 678)`, js); expect(r.texto.toLowerCase()).not.toContain(n.toLowerCase()); expect(r.texto).not.toMatch(/@|612/); expect(r.cambios).toBeGreaterThanOrEqual(3); });
  it('detecta datos de salud', () => { expect(filtrar('Tiene una lesión de rodilla', js).salud.length).toBeGreaterThan(0); expect(filtrar('Salida de balón con dos puntas', js).salud).toEqual([]); });
  it('con «solo local» no sale ninguna petición a la nube', async () => {
    const f = vi.fn(); vi.stubGlobal('fetch', f);
    for (const m of MOTORES.filter((x) => !x.local)) await expect(preguntar(m, { ...confDe(m), url: confDe(m).url || 'https://x.es/v1', clave: 'k', modelo: 'm' }, true, 's', 't')).rejects.toThrow();
    expect(f).not.toHaveBeenCalled();
  });
  it('distingue lo local de lo que solo lo parece', () => { for (const u of ['http://localhost:11434/v1', 'http://127.0.0.1:1234', 'http://192.168.1.20:11434', 'http://10.0.0.4', 'http://172.20.1.1']) expect(esLocal(u), u).toBe(true); for (const u of ['https://api.openai.com/v1', 'http://localhost.malo.com', 'http://172.40.1.1', 'http://192.168.1.20.malo.com', 'https://10.malo.com', '']) expect(esLocal(u), u).toBe(false); });
});

describe('motores', () => {
  it('habla con cada motor en su formato', async () => {
    for (const m of MOTORES) {
      const f = vi.fn(async (_u: string, _o: RequestInit) => new Response(JSON.stringify({ choices: [{ message: { content: 'hola' } }], content: [{ type: 'text', text: 'hola' }] }), { status: 200 })); vi.stubGlobal('fetch', f);
      expect(await preguntar(m, { ...confDe(m), url: confDe(m).url || 'https://x.es/v1', clave: 'k', modelo: 'm' }, false, 's', 't'), m.id).toBe('hola');
      const [u, o] = f.mock.calls[0]; expect(u).toMatch(m.id === 'claude' ? /\/messages$/ : /\/chat\/completions$/); expect(u).not.toContain('=k'); expect(JSON.parse(o.body as string).model).toBe('m');
    }
  });
  it('acota lo que devuelve la IA', () => {
    const t = leerTarea('Claro:\n```json\n' + JSON.stringify({ titulo: 'X', reglas: 'Y', momento: 'toString', largo: 9999, ancho: -4, series: 99, minutos: 500, fichas: [{ e: 'propio', n: '4', x: 400, y: -9 }], acciones: [{ tipo: 'pase', x1: 1, y1: 1, x2: 900, y2: 3 }] }) + '\n```');
    expect(t.largo).toBeLessThanOrEqual(120); expect(t.ancho).toBeGreaterThan(0); expect(t.fichas[0].x).toBeLessThanOrEqual(100); expect(t.fichas[0].y).toBeGreaterThanOrEqual(0); expect(Object.keys(MOMENTOS)).toContain(t.momento);
    expect(() => leerTarea('no sé')).toThrow();
  });
});

describe('copia de seguridad', () => {
  it('recupera los datos y rechaza lo que no es una copia', () => {
    const e = estadoEjemplo(), n = leerCopia(JSON.stringify({ app: 'entrenador-pro', datos: e }));
    expect(n.jugadores).toEqual(e.jugadores); expect(n.sesiones).toEqual(e.sesiones);
    for (const x of ['', 'hola', '{}', '[]', '{"jugadores":3}']) expect(() => leerCopia(x), x).toThrow();
  });
});

it('no hay secretos ni palabras vetadas en el código', () => {
  const ve = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = `${d}/${f}`; return statSync(p).isDirectory() ? ve(p) : [p]; });
  for (const p of ve('src')) { const s = readFileSync(p, 'utf8'); expect(s, p).not.toMatch(/sk-[a-zA-Z0-9]{12}|AIza[\w-]{20}/); expect(s, p).not.toMatch(/\baport|cohort/i); }
});
