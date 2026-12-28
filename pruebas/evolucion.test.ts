import { describe, expect, it } from 'vitest';
import { analizar, comparar, crearPin, decidir, deshacer, proponerDeDatos, propuesta, sanear, todas, vale } from '../src/evolucion';
import { estadoEjemplo } from '../src/ejemplo';
import { leerRespuesta, responderSinIA, sistemaAgente } from '../src/ia/agente';
import { buscar, GRUPOS, cuantos } from '../src/saber';
import { JUGADAS_BASE } from '../src/contenido/jugadasBase';
import { estadoInicial, type Cambio, type Estado } from '../src/modelo';
import { bloque, distancia, espacios, fueraDeJuego, lineasDePase, portador, posEn } from '../src/tactica';
import { comprimir, montarSesion, semana, suma } from '../src/reglas';
import { TAREAS_BASE } from '../src/contenido/tareasBase';

const con = (e: Estado, c: Cambio) => { const p = propuesta({ titulo: 't', porque: 'p', cambio: c, origen: 'tu' }); return { e: { ...e, propuestas: [p, ...e.propuestas] }, id: p.id }; };

describe('propuestas', () => {
  it('nada cambia hasta que alguien autorizado decide', () => {
    const { e, id } = con(estadoEjemplo(), { tipo: 'equipo', datos: { duracion: 90 } });
    expect(e.equipo.duracion).toBe(75); expect(decidir(e, id, true, 'intruso')).toBe(e);
    const s = decidir(e, id, true, 'propietario'); expect(s.equipo.duracion).toBe(90); expect(s.propuestas[0]).toMatchObject({ estado: 'aprobada' });
    expect(decidir(e, id, false, 'propietario').equipo.duracion).toBe(75); expect(decidir(s, id, true, 'propietario')).toBe(s);
  });
  it('todo tipo de cambio se aplica y se deshace sin dejar rastro', () => {
    const b = estadoEjemplo(); const cs: Cambio[] = [{ tipo: 'equipo', datos: { dias: [0, 2], focos: { 0: ['abp'] } } }, { tipo: 'equipo', datos: { diaPartido: b.equipo.dias[0] } }, { tipo: 'ajustes', datos: { margen: 6, texto: 'grande' } }, { tipo: 'ocultar', id: 'b-rondo' }, { tipo: 'tareaCambio', id: 'b-rondo', datos: { largo: 20 } }, { tipo: 'frase', m: 'inicio', t: 'Hola a todos' }, { tipo: 'saber', t: 'A', texto: 'Texto', fuente: '' }, { tipo: 'jugada', jugada: { ...JUGADAS_BASE[0], id: 'z' } }, { tipo: 'tarea', tarea: { ...TAREAS_BASE[0], id: 'z' } }, { tipo: 'mejora', t: 'Algo' }];
    for (const c of cs) { const { e, id } = con(b, c), s = decidir(e, id, true, 'propietario'); expect(s.propuestas[0].estado, c.tipo).toBe('aprobada'); expect(comparar(b, c).length).toBeGreaterThan(0); const z = deshacer(s, id, 'propietario'); const q = ({ propuestas: _p, ...r }: Estado) => JSON.parse(JSON.stringify(r)); expect(q(z), c.tipo).toEqual(q(b)); }
  });
  it('un cambio sobre una tarea del banco no la duplica', () => { const { e, id } = con(estadoEjemplo(), { tipo: 'tareaCambio', id: 'b-rondo', datos: { largo: 20 } }), s = decidir(e, id, true, 'propietario'); const r = todas(s).filter((t) => t.id === 'b-rondo'); expect(r.length).toBe(1); expect(r[0].largo).toBe(20); });
  it('recorta valores absurdos y descarta campos no permitidos', () => {
    expect(sanear({ tipo: 'equipo', datos: { duracion: 9999, club: 'x' } as any })).toEqual({ tipo: 'equipo', datos: { duracion: 150 } }); expect(sanear({ tipo: 'equipo', datos: { nombre: 'x' } as any })).toBeNull(); expect(sanear({ tipo: 'borrar' } as any)).toBeNull();
    expect(sanear({ tipo: 'tareaCambio', id: 'b-rondo', datos: { origen: 'ia', id: 'x' } as any })).toBeNull();
  });
  it('aprende de las sesiones y cada idea trae pruebas', () => {
    const e = estadoEjemplo(), xs = analizar(e); expect(xs.length).toBeGreaterThanOrEqual(5); for (const x of xs) { expect(x.pruebas.length, x.clave).toBeGreaterThan(0); expect(x.porque.length).toBeGreaterThan(15); expect(comparar(e, x.cambio).length, x.clave).toBeGreaterThan(0); }
    expect(xs.map((x) => x.clave.split('-')[0])).toEqual(expect.arrayContaining(['espacio', 'margen', 'olvido', 'charla', 'mirar'])); expect(analizar(estadoInicial())).toEqual([]);
  });
  it('lo rechazado no vuelve con las mismas pruebas', () => { let e = estadoEjemplo(); const n = e.propuestas.length; for (const p of e.propuestas) e = decidir(e, p.id, false, 'propietario'); expect(proponerDeDatos(e).propuestas.length).toBe(n); });
  it('el PIN no se guarda y solo vale el correcto', async () => { const p = await crearPin('4821'); expect(JSON.stringify(p)).not.toContain('4821'); expect(await vale('4821', p)).toBe(true); expect(await vale('4822', p)).toBe(false); });
});

