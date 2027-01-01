import { describe, expect, it } from 'vitest';
import { cambiar, crearCopia, leerCopia } from '../src/almacen';
import { deQuien, leeRespuestas, leerChat, ponRespuestas, queDice, textoDeArchivo } from '../src/chat';
import { aplicaLectura, juntar, proximaLectura } from '../src/auto';
import { ropaDe } from '../src/componentes/Camiseta';
import { quitaJugadores, vacias } from '../src/plantilla';
import { contexto, cuentaRival, cuentaSanciones } from '../src/companero';
import { responderSinIA } from '../src/ia/agente';
import { filtrar } from '../src/ia/filtro';
import { apunta, cierraPartido, comoVamos, filaL, leerPegado, ligaDeArchivo, ligaDesdeTabla, mios, rivalDe, ropa, sancionados, sincroniza } from '../src/liga';
import { estadoInicial, jugadorNuevo, type Liga } from '../src/modelo';
import { corto, marcador, partidoNuevo, proximo, pueden, seJuega, semanaDe, sinJugar, textoNoSeJuega, textoConvocatoria, revisarConvocatoria, temporada } from '../src/partidos';
import { avisos } from '../src/avisos';
import { cruce, miraCita, ponHoras, porVenir } from '../src/agenda';
import { deIso } from '../src/reglas';
import { deflateRawSync } from 'node:zlib';

// Todo inventado: ni los equipos ni las personas existen.
const eq = (id: string, n: string, oficial: string, uno: string, dos = '', mas = {}) => ({ id, n, oficial, campo: 'Campo ' + n, dir: '', cesped: 'artificial', uno, dos, ...mas });
const L: Liga = { nombre: 'Liga de prueba', temporada: '2030-2031', fecha: '2030-11-10', jornada: 2, propio: 'aa', fuente: 'https://example.org', equipos: [eq('aa', 'Ribera A', 'C.F. Ribera "A"', 'Camiseta blanca con franja, pantalón negro', 'Camiseta morada'), eq('bb', 'Lagos B', 'C.D. Lagos "B"', 'Todo blanco', 'Todo rojo'), eq('cc', 'Molino', 'U.D. Molino', 'Todo negro', '', { cesped: 'natural' }), eq('dd', 'Puerto Alto C', 'C.F. Puerto Alto-Instalaciones R.A. 2021 "C"', 'Todo azul')],
  partidos: [{ j: 1, f: '2030-11-02', l: 'aa', v: 'bb', gl: 1, gv: 3 }, { j: 1, f: '2030-11-02', l: 'cc', v: 'dd', gl: 2, gv: 0 }, { j: 2, f: '2030-11-09', l: 'cc', v: 'aa', gl: 4, gv: 0 }, { j: 2, f: '2030-11-09', l: 'dd', v: 'bb' }, { j: 3, f: '2030-11-16', h: '18:30', l: 'aa', v: 'cc' }, { j: 4, f: '2030-11-23', l: 'bb', v: 'aa' }, { j: 5, f: '2030-11-30', l: 'dd', v: 'aa', est: 'retirado' }],
  tabla: [{ eq: 'cc', pos: 1, pts: 6, pj: 2, g: 2, e: 0, p: 0, gf: 6, gc: 0, racha: 'GG' }, { eq: 'bb', pos: 2, pts: 4, pj: 2, g: 1, e: 1, p: 0, gf: 4, gc: 2, racha: 'GE' }, { eq: 'dd', pos: 3, pts: 1, pj: 2, g: 0, e: 1, p: 1, gf: 1, gc: 3, racha: 'PE' }, { eq: 'aa', pos: 4, pts: 0, pj: 2, g: 0, e: 0, p: 2, gf: 1, gc: 7, racha: 'PP' }],
  goleadores: [{ n: 'Iván Torreblanca', eq: 'cc', pj: 2, g: 5, pen: 1 }], sanciones: [{ f: '2030-11-12', eq: 'aa', n: 'Pau Ferrer Solà', partidos: 1 }, { f: '2030-11-12', eq: 'cc', n: '', partidos: 1 }], plantilla: [{ d: 1, n: 'Teo Marín', p: 'Portero' }, { d: 7, n: 'Pau Ferrer', p: 'Extremo derecho' }, { d: 9, n: 'Nil de la Rosa', p: '' }] };
