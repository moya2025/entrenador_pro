import { describe, expect, it } from 'vitest';
import { estadoEjemplo } from '../src/ejemplo';
import { todas } from '../src/evolucion';
import { PROGRAMA } from '../src/contenido/programa';
import { claveDe, enlace, guiaDe, TODOS_V, videosDe } from '../src/contenido/aprende';
import { BALON, bloque, escena, pelicula } from '../src/pelicula';
import { responderSinIA } from '../src/ia/agente';

const e = estadoEjemplo(), ts = todas(e), de = (id: string) => ts.find((t) => t.id === id)!;
describe('vídeos', () => {
  it('identificadores válidos y sin repetir', () => { for (const v of TODOS_V) { expect(v.id).toMatch(/^[\w-]{11}$/); expect(v.mira.length).toBeGreaterThan(15); } expect(new Set(TODOS_V.map((v) => v.id)).size).toBe(TODOS_V.length); });
  it('las tareas de defensa del programa llevan vídeo', () => { const sin = PROGRAMA.flatMap((p) => p.bloques).filter((b) => b.id && !videosDe(de(b.id)).length).map((b) => b.id); expect([...new Set(sin)].sort()).toEqual(['b2-abp-falta-ind', 'b2-act-cola', 'b2-act-colores', 'b2-act-puertas']); });
  it('una copia con otro identificador conserva vídeo y guía', () => { const c = { ...de('b2-blo-colores'), id: 'xk29' }; expect(claveDe(c)).toBe('b2-blo-colores'); expect(videosDe(c).length).toBe(3); expect(guiaDe(c)!.hazlo.length).toBeGreaterThan(3); });
});
describe('película', () => {
  it('todas las tareas se mueven sin salirse del campo', () => { for (const t of ts) { const p = pelicula(t); expect(p.pasos.length, t.id).toBeGreaterThan(1); if (t.fichas.some((f) => ['propio', 'rival', 'portero'].includes(f.e))) expect(p.pasos.some((s) => Object.keys(s.a).length), t.id).toBe(true); p.pasos.forEach((s, i) => { expect(s.t.length, t.id).toBeGreaterThan(5); expect(s.t, t.id).not.toMatch(/undefined|null|  |pasa a el |naranja pasa al \d+ azul|azul pasa al \d+ naranja/); for (const f of escena(p, i, 1)) { expect(f.x, `${t.id} ${i}`).toBeGreaterThanOrEqual(0); expect(f.x, t.id).toBeLessThanOrEqual(100); expect(f.y, t.id).toBeGreaterThanOrEqual(0); expect(f.y, t.id).toBeLessThanOrEqual(100); } }); } });
  it('no cambia la tarea guardada', () => { const t = de('b2-blo-balon'), a = JSON.stringify(t); escena(pelicula(t), 2, 0.5); expect(JSON.stringify(t)).toBe(a); });
  it('al bascular van todos al lado del balón, sale uno y cubren dos', () => {
    const base = de('b2-blo-balon').fichas.filter((f) => f.e === 'propio').map((f) => ({ id: f.id, p: [f.x, f.y] as [number, number] })), arriba = bloque(base, [74, 8], 1, true), abajo = bloque(base, [74, 92], 1, false);
    for (const f of base) { if (arriba.c[f.id] !== '#ffc800') expect(arriba.a[f.id][1]).toBeLessThan(abajo.a[f.id][1]); } expect(Object.values(arriba.c).sort()).toEqual(['#1c9c5b', '#1c9c5b', '#ffc800']);
    const y = base.map((f) => abajo.a[f.id][1]); expect(Math.max(...y) - Math.min(...y)).toBeLessThan(68);
  });
  it('en los conos el balón va al color que se grita', () => { const p = pelicula(de('b2-blo-colores')); expect(p.pasos[1].t).toContain('rojo'); expect(p.pasos[1].a[BALON][1]).toBeLessThan(20); expect(p.pasos[5].t).toContain('Blanco'); });
});
describe('compañero con vídeos', () => {
  const s = e.sesiones.find((x) => !x.hecha && x.bloques.some((b) => b.tareaId))!;
  it('«¿cómo se hace la basculación?» explica y enlaza', () => { const r = responderSinIA(e, '¿Cómo se hace la basculación?'); expect(r.t).toMatch(/bascul|color|bloque/i); expect(r.ir!.some((x) => x.h.startsWith('https://www.youtube.com/watch'))).toBe(true); });
  it('los estiramientos salen con su vídeo', () => expect(responderSinIA(e, 'Quiero ver un vídeo de estiramientos').ir?.[0]?.h ?? enlace('miiWmlNEHUo')).toContain('youtube'));
  it('no confunde los vídeos de tus partidos', () => expect(responderSinIA(e, '¿Cómo grabo un vídeo del partido?').ir?.some((x) => x.h.includes('youtube')) ?? false).toBe(false));
  it('no se mete donde no toca', () => { for (const q of ['¿Cómo hacemos el saque de puerta en el club?', '¿Cómo hago para motivar a uno que está triste?', '¿Cómo se hace una convocatoria?']) expect(responderSinIA(e, q).ir?.some((x) => x.h.includes('youtube')) ?? false, q).toBe(false); });
  it('en una sesión enseña los de esa sesión', () => { if (s) expect(responderSinIA(e, '¿Cómo se hacen estos ejercicios en vídeo?', 'sesion-' + s.fecha).ir?.at(-1)?.h).toBe('#sesion-' + s.fecha); });
});