describe('asistente sin IA', () => {
  const e = estadoEjemplo(), c = (q: string) => responderSinIA(e, q).propuestas[0]?.cambio;
  it('entiende órdenes sencillas', () => {
    expect(c('Pon las sesiones de 80 minutos')).toEqual({ tipo: 'equipo', datos: { duracion: 80 } }); expect(c('Entrenamos martes y jueves a las 18:30')).toEqual({ tipo: 'equipo', datos: { dias: [1, 3], hora: '18:30' } }); expect(c('El partido jugamos el sábado')).toEqual({ tipo: 'equipo', datos: { diaPartido: 5 } });
    expect(c('Quiero la letra más grande')).toEqual({ tipo: 'ajustes', datos: { texto: 'grande' } }); expect(c('Apunta: en nuestro club el lateral sube solo si el extremo cierra')?.tipo).toBe('saber'); expect(c('Me gustaría que la aplicación tuviera un botón para silbar')?.tipo).toBe('mejora');
  });
  it('responde de la biblioteca y cita', () => { for (const q of ['¿Qué hago si un jugador recibe un golpe en la cabeza?', '¿Cuántas horas tiene la licencia UEFA C?', '¿Cómo hablo con el árbitro?', 'fuerza en jóvenes']) { const r = responderSinIA(e, q); expect(r.fuentes?.length ?? 0, q + r.t).toBeGreaterThan(0); expect(r.propuestas).toEqual([]); } });
  it('no improvisa', () => { const r = responderSinIA(e, 'Precio del aluminio en Singapur'); expect(r.t).toContain('no improviso'); });
  it('tus apuntes mandan y las fuentes apagadas no se usan', () => {
    const x = { saberes: [{ id: 's', t: 'Fuerza en nuestro club', texto: 'La fuerza se hace los lunes con el preparador.', fuente: 'Club' }], apagadas: [] as string[] }; expect(buscar(x, 'fuerza')[0].id).toBe('s'); expect(buscar({ ...x, apagadas: ['propio', 'fisico'] }, 'fuerza').every((t) => !['propio', 'fisico'].includes(t.grupo))).toBe(true); for (const g of Object.keys(GRUPOS)) if (g !== 'propio') expect(cuantos(x, g), g).toBeGreaterThan(0); });
});