const base = () => ({ ...estadoInicial(), listo: true, equipo: { ...estadoInicial().equipo, nombre: 'Ribera A', entrenador: 'Marta', diaPartido: 6 } });

describe('liga', () => {
  it('monta calendario, resultados y plantilla, y repetirlo no duplica', () => {
    const e = sincroniza(base(), L), p = proximo(e, '2030-11-12')!;
    expect(e.partidos.length).toBe(5); expect(e.partidos.filter(seJuega).length).toBe(4); expect([p.rival, p.fecha, p.hora, p.casa]).toEqual(['Molino', '2030-11-16', '18:30', true]); expect(e.equipo.diaPartido).toBe(5);
    expect(marcador(e.partidos.find((x) => x.rivalId === 'cc' && !x.casa)!)).toEqual({ gf: 0, gc: 4 }); expect(temporada(e).r).toEqual({ g: 0, e: 0, p: 2, gf: 1, gc: 7 }); expect(temporada(e).posible).toBe(0);
    expect(e.jugadores.map((j) => [j.dorsal, !!j.porVer])).toEqual([[1, false], [7, false], [9, true]]);
    const f = sincroniza({ ...e, partidos: e.partidos.map((x) => (x.id === p.id ? { ...x, plan: 'Mi plan', convocados: [e.jugadores[0].id] } : x)), jugadores: e.jugadores.map((j) => (j.dorsal === 7 ? { ...j, puesto: 'Delantero', nombre: 'Pau F.' } : j)) }, { ...L, fecha: '2030-11-13', partidos: L.partidos.map((x) => (x.j === 3 ? { ...x, h: '17:00' } : x)) }), q = proximo(f, '2030-11-12')!;
    expect([f.partidos.length, f.jugadores.length, q.hora, q.plan, q.convocados.length, f.jugadores[1].nombre, f.jugadores[1].puesto]).toEqual([5, 3, '17:00', 'Mi plan', 1, 'Pau F.', 'Delantero']);
  });
  it('actualiza los partidos que ya había escrito a mano y deja a la vista los que no se juegan', () => {
    const b = base(), e = sincroniza({ ...b, partidos: [{ ...partidoNuevo(b, '2030-11-17'), rival: 'U.D. Molino', casa: true, notas: 'x' }, { ...partidoNuevo(b, '2030-12-01'), rival: 'C.F. Puerto Alto', casa: false }] }, L);
    expect(e.partidos.length).toBe(5); expect(e.partidos.find((x) => x.notas === 'x')!.fecha).toBe('2030-11-16'); expect(e.partidos.find((x) => x.rival.includes('Puerto'))).toMatchObject({ estado: 'anulado' }); expect(e.partidos.find((x) => x.rival.includes('Puerto'))!.motivo).toMatch(/retirado/);
  });
  it('la sanción se cumple al jugar y avisa en la convocatoria', () => {
    const e = sincroniza(base(), L), p = proximo(e, '2030-11-12')!, j = e.jugadores[1]; expect(sancionados(e)).toEqual([{ id: j.id, quedan: 1, f: '2030-11-12' }]);
    expect(revisarConvocatoria(e, { ...p, convocados: [j.id] }).join()).toMatch(/Pau Ferrer tiene un partido de sanción/);
    const f = { ...e, partidos: e.partidos.map((x) => (x.id === p.id ? { ...x, estado: 'acabado' as const, final: [1, 1] as [number, number] } : x)) }; expect(sancionados(f)).toEqual([]);
    expect(pueden(e, p).map((x) => x.dorsal)).toEqual([1, 9]); expect(pueden(f, proximo(f, '2030-11-20')).length).toBe(3); expect(pueden(e, { ...p, tipo: 'amistoso' }).length).toBe(3); expect(partidoNuevo(e, '2030-11-16').convocados.length).toBe(2);
    const js = ['Pau Ferrer', 'Pau Gil', 'Nil Soler'].map((nombre, i) => ({ ...jugadorNuevo(i + 1), nombre })); expect(js.map((x) => corto(x, js))).toEqual(['Pau F.', 'Pau G.', 'Nil']);
  });
  it('cerrar un partido mueve la tabla una sola vez', () => {
    const e = sincroniza(base(), L), p = { ...proximo(e, '2030-11-12')!, estado: 'acabado' as const, final: [2, 1] as [number, number] }, f = cierraPartido(e, p), a = filaL(f.liga, 'aa')!;
    expect([a.pts, a.pj, a.gf, a.pos, a.racha]).toEqual([3, 3, 3, 3, 'PPG']); expect(filaL(f.liga, 'cc')!.pts).toBe(6);
    expect(cierraPartido(f, { ...p, final: [0, 0] }).liga!.tabla.find((x) => x.eq === 'aa')!.pts).toBe(1);
    const ya = { ...e, liga: { ...e.liga!, tabla: f.liga!.tabla } }; expect(filaL(cierraPartido(ya, p).liga, 'aa')!.pj).toBe(3); expect(mios(cierraPartido(ya, p).liga!).filter((x) => x.gl !== undefined).length).toBe(3);
    expect(apunta(L, 'zz', 'yy', 1, 0).tabla.length).toBe(4);
  });
  it('explica al rival y elige ropa', () => {
    const r = rivalDe(L, 'cc', false)!; expect(r.claves.join(' ')).toMatch(/1\.º con 6 puntos, 6 más/); expect(r.claves.join(' ')).toMatch(/Torreblanca/); expect(r.claves.join(' ')).toMatch(/natural/); expect(r.antes).toMatchObject({ gf: 0, gc: 4 }); expect(r.bajas).toBe(1);
    expect(ropa(L, 'bb', false)).toBe('Camiseta morada'); expect(ropa(L, 'bb', true)).toMatch(/franja/); expect(ropa(L, 'cc', false)).toMatch(/franja/); expect(comoVamos(L)[0]).toBe('Vais 4.º de 4, con 0 puntos en 2 partidos.');
  });
  it('lee lo copiado de la web oficial', () => {
    const t = leerPegado("Pos\tEquipo\tPts\tPJ\tG\tE\tP\tGF\tGC\tDIF.\tRacha\n1\t\nC.F. Ribera 'A'\n7\t3\t2\t1\t0\t9\t4\t5\t\nG\nG\nE\n-\n2\tC.D. Lagos 'B'\t4\t3\t1\t1\t1\t5\t5\t0\tG\tE\tP\t-\n3\tU.D. Molino\t3\t3\t1\t0\t2\t5\t6\t-1\tP\tP\tG\n4\tC.F. Puerto Alto-Instalaciones R.A. 2021 'C'\t1\t3\t0\t1\t2\t2\t6\t-4\tE\tP\tP", L, '2030-11-20')!;
    expect([t.tipo, t.n]).toEqual(['clasificación', 4]); expect(t.liga.tabla[0]).toEqual({ eq: 'aa', pos: 1, pts: 7, pj: 3, g: 2, e: 1, p: 0, gf: 9, gc: 4, racha: 'GGE' }); expect(t.liga.tabla[3].gc).toBe(6);
    const p = leerPegado("J.3\n17 nov\nSábado 16 de Noviembre de 2030\nJornada 3\nC.F. Ribera 'A'\nU.D. Molino\n10\n0\nDomingo 24 de Noviembre de 2030\nJornada 4\nC.D. Lagos 'B'\nC.F. Ribera 'A'\n16:30\nVer detalles\nC.F. Puerto Alto-Instalaciones R.A. 2021 'C'\nC.D. Lagos 'B'\nRetirado", L, '2030-11-20')!;
    expect([p.tipo, p.n]).toEqual(['partidos', 3]); expect(p.liga.partidos.find((x) => x.j === 3)).toMatchObject({ gl: 10, gv: 0 }); expect(p.liga.partidos.find((x) => x.j === 4)).toMatchObject({ f: '2030-11-24', h: '16:30' }); expect(p.liga.partidos.find((x) => x.l === 'dd' && x.v === 'bb')!.est).toBe('retirado');
    const g = leerPegado('Partidos Jugados\tGoles\tPenaltis\n1\t\nTORREBLANCA GIL, IVAN\nU.D. Molino\n11\t20\t0\n2\t\nDEL OLMO PRATS, JAN MARC\nC.D. Lagos \'B\'\n9\t18\t2\n3\t\nFERRER SOLA, PAU\nC.F. Ribera \'A\'\n10\t7\t0', L, '2030-11-20')!;
    expect(g.liga.goleadores.map((x) => [x.n, x.eq, x.g])).toEqual([['Ivan Torreblanca', 'cc', 20], ['Jan Marc Del', 'bb', 18], ['Pau Ferrer', 'aa', 7]].map((x, i) => (i === 1 ? [g.liga.goleadores[1].n, 'bb', 18] : x)));
    const s = leerPegado("30-10-2030\n20-11-2030\nReunión del Comité de Competición del Miércoles, 20 de noviembre de 2030\nU.D. Molino\nJugadores\nArtículo: 130-1\nTORREBLANCA GIL, IVAN\n2 partidos\nC.F. Ribera A\nJugadores\nArtículo: 125\nFERRER SOLA, PAU\n1 partido\nDE LA ROSA MAS, NIL\n3 partidos", L, '2030-11-21')!;
    expect(s.liga.sanciones.filter((x) => x.f === '2030-11-20').map((x) => [x.eq, x.partidos, !!x.n])).toEqual([['cc', 2, false], ['aa', 1, true], ['aa', 3, true]]);
    expect(sancionados(sincroniza(base(), { ...s.liga, plantilla: L.plantilla })).map((x) => x.quedan)).toEqual([1, 3, 1]); expect(leerPegado('hola', L, '2030-11-20')).toBeNull();
  });
  it('empieza de cero con una tabla y viaja en la copia', () => {
    const n = ligaDesdeTabla("1\tEscudo\tC.D. Uno\t9\t3\t3\t0\t0\t9\t1\t8\tG G G\n2\tDos 'B'\t6\t3\t2\t0\t1\t5\t3\t2\tP G G\n3\tTres\t3\t3\t1\t0\t2\t3\t5\t-2\tG P P\n4\tCuatro\t0\t3\t0\t0\t3\t1\t9\t-8\tP P P", '2030-11-20')!; expect(n.tabla.map((x) => x.pts)).toEqual([9, 6, 3, 0]);
    cambiar(() => sincroniza(base(), L)); const c = crearCopia(); expect(ligaDeArchivo(c)!.partidos.length).toBe(7); expect(leerCopia(c).liga!.propio).toBe('aa'); expect(ligaDeArchivo('{}')).toBeNull();
  });
  it('el asistente contesta y a la nube no van nombres', () => {
    const e = sincroniza(base(), L); expect(responderSinIA(e, '¿Cómo vamos en la liga?').t).toMatch(/4\.º de 4/); expect(responderSinIA(e, '¿Quién está sancionado?').t).toMatch(/Pau Ferrer/); expect(cuentaSanciones(e)).toMatch(/un partido/); expect(cuentaRival(e, '2030-11-12')).toMatch(/Torreblanca/);
    const c = contexto(e, 'hola', 'inicio', '2030-11-12'); expect(c).toMatch(/Molino/); expect(c).not.toMatch(/Torreblanca|Ferrer/); expect(c).toMatch(/puesto por ver/);
    expect(filtrar('Nil de la Rosa no viene. La sesión de la tarde', e.jugadores).texto).toBe('el dorsal 9 no viene. La sesión de la tarde');
  });
});

