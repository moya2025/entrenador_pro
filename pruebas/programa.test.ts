import { describe, expect, it } from 'vitest';
import { cuentaSesion, contexto } from '../src/companero';
import { PROGRAMA } from '../src/contenido/programa';
import { PRINCIPIOS } from '../src/contenido/principios';
import { md } from '../src/creador';
import { avisos } from '../src/avisos';
import { estadoEjemplo } from '../src/ejemplo';
import { comparar, decidir, propuesta, todas } from '../src/evolucion';
import { leerRespuesta, queDia, responderSinIA, sistemaAgente } from '../src/ia/agente';
import { campos, enPalabras, falta, IDEAS, materialDe, materialSesion } from '../src/material';
import { estadoInicial, jugadorNuevo, PUESTOS, type Estado } from '../src/modelo';
import { confirman, partidoNuevo, quedada, semanaDe, textoConvocatoria, textoRecordatorio } from '../src/partidos';
import { comparaSistemas, huecos, mejorOnce, porque } from '../src/perfil';
import { aplicarPrograma, diaLibre, enPrograma, fechasDe, quitaLibre } from '../src/programa';
import { deIso, enTexto, iso, minutosDe, suma } from '../src/reglas';
import { revision, textoRevision } from '../src/revision';
import { SISTEMAS } from '../src/tactica';
import { normalizar } from '../src/almacen';
import { paraLeer } from '../src/voz';

const base = (): Estado => { const e = estadoInicial(); return { ...e, listo: true, equipo: { ...e.equipo, nombre: 'Juvenil de prueba', categoria: 'juvenil', dias: [1, 3], hora: '19:30', duracion: 90, vienen: 18, sistema: '1-4-4-2' } }; };
const conGente = (e: Estado): Estado => ({ ...e, jugadores: ['Portero', 'Lateral derecho', 'Central', 'Central', 'Lateral izquierdo', 'Pivote', 'Interior', 'Interior', 'Extremo derecho', 'Extremo izquierdo', 'Delantero', 'Delantero', 'Portero', 'Central', 'Mediapunta', 'Interior'].map((p, i) => ({ ...jugadorNuevo(i + 1), nombre: 'Nombre' + String.fromCharCode(65 + i), puesto: p, pie: /izq/.test(p) ? 'izquierdo' as const : 'derecho' as const })) });
const hoy = iso(new Date());