describe('asistente con IA', () => {
  const e = estadoEjemplo();
  it('no le cuenta nombres', () => { const t = sistemaAgente(e, 'ideas', (x) => x).texto; for (const j of e.jugadores) expect(t).not.toMatch(new RegExp(`(^|[^\\p{L}])${j.nombre}([^\\p{L}]|$)`, 'u')); });
  it('solo acepta cambios de la lista, justificados', () => {
    const r = leerRespuesta(e, '```json\n' + JSON.stringify({ respuesta: 'Ahí va', propuestas: [{ titulo: 'A', porque: 'Porque sí hay datos', cambio: { tipo: 'equipo', datos: { duracion: 70 } } }, { titulo: 'B', porque: '', cambio: { tipo: 'equipo', datos: { duracion: 60 } } }, { titulo: 'C', porque: 'x', cambio: { tipo: 'ocultar', id: 'no-existe' } }] }) + '\n```', []);
    expect(r.propuestas.map((p) => p.titulo)).toEqual(['A']); expect(leerRespuesta(e, 'Texto normal', []).t).toBe('Texto normal');
    const j = leerRespuesta(e, JSON.stringify({ respuesta: 'x', propuestas: [{ titulo: 'J', porque: 'y', cambio: { tipo: 'jugada', jugada: { titulo: 'Pared', sistema: 'raro', rival: 'raro', pasos: [{ t: 'a', m: { P9: [60, 50], Z: [1, 1] } }, { t: 'b', m: { P9: [900, 'x'], B: [80, 50] } }] } } }] }), []).propuestas[0].cambio; expect(j.tipo).toBe('jugada'); if (j.tipo === 'jugada') { expect(j.jugada.pasos.length).toBe(2); expect(j.jugada.fichas.length).toBe(23); }
  });
});

describe('jugadas', () => {
  for (const j of JUGADAS_BASE) it(j.titulo, () => {
    for (const [i, p] of j.pasos.entries()) {
      expect(p.texto.length).toBeGreaterThan(8); for (const f of j.fichas) { const q = p.pos[f.id]; expect(q, f.id).toBeDefined(); expect(Math.min(...q)).toBeGreaterThanOrEqual(0); expect(Math.max(...q)).toBeLessThanOrEqual(100); }
      const xs = j.fichas.filter((f) => f.e !== 'balon'); for (const [a, f] of xs.entries()) for (const g of xs.slice(a + 1)) expect(distancia(j.tam, p.pos[f.id], p.pos[g.id]), `paso ${i + 1}: ${f.id} y ${g.id} encima`).toBeGreaterThan(1.9);
      expect(fueraDeJuego(j, i), `paso ${i + 1}`).toBeNull();
      // Un pase propio por el suelo no puede atravesar a un contrario. Los centros a balón parado van por alto.
      const n = j.pasos[i + 1], de = portador(j, p.pos); if (n && de?.e === 'propio' && j.momento !== 'abp') { const a = portador(j, n.pos); if (a && a.id !== de.id) { const l = lineasDePase(j, { ...p.pos, [a.id]: n.pos[a.id] }); expect(l?.xs.find((x) => x.a === a.id)?.estado, `paso ${i + 1}: pase de ${de.id} a ${a.id}`).not.toBe('cortada'); } }
    }
  });
  it('calcula posición, bloque y espacios', () => { const j = JUGADAS_BASE[0]; expect(posEn(j, 0)).toBe(j.pasos[0].pos); expect(posEn(j, 99)).toEqual(j.pasos.at(-1)!.pos); expect(bloque(j, j.pasos[0].pos, 'propio')!.largo).toBeGreaterThan(20); const s = espacios(j, j.pasos[0].pos); expect(s.propio).toBeGreaterThan(20); expect(s.propio).toBeLessThan(80); });
});

describe('plan de emergencia y ajustes', () => {
  it('reparte lo que queda, exacto', () => { for (let q = 1; q <= 90; q++) for (let k = 1; k <= 5; k++) { const b = montarSesion(75, ['org_of', 'tr_of'], TAREAS_BASE, 15).slice(-k), r = comprimir(b, q); expect(suma(r), `${q} ${k}`).toBe(q); expect(r.every((x) => x.minutos > 0)).toBe(true); expect(r[0].id).toBe(b[0].id); } });
  it('la sesión suma igual con cualquier ajuste', () => { for (const a of [10, 18, 35]) for (const p of [10, 27, 45]) for (const m of [0, 7, 15]) for (const d of [30, 50, 60, 75, 150]) { const b = montarSesion(d, ['org_of', 'tr_of'], TAREAS_BASE, 15, Math.random, { activacion: a, partido: p, margen: m }); expect(suma(b)).toBe(d); expect(b.every((x) => x.minutos > 0), `${a} ${p} ${m} ${d}`).toBe(true); } });
  it('la semana respeta el contenido elegido', () => { const q = { ...estadoInicial().equipo, focos: { 1: ['abp' as const] } }; expect(semana(q, new Date(2026, 11, 28))[1].momentos).toEqual(['abp']); });
});