describe('chat del equipo', () => {
  const e0 = sincroniza(base(), L), p0 = proximo(e0, '2030-11-12')!, p = { ...p0, convocados: e0.jugadores.map((j) => j.id) };
  const android = `12/11/30, 9:21 - Los mensajes y las llamadas están cifrados de extremo a extremo.\n12/11/30, 9:22 - Marta: CONVOCATORIA. Ribera A\n\nContra Molino\nContestad hoy: VOY o NO PUEDO.\n12/11/30, 9:30 - Teo Marín: Voy 👍\n12/11/30, 9:31 - +34 600 11 22 33: Pau no puede ir, tiene fiebre\n12/11/30, 9:40 - Nil: no sé si llego, luego os digo\n12/11/30, 9:41 - Nil: Al final sí que voy\n12/11/30, 9:50 - Delegado Luis: ¿A qué hora hay que estar?\n12/11/30, 9:51 - Tía de alguien: Allí estaremos\n12/11/30, 9:52 - Teo Marín: <Multimedia omitido>`;
  it('lee Android, iPhone y mensajes pegados', () => {
    expect(leerChat(android).length).toBe(7);
    expect(leerChat('\u200e[12/11/30, 9:21:05] Teo Marín: Voy\n[12/11/30, 9:22:10 p. m.] ~ Nil: no puedo\nde verdad')).toEqual([{ t: +new Date(2030, 10, 12, 9, 21), quien: 'Teo Marín', texto: 'Voy' }, { t: +new Date(2030, 10, 12, 21, 22), quien: 'Nil', texto: 'no puedo\nde verdad' }]);
    expect(leerChat('[9:21, 12/11/2030] Teo: Voy')[0].quien).toBe('Teo'); expect(new Date(leerChat('[31/12, 9:21] Teo: Voy', new Date(2030, 0, 2))[0].t).getFullYear()).toBe(2029); expect(leerChat('hola')).toEqual([]);
  });
  it('entiende las respuestas sin inventar', () => {
    const si = ['Voy', 'voy!', 'Sí', 'Allí estaré', 'Cuenta conmigo', 'Confirmado', 'Pau va'], no = ['No puedo', 'NO PUEDO', 'no voy', 'No podré, lo siento', 'Imposible, trabajo', 'No'], duda = ['No sé si puedo', 'a lo mejor llego', 'Luego te digo', 'creo que voy'], nada = ['¿Voy de blanco?', 'jajaja', 'Buen partido el de ayer, equipo'];
    for (const x of si) expect([x, queDice(x)]).toEqual([x, 'si']); for (const x of no) expect([x, queDice(x)]).toEqual([x, 'no']); for (const x of duda) expect([x, queDice(x)]).toEqual([x, 'duda']); for (const x of nada) expect([x, queDice(x)]).toEqual([x, null]); expect(queDice('Ok')).toBe('mirar'); expect(queDice('👍')).toBe('mirar');
  });
  it('asigna cada respuesta, pregunta por los desconocidos y guarda solo el estado', () => {
    const r = leeRespuestas({ ...e0, partidos: undefined } as never, leerChat(android), p), de = (d: number) => r.resp.find((x) => x.id === e0.jugadores.find((j) => j.dorsal === d)!.id)?.dice;
    expect([de(1), de(7), de(9)]).toEqual(['si', 'no', 'si']); expect(r.sin.map((x) => x.quien)).toEqual(['Tía de alguien']); expect(r.preguntas.map((x) => [x.quien, x.salud])).toEqual([['+34 600 11 22 33', true], ['Delegado Luis', false]]);
    const g = ponRespuestas(p, r.resp); expect(Object.values(g.confirma!).sort()).toEqual(['no', 'si', 'si']); expect(JSON.stringify(g)).not.toMatch(/fiebre|600/);
    const js = e0.jugadores.map((j) => (j.dorsal === 9 ? { ...j, wa: 'tia de alguien' } : j)); expect(deQuien(js, 'Tía de alguien')!.dorsal).toBe(9); expect(deQuien([jugadorNuevo(3)], 'Pau')).toBeUndefined();
  });
  it('abre el .zip del iPhone', async () => {
    const t = Buffer.from('[12/11/30, 9:21:05] Teo: Voy'), d = deflateRawSync(t), n = Buffer.from('_chat.txt'), lo = Buffer.alloc(30), ce = Buffer.alloc(46), fi = Buffer.alloc(22);
    lo.writeUInt32LE(0x04034b50, 0); lo.writeUInt16LE(8, 8); lo.writeUInt16LE(n.length, 26); ce.writeUInt32LE(0x02014b50, 0); ce.writeUInt16LE(8, 10); ce.writeUInt32LE(d.length, 20); ce.writeUInt16LE(n.length, 28); fi.writeUInt32LE(0x06054b50, 0); fi.writeUInt16LE(1, 10); fi.writeUInt32LE(30 + n.length + d.length, 16);
    expect(await textoDeArchivo(new Blob([Buffer.concat([lo, n, d, ce, n, fi])]))).toBe(t.toString()); expect(await textoDeArchivo(new Blob(['texto']))).toBe('texto');
  });
});