describe('programa', () => {
  const ts = todas(base()), ids = PRINCIPIOS.flatMap((g) => g.xs.map((x) => x[0]));
  it('cada sesión suma 90 minutos, con tareas y contenidos que existen', () => { expect(PROGRAMA).toHaveLength(8); for (const p of PROGRAMA) { expect(p.bloques.reduce((a, b) => a + b.m, 0), p.objetivo).toBe(90); for (const c of p.contenidos) expect(ids, c).toContain(c); for (const b of p.bloques) { expect(!!b.t || ts.some((t) => t.id === b.id), b.id).toBe(true); expect(b.d.length).toBeGreaterThan(15); } } });
  it('ninguna tarea tiene menos tiempo del que necesita', () => { for (const p of PROGRAMA) for (const b of p.bloques) { const t = ts.find((x) => x.id === b.id); if (t) expect(b.m, `${p.n} ${t.titulo}: ${minutosDe(t)}`).toBeGreaterThanOrEqual(minutosDe(t) - 2); } });
  it('cubre lo pedido: conjunto, hombre a hombre y las dos transiciones', () => expect(new Set(PROGRAMA.map((p) => p.idea))).toEqual(new Set(['Defensa en conjunto', 'Transición defensiva', 'Hombre a hombre', 'Transición ofensiva', 'Las cuatro ideas'])));
  it('cae solo en martes y jueves, y se salta los días que digas', () => { const f = fechasDe(base(), '2027-01-05', 8, ['2027-01-07']); expect(f[0]).toBe('2027-01-05'); expect(f[1]).toBe('2027-01-12'); for (const x of f) expect([1, 3]).toContain((deIso(x).getDay() + 6) % 7); });
  it('se aplica, se puede mover y respeta lo hecho', () => {
    let e = aplicarPrograma(base(), '2027-01-05'); expect(enPrograma(e)).toHaveLength(8); expect(e.semanas).toHaveLength(4); expect(suma(e.sesiones[0].bloques)).toBe(90); expect(e.sesiones[0].guion?.fijate.length).toBeGreaterThan(2);
    e = { ...e, sesiones: e.sesiones.map((s) => (s.fecha === '2027-01-05' ? { ...s, hecha: true } : s)) }; const n = aplicarPrograma(e, '2027-01-12'); expect(n.sesiones.filter((s) => s.hecha)).toHaveLength(1); expect(n.sesiones.some((s) => s.fecha === '2027-01-07')).toBe(false); expect(new Set(n.sesiones.map((s) => s.fecha)).size).toBe(n.sesiones.length); });
  it('un día libre mueve el resto, sin repetir lo hecho ni perder lo editado', () => {
    let e = aplicarPrograma(base(), '2027-01-05'); e = { ...e, sesiones: e.sesiones.map((s, i) => (i === 1 ? { ...s, objetivo: 'La mía' } : s)) }; const l = diaLibre(e, '2027-01-05'); expect(enPrograma(l).map((s) => s.fecha).slice(0, 3)).toEqual(['2027-01-07', '2027-01-12', '2027-01-14']); expect(enPrograma(l)[1].objetivo).toBe('La mía'); expect(l.semanas.find((w) => w.lunes === '2027-01-04')!.dias['2027-01-05']).toBeUndefined();
    expect(semanaDe(l, deIso('2027-01-05'))[1].tipo).toBe('descanso'); expect(semanaDe(quitaLibre(l, '2027-01-05'), deIso('2027-01-05'))[1].tipo).toBe('entreno');
    const h = { ...l, sesiones: l.sesiones.map((s) => (s.fecha === '2027-01-07' ? { ...s, hecha: true } : s)) }, m = diaLibre(h, '2027-01-12'); expect(enPrograma(m)).toHaveLength(8); expect(enPrograma(m).filter((s) => s.guion!.n === 1)).toHaveLength(1); expect(enPrograma(m)[1].fecha).toBe('2027-01-14');
    const suelta = { ...base(), sesiones: [{ ...l.sesiones[0], id: 'x', guion: undefined, fecha: '2027-01-05' }] }; expect(diaLibre(suelta, '2027-01-05').sesiones[0].fecha).toBe('2027-01-07');
  });
  it('se ajusta a otra duración sin perder el total', () => { for (const d of [60, 75, 100]) { const e = base(), x = aplicarPrograma({ ...e, equipo: { ...e.equipo, duracion: d } }, '2027-01-05'); for (const s of x.sesiones) expect(suma(s.bloques)).toBe(d); } });
});
describe('material', () => {
  const e = aplicarPrograma(base(), '2027-01-05'), ts = todas(e);
  it('cuenta petos, conos y porterías del dibujo', () => { const m = materialDe(ts.find((t) => t.id === 'b2-blo-franjas')!); expect(m).toMatchObject({ chino: 8, porteria: 2, peto: 8 }); expect(enPalabras(m)).toMatch(/petos/); });
  it('repite campo cuando sobra gente y avisa de lo que falta', () => { const t = ts.find((x) => x.id === 'b2-hh-girar')!; expect(campos(t, 18)).toBe(4); const s = e.sesiones.find((x) => x.guion?.n === 5)!, m = materialSesion(s, ts, 18); expect(m.mini).toBe(8); expect(falta({ equipo: { ...e.equipo, inventario: { mini: 4 } } }, m).join()).toMatch(/tienes 4/); expect(falta(e, m)).toEqual([]); });
  it('las ideas enlazan con tareas que existen', () => { for (const i of IDEAS) for (const t of i.tareas) expect(ts.some((x) => x.id === t), t).toBe(true); });
});
describe('alineaciones', () => {
  const e = conGente(base()), ids = e.jugadores.map((j) => j.id);
  it('en todos los sistemas pone portero y no repite', () => { for (const s of Object.keys(SISTEMAS)) { const o = mejorOnce(e, ids, s).once, v = Object.values(o); expect(v).toHaveLength(SISTEMAS[s].tam); expect(new Set(v).size).toBe(v.length); expect(e.jugadores.find((j) => j.id === o['1'])?.puesto, s).toBe('Portero'); } });
  it('cada uno en su puesto y en su lado', () => { const o = mejorOnce(e, ids, '1-4-4-2').once, h = huecos('1-4-4-2'); for (const x of h.filter((y) => y.rol === 'lateral')) expect(e.jugadores.find((j) => j.id === o[x.n])!.puesto).toBe(x.lado === 'd' ? 'Lateral derecho' : 'Lateral izquierdo'); });
  it('las características deciden entre dos del mismo puesto', () => { const x = { ...e, jugadores: e.jugadores.map((j) => (j.dorsal === 14 ? { ...j, rasgos: { duelo: 3, aereo: 3, lectura: 3, voz: 3 } } : j.puesto === 'Central' ? { ...j, rasgos: { duelo: 1, aereo: 1, lectura: 1 } } : j)) }; const o = mejorOnce(x, ids, '1-4-4-2').once; expect(Object.values(o)).toContain(x.jugadores[13].id); expect(porque(x, o, '1-4-4-2').some((q) => /Destaca en/.test(q.t))).toBe(true); });
  it('compara sistemas del mismo tamaño', () => { const c = comparaSistemas(e, ids); expect(c.length).toBeGreaterThan(3); expect(c.every((x) => x.nota >= 0 && x.nota <= 100)).toBe(true); });
  it('no hay puestos desconocidos', () => expect(e.jugadores.every((j) => PUESTOS.includes(j.puesto))).toBe(true));
});
describe('convocatoria, gestiones y revisión', () => {
  const e = conGente(aplicarPrograma(base(), hoy)), p = { ...partidoNuevo(e, '2027-01-10'), hora: '12:00', rival: 'Rival B', lugar: 'Campo Norte', convocados: e.jugadores.slice(0, 3).map((j) => j.id) };
  it('usa el sistema del equipo y cita una hora antes', () => { expect(p.sistema).toBe('1-4-4-2'); expect(quedada(p)).toBe('11:00'); });
  it('el aviso lleva todo y el recordatorio solo a quien falta', () => { const t = textoConvocatoria(e, p); for (const x of ['Rival B', 'domingo 10 de enero', '11:00', 'Campo Norte', 'NombreA']) expect(t.toLowerCase()).toContain(x.toLowerCase()); const q = { ...p, confirma: { [p.convocados[0]]: 'si' as const } }; expect(confirman(q).falta).toHaveLength(2); expect(textoRecordatorio(e, q)).not.toContain('NombreA'); });
  it('las gestiones con fecha salen en los avisos y las atrasadas, hoy', () => { const x = { ...e, gestiones: [{ id: 'a', t: 'Pedir llaves', grupo: 'Club', vence: '2020-01-01', hecho: false, nota: '' }] }; expect(avisos(x, hoy, 7).find((y) => y.tipo === 'gestion')?.fecha).toBe(hoy); });
  it('la revisión sale de los datos', () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); const l = iso(d), s = { ...e.sesiones[0], id: 'h', fecha: l, hecha: true, rpe: { [e.jugadores[0].id]: 9 }, valor: { [e.sesiones[0].bloques[1].id]: 'mal' as const } }, r = revision({ ...e, sesiones: [s] }, l, hoy); expect(r.cifras.find((c) => c.t === 'Minutos entrenados')?.v).toBe('90'); expect(r.ojo.join()).toMatch(/no funcionó/); expect(r.ojo.join()).toMatch(/Esfuerzo muy alto/); expect(r.fases.length).toBeGreaterThan(0); expect(textoRevision({ ...e, sesiones: [s] }, r)).toMatch(/Semana del/); });
  it('un estado antiguo se abre con las listas nuevas vacías', () => { const v = JSON.parse(JSON.stringify(estadoEjemplo())); delete v.gestiones; delete v.repasos; const n = normalizar(v); expect(n.gestiones).toEqual([]); expect(n.repasos).toEqual([]); });
});
describe('semanas sin partido', () => { it('con el calendario cargado, el domingo libre es descanso', () => { const b = base(), e = { ...b, partidos: ['2027-01-10', '2027-01-17', '2027-01-24'].map((f) => partidoNuevo(b, f)) }; expect(semanaDe(e, deIso('2026-12-29'))[6].tipo).toBe('descanso'); expect(semanaDe(e, deIso('2027-01-05'))[6].tipo).toBe('partido'); expect(semanaDe(b, deIso('2026-12-29'))[6].tipo).toBe('partido'); expect(md(e, '2026-12-29')).toBe(''); expect(md(e, '2027-01-05')).toBe('MD-5'); }); });
describe('compañero', () => {
  const e = conGente(aplicarPrograma(base(), hoy)), s = e.sesiones[0], dia = ['lunes', 'martes', 'miércoles', 'jueves'][(deIso(s.fecha).getDay() + 6) % 7];
  it('sabe qué se entrena un día concreto y no lo toma por una orden', () => { const r = responderSinIA(e, `¿Qué entrenamos el ${dia}?`); expect(r.propuestas).toHaveLength(0); expect(r.t).toContain(s.objetivo); expect(r.ir?.[0].h).toBe('#sesion-' + s.fecha); });
  it('sigue entendiendo las órdenes', () => expect(responderSinIA(e, 'Entrenamos martes y jueves a las 18:30').propuestas).toHaveLength(1));
  it('contesta sobre material, once, partido, gestiones y semana', () => { expect(responderSinIA(e, '¿Qué material necesito?').t).toMatch(/petos/); expect(responderSinIA(e, 'Dime ideas para usar los conos').t).toMatch(/^Conos/); expect(responderSinIA(e, '¿Qué alineación me propones?').t).toMatch(/1-/); expect(responderSinIA(e, '¿Cuándo jugamos y contra quién?').t).toMatch(/partido/); expect(responderSinIA(e, '¿Qué gestiones me quedan?').t).toMatch(/gestiones/); expect(responderSinIA(e, '¿Cómo vamos esta semana?').t).toMatch(/Sesiones hechas/); expect(responderSinIA(e, '¿Qué digo al empezar la sesión?').t).toContain(s.guion!.charla.slice(0, 30)); });
  it('«esta sesión» es la que tienes delante', () => { const o = e.sesiones[3]; expect(responderSinIA(e, '¿Qué material necesito para esta sesión?', 'sesion-' + o.fecha).t).toContain(enTexto(o.fecha)); });
  it('sabe de defensa y transiciones sin IA', () => { expect(responderSinIA(e, '¿Marco al hombre o en zona?').t).toMatch(/duelo|zona/i); expect(responderSinIA(e, 'transición defensiva').t).toMatch(/perderla/); });
  it('«recuérdame» propone una gestión y al aprobarla queda apuntada', () => { const r = responderSinIA(e, 'Recuérdame pedir las llaves el jueves'); expect(r.propuestas[0].cambio).toMatchObject({ tipo: 'gestion', t: 'Pedir las llaves', vence: queDia('jueves') }); const n = decidir({ ...e, propuestas: r.propuestas }, r.propuestas[0].id, true, 'propietario'); expect(n.gestiones).toHaveLength(1); });
  it('la IA puede rehacer una sesión, se compara y se deshace con las que existen', () => { const bruto = JSON.stringify({ respuesta: 'Te la recorto.', propuestas: [{ titulo: 'Sesión corta', porque: 'Vienen 14', cambio: { tipo: 'sesion', fecha: s.fecha, objetivo: 'Bloque', bloques: [{ id: 'b2-hh-sombra', minutos: 12 }, { id: 'no-existe', minutos: 20 }, { id: 'b2-bas-6', minutos: 20 }] } }] }), r = leerRespuesta(e, bruto, []); expect(r.propuestas).toHaveLength(1); expect(comparar(e, r.propuestas[0].cambio)[0].despues).toMatch(/sombra/); const n = decidir({ ...e, propuestas: r.propuestas }, r.propuestas[0].id, true, 'propietario'), x = n.sesiones.filter((y) => y.fecha === s.fecha); expect(x).toHaveLength(1); expect(x[0].bloques).toHaveLength(2); expect(n.propuestas[0].estado).toBe('aprobada'); });
  it('no toca una sesión ya hecha', () => { const x = { ...e, sesiones: e.sesiones.map((y) => ({ ...y, hecha: true })) }; expect(leerRespuesta(x, JSON.stringify({ respuesta: 'a', propuestas: [{ titulo: 'a', porque: 'b', cambio: { tipo: 'sesion', fecha: s.fecha, objetivo: 'x', bloques: [{ id: 'b-pilla', minutos: 10 }] } }] }), []).propuestas).toHaveLength(0); });
  it('a la IA le llega el día a día por dorsal, sin nombres', () => { const t = sistemaAgente(e, '¿Qué hago con esto?', (x) => x, 'sesion-' + s.fecha, true).texto; expect(t).toContain(s.objetivo); expect(t).toMatch(/1 portero/); expect(t).not.toMatch(/NombreA/); expect(contexto(e, 'presión', 'inicio')).toMatch(/Tareas que encajan/); expect(cuentaSesion(e, s)).toMatch(/Material/); });
  it('lo que se lee en alto no lleva símbolos', () => expect(paraLeer('- «Hola»\n- Dos')).not.toMatch(/[«»*-]/));
  it('una propuesta de gestión vacía no pasa', () => expect(leerRespuesta(e, JSON.stringify({ respuesta: 'a', propuestas: [{ titulo: 'x', porque: 'y', cambio: { tipo: 'gestion', t: '' } }] }), []).propuestas).toHaveLength(0));
  it('propuesta conserva su forma', () => expect(propuesta({ titulo: 'a', porque: 'b', cambio: { tipo: 'mejora', t: 'c' }, origen: 'tu' }).estado).toBe('pendiente'));
});