describe('actualización automática', () => {
  const e0 = sincroniza(base(), L), docs = (n: object = {}) => ({ estado: { ultima: '2030-11-18T08:35:00Z', propio: 'aa' }, tabla: { jornada: 3, filas: [{ eq: 'cc', pos: 1, pts: 6, pj: 3, g: 2, e: 0, p: 1, gf: 7, gc: 2, racha: 'GGP' }, { eq: 'bb', pos: 2, pts: 5, pj: 3, g: 1, e: 2, p: 0, gf: 5, gc: 3, racha: 'GEE' }, { eq: 'aa', pos: 3, pts: 3, pj: 3, g: 1, e: 0, p: 2, gf: 3, gc: 8, racha: 'PPG' }, { eq: 'dd', pos: 4, pts: 2, pj: 3, g: 0, e: 2, p: 1, gf: 2, gc: 4, racha: 'PEE' }] },
    'jornada-3': { partidos: [{ l: 'aa', v: 'cc', f: '2030-11-16', h: '18:30', gl: 2, gv: 1 }] }, 'jornada-4': { partidos: [{ l: 'bb', v: 'aa', f: '2030-11-24', h: '11:00' }] }, 'comite-2030-11-20': { sanciones: [{ eq: 'aa', n: 'Teo Marín', partidos: 2 }, { eq: 'bb', n: 'No debe guardarse', partidos: 1 }] }, ...n });
  it('aplica una lectura nueva una sola vez y cuenta qué cambia', () => {
    const e = aplicaLectura(e0, docs() as never); expect(filaL(e.liga, 'aa')!.pos).toBe(3); expect(temporada(e).r).toEqual({ g: 1, e: 0, p: 2, gf: 3, gc: 8 }); expect(proximo(e, '2030-11-18')).toMatchObject({ rival: 'Lagos B', fecha: '2030-11-24', hora: '11:00' });
    expect(e.liga!.novedades!.join(' ')).toMatch(/Molino: 2 a 1.*Cambia el partido contra Lagos B.*Subís del 4\.º al 3\.º.*Sancionado: Teo Marín, 2 partidos/); expect(JSON.stringify(e.liga)).not.toMatch(/No debe guardarse/); expect(aplicaLectura(e, docs() as never)).toBe(e); expect(aplicaLectura(e0, docs({ estado: { ultima: '2030-11-18T08:35:00Z', propio: 'otro' } }) as never)).toBe(e0);
  });
  it('descarta lo que no cuadra y conserva lo anterior', () => {
    const mal = docs({ tabla: { jornada: 3, filas: docs().tabla.filas.map((x, i) => (i ? x : { ...x, pts: 60 })) }, 'jornada-4': { partidos: [{ l: 'bb', v: 'aa', f: 'domingo', h: '99:00' }, { l: 'zz', v: 'aa', gl: 1, gv: 0 }] }, 'comite-x': { sanciones: [{ eq: 'aa', partidos: -1 }] }, goleadores: { lista: [{ n: 'X', eq: 'nadie', pj: 1, g: 2 }] }, plantilla: { jugadores: [] } }), r = juntar(L, mal as never);
    expect(r.malos).toEqual(['tabla', 'jornada-4: bb-aa', 'jornada-4: zz-aa', 'comite-x', 'goleadores', 'plantilla']); expect(r.liga.tabla).toEqual(L.tabla); expect(r.liga.partidos.find((x) => x.j === 4)!.f).toBe('2030-11-23');
  });
  it('sabe cuándo toca y dibuja la ropa', () => {
    expect(proximaLectura(new Date(2030, 10, 19, 10))).toBe('miércoles 20 de noviembre'); expect(proximaLectura(new Date(2030, 10, 20, 22))).toBe('lunes 25 de noviembre');
    expect(ropaDe('Camiseta rojiblanca, pantalón rojo')).toEqual({ a: '#c8102e', b: '#ffffff', d: 'rayas' }); expect(ropaDe('Camiseta blanca con franja, pantalón negro')).toEqual({ a: '#ffffff', b: '#1c1c1c', d: 'franja' }); expect(ropaDe('Todo azul').d).toBe('lisa'); expect(ropaDe('Camiseta verde de rayas, pantalón y medias negras')).toEqual({ a: '#1d7a46', b: '#1c1c1c', d: 'rayas' });
  });
  it('motes: se ven, se reconocen y no salen a la nube', () => {
    const js = e0.jugadores.map((j) => (j.dorsal === 7 ? { ...j, mote: 'Pulga' } : j)), e = { ...e0, jugadores: js }, p = { ...proximo(e, '2030-11-12')!, convocados: js.map((j) => j.id) }; expect(textoConvocatoria(e, p)).toMatch(/7 Pulga/); expect(corto(js[1], js)).toBe('Pulga'); expect(deQuien(js, 'Pulga ⚽')!.dorsal).toBe(7); expect(filtrar('Pulga llega tarde', js).texto).toBe('el dorsal 7 llega tarde');
  });
  it('quita fichas vacías sin dejar rastro y respeta las usadas', () => {
    const n = [jugadorNuevo(20), { ...jugadorNuevo(21), objetivo: 'Mirar antes' }, { ...jugadorNuevo(22), mote: 'Chispa' }], e = { ...e0, jugadores: [...e0.jugadores, ...n], partidos: e0.partidos.map((p) => ({ ...p, convocados: n.map((j) => j.id), once: { 1: n[0].id } })) }; expect(vacias(e)).toEqual([n[0].id]);
    const f = quitaJugadores(e, vacias(e)); expect(f.jugadores.length).toBe(5); expect(f.partidos.every((p) => p.convocados.length === 2 && !Object.keys(p.once).length)).toBe(true);
  });
});

const crearCopiaDe = (e: unknown) => JSON.stringify({ app: 'entrenador-pro', fecha: '', datos: e });
describe('anulados, aplazados y agenda', () => {
  const lee = (e: ReturnType<typeof base>, partidos: unknown[], u = '2030-11-13T20:00:00Z', mas = {}) => aplicaLectura(e, { estado: { propio: 'aa', ultima: u }, 'jornada-3': { j: 3, partidos }, ...mas } as never);
  it('un partido anulado no cuenta, pero se ve con su motivo', () => {
    const e = sincroniza(base(), L), n = e.partidos.find((p) => p.estado === 'anulado')!; expect(avisos(e, n.fecha, 0).some((x) => x.tipo === 'partido')).toBe(false); expect(proximo({ partidos: [n] }, '2030-01-01')).toBeUndefined();
    expect(semanaDe(e, deIso(n.fecha)).find((d) => d.fecha === n.fecha)).toMatchObject({ tipo: 'descanso', foco: `No se juega: ${n.rival}` }); expect(sinJugar(e, '2030-11-12').map((p) => p.id)).toEqual([n.id]); expect(temporada(e).n).toBe(2);
    expect(responderSinIA(e, '¿Qué pasó con el partido que se canceló?').t).toMatch(/no se juega.*retirado/i); expect(responderSinIA(e, '¿Quién está suspendido?').t).toMatch(/Pau Ferrer/);
    expect(textoNoSeJuega(e, n)).toMatch(/NO SE JUEGA[\s\S]*Motivo/);
  });
  it('aplazar: queda sin fecha, respeta tu motivo y vuelve con la fecha nueva', () => {
    let e = lee(sincroniza(base(), L) as never, [{ l: 'aa', v: 'cc', f: '2030-11-16', est: 'aplazado', motivo: 'Campo inundado' }]); let p = e.partidos.find((x) => x.rivalId === 'cc' && x.casa)!; expect([p.estado, p.motivo]).toEqual(['aplazado', 'Campo inundado']); expect(e.liga!.novedades![0]).toMatch(/aplazado.*Campo inundado/); expect(proximo(e, '2030-11-12')?.rivalId).not.toBe('cc');
    e = { ...e, partidos: e.partidos.map((x) => (x.id === p.id ? { ...x, motivo: 'Lo pidió el Molino', plan: 'Mi plan' } : x)) }; e = lee(e as never, [{ l: 'aa', v: 'cc', f: '2030-11-27', h: '20:00' }], '2030-11-20T20:00:00Z'); p = e.partidos.find((x) => x.id === p.id)!;
    expect(p).toMatchObject({ estado: 'previo', fecha: '2030-11-27', hora: '20:00', antes: '2030-11-16', motivo: 'Lo pidió el Molino', plan: 'Mi plan' }); expect(leerCopia(crearCopiaDe(e)).partidos.find((x) => x.id === p.id)!.antes).toBe('2030-11-16');
    const f = lee(sincroniza(base(), L) as never, [{ l: 'aa', v: 'cc', f: '2030-11-17', h: '10:00' }]); expect(f.partidos.find((x) => x.rivalId === 'cc' && x.casa)!.antes).toBeUndefined();
  });
  it('lo que anulas tú no lo revive una lectura normal', () => {
    let e = sincroniza(base(), L); const p = e.partidos.find((x) => x.rivalId === 'cc' && x.casa)!; e = { ...e, partidos: e.partidos.map((x) => (x.id === p.id ? { ...x, estado: 'anulado', motivo: 'Sin árbitro' } : x)) }; e = lee(e as never, [{ l: 'aa', v: 'cc', f: '2030-11-16', h: '18:30' }]); expect(e.partidos.find((x) => x.id === p.id)).toMatchObject({ estado: 'anulado', motivo: 'Sin árbitro' });
    e = lee(e as never, [{ l: 'aa', v: 'cc', f: '2030-11-16', gl: 2, gv: 1 }], '2030-11-18T20:00:00Z'); expect(e.partidos.find((x) => x.id === p.id)).toMatchObject({ estado: 'acabado', final: [2, 1] });
  });
  it('cruza tus planes con entrenos y partidos', () => {
    const b = sincroniza(base(), L), e = { ...b, equipo: { ...b.equipo, dias: [1, 3], hora: '21:00', duracion: 90 } }; // partido: 16-11-2030 a las 18:30, llegada 17:30
    expect(cruce(e, '2030-11-16', '14:00').n).toBe('justo'); expect(cruce(e, '2030-11-16', '12:00').n).toBe('libre'); expect(cruce(e, '2030-11-16', '16:15').n).toBe('choca'); expect(cruce(e, '2030-11-16', '19:30').n).toBe('choca'); expect(cruce(e, '2030-11-19', '18:45').n).toBe('choca'); expect(cruce(e, '2030-11-19', '18:00').n).toBe('justo'); expect(cruce(e, '2030-11-20', '21:00').n).toBe('libre'); expect(cruce({ ...e, libres: ['2030-11-19'] }, '2030-11-19', '21:00').n).toBe('libre');
    const c = { id: 'x', t: 'Estadio - Visitante', f: '2030-11-17', opciones: [{ f: '2030-11-15', hs: ['21:00'] }, { f: '2030-11-16', hs: ['14:00', '18:30'] }, { f: '2030-11-17', hs: ['14:00', '21:00'] }] }, r = miraCita(e, c); expect(r.n).toBe('duda'); expect(r.xs.join(' ')).toMatch(/Sin problema: viernes.*domingo.*coincide a las 18:30; llegas justo a las 14:00/s);
    const o = ponHoras([c], [{ id: 'x', f: '2030-11-16', h: '16:15' }, { id: 'otro', f: 'mal' }]); expect(o.citas![0]).toMatchObject({ f: '2030-11-16', h: '16:15' }); expect(o.citas![0].opciones).toBeUndefined(); expect(miraCita(e, o.citas![0]).n).toBe('choca'); expect(ponHoras([c], [{ id: 'x', f: 'ayer', h: '9' }]).dice).toEqual([]);
    const g = lee({ ...e, citas: [c] } as never, [], '2030-11-13T20:00:00Z', { citas: { lista: [{ id: 'x', f: '2030-11-16', h: '16:15' }] } }); expect(g.citas![0].h).toBe('16:15'); expect(g.liga!.novedades!.join()).toMatch(/Estadio - Visitante/); expect(avisos(g, '2030-11-12', 7).some((x) => x.tipo === 'cita' && x.hora === '16:15')).toBe(true); expect(porVenir(g, '2030-11-17')).toEqual([]); expect(responderSinIA(g, '¿Puedo ir al estadio?').t).toMatch(/Coincide/);
  });
});
