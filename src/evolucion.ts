// Cómo evoluciona la aplicación: alguien propone, tú decides y todo se puede deshacer.
import { TAREAS_BASE } from './contenido/tareasBase';
import { llama, MOMENTOS, edadDe, nuevoId, type Ajustes, type Cambio, type Equipo, type Estado, type Inversa, type Momento, type Pin, type Propuesta, type Tarea } from './modelo';
import { minutosDe as minutosDePartido } from './partidos';
import { DIAS, enTexto, iso, m2PorJugador, media, minutosDe, suma } from './reglas';

/** Tus tareas primero. Una versión tuya de una tarea del banco sustituye a la original. */
export const todas = (e: Estado): Tarea[] => { const mias = new Set(e.tareas.map((t) => t.id)); return [...e.tareas, ...TAREAS_BASE.filter((t) => !mias.has(t.id))]; };
export const visibles = (e: Estado) => todas(e).filter((t) => !e.ocultas.includes(t.id));

const entre = (v: unknown, a: number, b: number) => { const n = Number(v); return Number.isFinite(n) ? Math.min(b, Math.max(a, Math.round(n))) : undefined; };
const limpio = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
const texto = (v: unknown, max: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined);
const esMomento = (m: unknown): m is Momento => typeof m === 'string' && Object.hasOwn(MOMENTOS, m);

/** Deja pasar solo los campos permitidos y dentro de límites, venga de donde venga la propuesta. */
export function sanear(c: Cambio): Cambio | null {
  const d = ('datos' in c && c.datos && typeof c.datos === 'object' ? c.datos : {}) as Record<string, any>;
  if (c.tipo === 'equipo') {
    const dias = Array.isArray(d.dias) ? [...new Set(d.dias.map((x: unknown) => entre(x, 0, 6)).filter((x: unknown) => x !== undefined))].sort() as number[] : undefined;
    const focos = d.focos && typeof d.focos === 'object' ? Object.fromEntries(Object.entries(d.focos).filter(([k, v]) => /^[0-6]$/.test(k) && Array.isArray(v)).map(([k, v]) => [k, (v as unknown[]).filter(esMomento).slice(0, 2)])) as Record<number, Momento[]> : undefined;
    const datos = limpio({ duracion: d.duracion === undefined ? undefined : entre(d.duracion, 30, 150), dias: dias?.length ? dias : undefined, hora: /^([01]\d|2[0-3]):[0-5]\d$/.test(d.hora) ? d.hora as string : undefined, diaPartido: d.diaPartido === undefined ? undefined : entre(d.diaPartido, 0, 6), focos: focos && Object.keys(focos).length ? focos : undefined });
    return Object.keys(datos).length ? { tipo: 'equipo', datos } : null;
  }
  if (c.tipo === 'ajustes') {
    const datos = limpio({ activacion: d.activacion === undefined ? undefined : entre(d.activacion, 10, 35), partido: d.partido === undefined ? undefined : entre(d.partido, 10, 45), margen: d.margen === undefined ? undefined : entre(d.margen, 0, 15), avisoCharla: d.avisoCharla === undefined ? undefined : entre(d.avisoCharla, 0, 180), texto: d.texto === 'normal' || d.texto === 'grande' ? d.texto as Ajustes['texto'] : undefined, mirar: Array.isArray(d.mirar) ? d.mirar.filter((x: unknown) => typeof x === 'string').slice(0, 6) as string[] : undefined });
    return Object.keys(datos).length ? { tipo: 'ajustes', datos } : null;
  }
  if (c.tipo === 'tareaCambio') {
    const datos = limpio({ titulo: texto(d.titulo, 80), objetivo: texto(d.objetivo, 300), reglas: texto(d.reglas, 700), conBalon: texto(d.conBalon, 300), sinBalon: texto(d.sinBalon, 300), masFacil: texto(d.masFacil, 300), masDificil: texto(d.masDificil, 300), material: texto(d.material, 200),
      largo: d.largo === undefined ? undefined : entre(d.largo, 5, 110), ancho: d.ancho === undefined ? undefined : entre(d.ancho, 5, 75), series: d.series === undefined ? undefined : entre(d.series, 1, 10), minutos: d.minutos === undefined ? undefined : entre(d.minutos, 1, 20), pausa: d.pausa === undefined ? undefined : entre(d.pausa, 0, 5), rpe: d.rpe === undefined ? undefined : entre(d.rpe, 1, 10), edadMin: d.edadMin === undefined ? undefined : entre(d.edadMin, 5, 18) });
    return typeof c.id === 'string' && Object.keys(datos).length ? { tipo: 'tareaCambio', id: c.id, datos } : null;
  }
  if (c.tipo === 'ocultar') return typeof c.id === 'string' ? c : null;
  if (c.tipo === 'frase') { const t = texto(c.t, 240); return t ? { tipo: 'frase', m: texto(c.m, 20) ?? 'inicio', t } : null; }
  if (c.tipo === 'saber') { const t = texto(c.t, 90), x = texto(c.texto, 6000); return t && x ? { tipo: 'saber', t, texto: x, fuente: texto(c.fuente, 160) ?? '' } : null; }
  if (c.tipo === 'mejora') { const t = texto(c.t, 500); return t ? { tipo: 'mejora', t } : null; }
  if (c.tipo === 'gestion') { const t = texto(c.t, 200); return t ? { tipo: 'gestion', t, vence: /^\d{4}-\d\d-\d\d$/.test(c.vence) ? c.vence : '' } : null; }
  if (c.tipo === 'sesion') { const bloques = (Array.isArray(c.bloques) ? c.bloques : []).slice(0, 7).flatMap((b) => { const m = entre(b?.minutos, 4, 45); return typeof b?.id === 'string' && m ? [{ id: b.id, minutos: m }] : []; }); return /^\d{4}-\d\d-\d\d$/.test(c.fecha) && bloques.length ? { tipo: 'sesion', fecha: c.fecha, objetivo: texto(c.objetivo, 120) ?? 'Sesión', bloques } : null; }
  return c.tipo === 'tarea' || c.tipo === 'jugada' ? c : null;
}

const pon = <T extends { id: string }>(xs: T[], x: T) => (xs.some((y) => y.id === x.id) ? xs.map((y) => (y.id === x.id ? x : y)) : [x, ...xs]);
function aplicar(e: Estado, p: Propuesta): { e: Estado; inversa: Inversa } | null {
  const c = sanear(p.cambio); if (!c) return null;
  if (c.tipo === 'equipo') {
    const datos: Partial<Equipo> = { ...c.datos }; if (c.datos.focos) datos.focos = { ...e.equipo.focos, ...c.datos.focos };
    const equipo = { ...e.equipo, ...datos }; equipo.dias = equipo.dias.filter((d) => d !== equipo.diaPartido);
    const antes = Object.fromEntries([...new Set([...Object.keys(datos), 'dias'])].map((k) => [k, e.equipo[k as keyof Equipo]]));
    return { e: { ...e, equipo }, inversa: { equipo: antes } };
  }
  if (c.tipo === 'ajustes') return { e: { ...e, ajustes: { ...e.ajustes, ...c.datos } }, inversa: { ajustes: Object.fromEntries(Object.keys(c.datos).map((k) => [k, e.ajustes[k as keyof Ajustes]])) } };
  if (c.tipo === 'ocultar') return { e: { ...e, ocultas: [...new Set([...e.ocultas, c.id])] }, inversa: { mostrar: c.id } };
  if (c.tipo === 'tareaCambio') { const t = todas(e).find((x) => x.id === c.id); if (!t) return null; return { e: { ...e, tareas: pon(e.tareas, { ...t, ...c.datos, origen: 'propia' }) }, inversa: { lista: { en: 'tareas', id: t.id, previo: e.tareas.find((x) => x.id === t.id) ?? null } } }; }
  if (c.tipo === 'tarea') return { e: { ...e, tareas: pon(e.tareas, c.tarea) }, inversa: { lista: { en: 'tareas', id: c.tarea.id, previo: null } } };
  if (c.tipo === 'jugada') return { e: { ...e, jugadas: pon(e.jugadas, c.jugada) }, inversa: { lista: { en: 'jugadas', id: c.jugada.id, previo: null } } };
  if (c.tipo === 'frase') return { e: { ...e, frasesPropias: pon(e.frasesPropias, { id: p.id, m: c.m, t: c.t }) }, inversa: { lista: { en: 'frasesPropias', id: p.id, previo: null } } };
  if (c.tipo === 'saber') return { e: { ...e, saberes: pon(e.saberes, { id: p.id, t: c.t, texto: c.texto, fuente: c.fuente }) }, inversa: { lista: { en: 'saberes', id: p.id, previo: null } } };
  if (c.tipo === 'gestion') return { e: { ...e, gestiones: pon(e.gestiones, { id: p.id, t: c.t, grupo: 'Equipo', vence: c.vence, hecho: false, nota: '' }) }, inversa: { lista: { en: 'gestiones', id: p.id, previo: null } } };
  if (c.tipo === 'sesion') { const ts = todas(e), bs = c.bloques.flatMap((b) => { const t = ts.find((x) => x.id === b.id); return t ? [{ id: nuevoId(), titulo: t.titulo, minutos: b.minutos, tareaId: t.id }] : []; }), ya = e.sesiones.find((s) => s.fecha === c.fecha); if (!bs.length || ya?.hecha) return null; const id = ya?.id ?? p.id; return { e: { ...e, sesiones: pon(e.sesiones, { id, fecha: c.fecha, hora: e.equipo.hora, objetivo: c.objetivo, bloques: bs, hecha: false, faltan: [], notas: [], valor: {}, rpe: {} }) }, inversa: { lista: { en: 'sesiones', id, previo: ya ?? null } } }; }
  return { e: { ...e, mejoras: pon(e.mejoras, { id: p.id, t: c.t, porque: p.porque }) }, inversa: { lista: { en: 'mejoras', id: p.id, previo: null } } };
}

/** Única puerta por la que una propuesta cambia algo. Sin una firma válida, no cambia nada. */
export function decidir(e: Estado, id: string, si: boolean, firma: string): Estado {
  const p = e.propuestas.find((x) => x.id === id), quien = [e.gobierno.propietario, ...e.gobierno.delegados].find((d) => d.id === firma);
  if (!p || p.estado !== 'pendiente' || !quien) return e;
  const r = si ? aplicar(e, p) : { e, inversa: undefined }; if (!r) return e;
  return { ...r.e, propuestas: e.propuestas.map((x) => (x.id === id ? { ...x, estado: si ? 'aprobada' : 'rechazada', por: quien.nombre || 'Propietario', decidida: new Date().toISOString(), inversa: r.inversa } : x)) };
}
export function deshacer(e: Estado, id: string, firma: string): Estado {
  const p = e.propuestas.find((x) => x.id === id), i = p?.inversa;
  if (!p || p.estado !== 'aprobada' || !i || ![e.gobierno.propietario, ...e.gobierno.delegados].some((d) => d.id === firma)) return e;
  let n: Estado = e;
  if (i.equipo) n = { ...n, equipo: { ...n.equipo, ...i.equipo } };
  if (i.ajustes) n = { ...n, ajustes: { ...n.ajustes, ...i.ajustes } };
  if (i.mostrar) n = { ...n, ocultas: n.ocultas.filter((x) => x !== i.mostrar) };
  if (i.lista) { const { en, id: q, previo } = i.lista; const xs = n[en] as { id: string }[]; n = { ...n, [en]: previo ? pon(xs, previo as { id: string }) : xs.filter((x) => x.id !== q) }; }
  return { ...n, propuestas: n.propuestas.map((x) => (x.id === id ? { ...x, estado: 'deshecha', inversa: undefined } : x)) };
}

const NOMBRES: Record<string, string> = { duracion: 'Duración de la sesión', dias: 'Días de entreno', hora: 'Hora', diaPartido: 'Día de partido', activacion: 'Activación', partido: 'Partido final', margen: 'Agua y organización', avisoCharla: 'Aviso al hablar', texto: 'Tamaño de letra', mirar: 'Jugadores en los que fijarte', largo: 'Largo', ancho: 'Ancho', series: 'Series', minutos: 'Minutos', pausa: 'Pausa', rpe: 'Esfuerzo', reglas: 'Reglas', titulo: 'Nombre', objetivo: 'Objetivo', conBalon: 'Con balón', sinBalon: 'Sin balón', masFacil: 'Más fácil', masDificil: 'Más difícil', material: 'Material', edadMin: 'Edad mínima' };
/** Antes y después, en palabras. */
export function comparar(e: Estado, c: Cambio): { que: string; antes: string; despues: string }[] {
  const ver = (k: string, v: any): string => v === undefined || v === null ? '' : k === 'dias' ? (v as number[]).map((d) => DIAS[d]).join(', ') : k === 'diaPartido' ? DIAS[v] : k === 'mirar' ? (v as string[]).map((i) => e.jugadores.find((j) => j.id === i)?.nombre ?? '').filter(Boolean).join(', ') || 'Nadie'
    : k === 'activacion' || k === 'partido' ? `${v} %` : ['duracion', 'margen', 'minutos', 'pausa'].includes(k) ? `${v} min` : k === 'avisoCharla' ? (v ? `A los ${v} segundos` : 'Sin aviso') : ['largo', 'ancho'].includes(k) ? `${v} m` : k === 'texto' ? (v === 'grande' ? 'Grande' : 'Normal') : String(v);
  const s = sanear(c); if (!s) return [];
  if (s.tipo === 'equipo') return Object.entries(s.datos).flatMap(([k, v]) => k === 'focos' ? Object.entries(v as Record<number, Momento[]>).map(([d, ms]) => ({ que: DIAS[+d], antes: e.equipo.focos?.[+d]?.map((m) => MOMENTOS[m]).join(' y ') || 'Lo decide la semana', despues: ms.map((m) => MOMENTOS[m]).join(' y ') })) : [{ que: NOMBRES[k], antes: ver(k, e.equipo[k as keyof Equipo]), despues: ver(k, v) }]);
  if (s.tipo === 'ajustes') return Object.entries(s.datos).map(([k, v]) => ({ que: NOMBRES[k], antes: ver(k, e.ajustes[k as keyof Ajustes]), despues: ver(k, v) }));
  if (s.tipo === 'tareaCambio') { const t = todas(e).find((x) => x.id === s.id); return t ? Object.entries(s.datos).map(([k, v]) => ({ que: NOMBRES[k], antes: ver(k, t[k as keyof Tarea]), despues: ver(k, v) })) : []; }
  if (s.tipo === 'ocultar') return [{ que: todas(e).find((x) => x.id === s.id)?.titulo ?? 'Tarea', antes: 'Se propone en las sesiones', despues: 'Deja de proponerse' }];
  if (s.tipo === 'frase') return [{ que: 'Frase nueva', antes: '', despues: s.t }];
  if (s.tipo === 'saber') return [{ que: 'Apunte nuevo', antes: '', despues: `${s.t}: ${s.texto.slice(0, 220)}` }];
  if (s.tipo === 'tarea') return [{ que: 'Tarea nueva', antes: '', despues: `${s.tarea.titulo}. ${s.tarea.reglas}` }];
  if (s.tipo === 'jugada') return [{ que: 'Jugada nueva', antes: '', despues: `${s.jugada.titulo}, en ${s.jugada.pasos.length} pasos` }];
  if (s.tipo === 'gestion') return [{ que: 'Gestión nueva', antes: '', despues: `${s.t}${s.vence ? ` (${enTexto(s.vence)})` : ''}` }];
  if (s.tipo === 'sesion') { const ya = e.sesiones.find((x) => x.fecha === s.fecha), tx = (xs: { t: string; m: number }[]) => xs.map((x) => `${x.t}, ${x.m}'`).join(' · '); return [{ que: `Sesión del ${enTexto(s.fecha)}`, antes: ya ? `${ya.objetivo}: ${tx(ya.bloques.map((b) => ({ t: b.titulo, m: b.minutos })))}` : '', despues: `${s.objetivo}: ${tx(s.bloques.map((b) => ({ t: todas(e).find((t) => t.id === b.id)?.titulo ?? '', m: b.minutos })).filter((x) => x.t))}` }]; }
  return [{ que: 'Para programar', antes: '', despues: s.t }];
}

type Idea = Omit<Propuesta, 'id' | 'estado' | 'fecha' | 'origen'>;
const f1 = (n: number) => n.toFixed(1).replace('.', ',');
/** Lo que la aplicación aprende de tus sesiones. Cada idea lleva las pruebas que la sostienen. */
export function analizar(e: Estado): Idea[] {
  const r: Idea[] = [], ts = todas(e), hechas = e.sesiones.filter((s) => s.hecha).sort((a, b) => a.fecha.localeCompare(b.fecha)), ult = hechas.slice(-4), dia = (f: string) => { const [, m, d] = f.split('-'); return `${+d}/${+m}`; };
  // 1 y 2. Tareas que no funcionan o que se han quedado cortas.
  for (const t of ts) {
    if (e.ocultas.includes(t.id)) continue;
    const v = hechas.flatMap((s) => s.bloques.filter((b) => b.tareaId === t.id && s.valor[b.id]).map((b) => ({ v: s.valor[b.id], f: s.fecha }))), mal = v.filter((x) => x.v === 'mal'), bien = v.filter((x) => x.v === 'bien');
    if (mal.length >= 2 && mal.length >= v.length / 2) {
      const m2 = m2PorJugador(t), pruebas = [`No funcionó en ${mal.length} de ${v.length} sesiones: ${mal.map((x) => dia(x.f)).join(', ')}.`];
      if (m2 && m2 < 90 && !e.tareas.some((x) => x.id === t.id)) r.push({ clave: `espacio-${t.id}`, titulo: `Más espacio en «${t.titulo}»`, porque: `Con ${m2} m² por jugador les cuesta. Con más sitio tendrán tiempo para decidir, y luego podrás reducirlo.`, pruebas, cambio: { tipo: 'tareaCambio', id: t.id, datos: { largo: Math.round(t.largo * 1.2), ancho: Math.round(t.ancho * 1.2) } } });
      else r.push({ clave: `ocultar-${t.id}-${mal.length}`, titulo: `Dejar de proponer «${t.titulo}»`, porque: 'No está funcionando con este grupo. Podrás recuperarla cuando quieras.', pruebas, cambio: { tipo: 'ocultar', id: t.id } });
    } else if (bien.length >= 3 && !mal.length && !['activacion', 'partido', 'calma'].includes(t.momento) && t.masDificil && !t.reglas.includes(t.masDificil)) r.push({ clave: `reto-${t.id}`, titulo: `Subir el nivel de «${t.titulo}»`, porque: 'La dominan. Si no cambia nada, dejarán de aprender con ella.', pruebas: [`Funcionó en ${bien.length} de ${v.length} sesiones.`], cambio: { tipo: 'tareaCambio', id: t.id, datos: { reglas: `${t.reglas} Reto: ${t.masDificil}` } } });
  }
  // 3. Las sesiones se alargan.
  const conReal = ult.filter((s) => s.real && Object.keys(s.real).length >= 2), exceso = conReal.map((s) => ({ f: s.fecha, d: Math.round(Object.values(s.real!).reduce((a, b) => a + b, 0) / 60 - suma(s.bloques.filter((b) => s.real![b.id] !== undefined))) }));
  const largas = exceso.filter((x) => x.d >= 5);
  if (largas.length >= 2 && e.ajustes.margen < 12) { const n = Math.min(12, e.ajustes.margen + Math.max(4, Math.round(media(largas.map((x) => x.d)) / 2))); r.push({ clave: `margen-${n}`, titulo: `Reservar ${n} minutos para agua y organización`, porque: 'Tus bloques se alargan y el partido final sale perdiendo. Es mejor contar con ese tiempo desde el principio.', pruebas: [`Te pasaste ${largas.map((x) => `${x.d} minutos el ${dia(x.f)}`).join(' y ')}.`], cambio: { tipo: 'ajustes', datos: { margen: n } } }); }
  // 4. Demasiada carga.
  const esf = ult.slice(-3).map((s) => ({ f: s.fecha, m: media(Object.values(s.rpe)), n: Object.keys(s.rpe).length })).filter((x) => x.n >= 5), duras = esf.filter((x) => x.m >= 7.5);
  if (duras.length >= 2 && e.equipo.duracion > 60) r.push({ clave: `carga-${e.equipo.duracion}`, titulo: `Acortar la sesión a ${e.equipo.duracion - 10} minutos`, porque: 'El grupo termina muy cansado varias veces seguidas. Baja un poco y vuelve a mirar en dos semanas.', pruebas: duras.map((x) => `Esfuerzo medio de ${f1(x.m)} el ${dia(x.f)}, con ${x.n} respuestas.`), cambio: { tipo: 'equipo', datos: { duracion: e.equipo.duracion - 10 } } });
  // 5. Un momento del juego olvidado.
  if (ult.length >= 4) {
    const vistos = new Map<Momento, number>(); for (const s of ult) for (const b of s.bloques) { const t = ts.find((x) => x.id === b.tareaId); if (t) vistos.set(t.momento, (vistos.get(t.momento) ?? 0) + b.minutos); }
    const falta = (['org_def', 'tr_def', 'org_of', 'tr_of', 'finalizacion', 'abp'] as Momento[]).find((m) => !vistos.has(m) && ts.some((t) => t.momento === m && t.edadMin <= edadDe(e.equipo.categoria)));
    const d = e.equipo.dias.find((x) => x !== e.equipo.diaPartido && !e.equipo.focos?.[x]?.length), mas = [...vistos].filter(([m]) => !['activacion', 'partido', 'calma'].includes(m)).sort((a, b) => b[1] - a[1])[0];
    if (falta && d !== undefined) r.push({ clave: `olvido-${falta}`, titulo: `Trabajar «${MOMENTOS[falta].toLowerCase()}» los ${DIAS[d].toLowerCase()}`, porque: 'En el partido pasa siempre, y no lo estás entrenando.', pruebas: [`Cero minutos en tus últimas ${ult.length} sesiones.`, ...(mas ? [`En cambio, «${MOMENTOS[mas[0]].toLowerCase()}» suma ${mas[1]} minutos.`] : [])], cambio: { tipo: 'equipo', datos: { focos: { [d]: [falta, mas?.[0] ?? 'org_of'] } } } });
  }
  // 6. Mucha charla.
  const hab = ult.filter((s) => s.habla && s.real).map((s) => ({ f: s.fecha, p: Math.round(s.habla! / Math.max(60, Object.values(s.real!).reduce((a, b) => a + b, 0)) * 100), m: Math.round(s.habla! / 60) })), muchas = hab.filter((x) => x.p >= 20);
  if (muchas.length >= 2 && !e.ajustes.avisoCharla) r.push({ clave: 'charla-45', titulo: 'Avisarte cuando lleves 45 segundos hablando', porque: 'Mientras explicas, nadie juega. Una vibración te ayuda a cortar.', pruebas: muchas.map((x) => `Hablaste ${x.m} minutos el ${dia(x.f)}: el ${x.p} % de la sesión.`), cambio: { tipo: 'ajustes', datos: { avisoCharla: 45 } } });
  // 7. Jugadores a los que casi no te diriges.
  const at = hechas.filter((s) => s.atencion && Object.keys(s.atencion).length >= 4).slice(-3);
  if (at.length >= 2) {
    const sin = e.jugadores.filter((j) => at.every((s) => !s.faltan.includes(j.id) && !s.atencion![j.id]) && !e.ajustes.mirar.includes(j.id)).slice(0, 4);
    if (sin.length) r.push({ clave: `mirar-${sin.map((j) => j.dorsal).join('-')}`, titulo: `Fijarte en ${sin.map((j) => llama(j) || j.dorsal).join(', ')}`, porque: 'Vinieron y no te dirigiste a ellos ninguna vez. Suele pasar con los que no dan problemas.', pruebas: [`Sin una palabra tuya registrada en las últimas ${at.length} sesiones.`], cambio: { tipo: 'ajustes', datos: { mirar: sin.map((j) => j.id) } } });
  }
  // 8. Goles que se repiten.
  const jug = e.partidos.filter((p) => p.estado === 'acabado').sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(-3), enc = new Map<Momento, number>(); for (const p of jug) for (const ev of p.eventos) if (ev.tipo === 'golrival' && ev.como) enc.set(ev.como, (enc.get(ev.como) ?? 0) + 1);
  const [mo, ng] = [...enc].sort((a, b) => b[1] - a[1])[0] ?? [], d8 = e.equipo.dias.filter((x) => x !== e.equipo.diaPartido && !e.equipo.focos?.[x]?.length).at(-1);
  if (mo && ng! >= 3 && d8 !== undefined) r.push({ clave: `goles-${mo}-${jug.at(-1)!.id}`, titulo: `Trabajar «${MOMENTOS[mo].toLowerCase()}» los ${DIAS[d8].toLowerCase()}`, porque: 'Os marcan una y otra vez de la misma forma.', pruebas: [`${ng} de los ${jug.flatMap((p) => p.eventos).filter((x) => x.tipo === 'golrival').length} goles encajados en los últimos ${jug.length} partidos.`], cambio: { tipo: 'equipo', datos: { focos: { [d8]: [mo, 'org_of'] } } } });
  // 9. Reparto de minutos.
  if (jug.length >= 3 && edadDe(e.equipo.categoria) < 18) { const poco = e.jugadores.filter((j) => { const c = jug.filter((p) => p.convocados.includes(j.id)); return c.length >= 2 && c.every((p) => (minutosDePartido(p).seg[j.id] ?? 0) < p.minimo * 60) && !e.ajustes.mirar.includes(j.id); }).slice(0, 4); if (poco.length) r.push({ clave: `minutos-${poco.map((j) => j.dorsal).join('-')}-${jug.at(-1)!.id}`, titulo: `Dar minutos a ${poco.map((j) => llama(j) || j.dorsal).join(', ')}`, porque: 'No han llegado al mínimo que tú marcaste. Te los señalo para el próximo entrenamiento y partido.', pruebas: [`Por debajo del mínimo en todos sus partidos de los últimos ${jug.length}.`], cambio: { tipo: 'ajustes', datos: { mirar: [...new Set([...e.ajustes.mirar, ...poco.map((j) => j.id)])].slice(0, 6) } } }); }
  return r;
}
/** Añade las ideas nuevas. Lo ya propuesto o rechazado no vuelve con las mismas pruebas. */
export function proponerDeDatos(e: Estado): Estado {
  const ya = new Set(e.propuestas.map((p) => p.clave)), n = analizar(e).filter((i) => !ya.has(i.clave));
  return n.length ? { ...e, propuestas: [...n.map((i): Propuesta => ({ ...i, id: nuevoId(), estado: 'pendiente', fecha: iso(new Date()), origen: 'datos' })), ...e.propuestas].slice(0, 120) } : e;
}
export const propuesta = (p: Pick<Propuesta, 'titulo' | 'porque' | 'cambio' | 'origen'> & { pruebas?: string[] }): Propuesta => ({ pruebas: [], ...p, id: nuevoId(), clave: `${p.origen}-${nuevoId()}`, estado: 'pendiente', fecha: iso(new Date()) });

// --- PIN. Es un freno para el día a día, no una caja fuerte: quien controle el dispositivo puede saltárselo.
export const puedePin = () => typeof crypto !== 'undefined' && !!crypto.subtle;
const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b as ArrayBuffer)].map((x) => x.toString(16).padStart(2, '0')).join('');
async function marca(pin: string, sal: string) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(sal), iterations: 150000 }, k, 256)); }
export async function crearPin(pin: string): Promise<Pin> { const sal = hex(crypto.getRandomValues(new Uint8Array(16))); return { sal, marca: await marca(pin, sal) }; }
export const vale = async (pin: string, p: Pin) => (await marca(pin, p.sal)) === p.marca;

/** Resumen para la IA: solo cifras del grupo, sin nombres. */
export function resumen(e: Estado): string {
  const h = e.sesiones.filter((s) => s.hecha).slice(-6), ts = visibles(e), min = (s: Estado['sesiones'][number]) => Math.round(Object.values(s.real ?? {}).reduce((a, b) => a + b, 0) / 60);
  return [`Equipo: ${e.equipo.categoria}, ${e.jugadores.length} jugadores. Entrena: ${e.equipo.dias.map((d) => `${d}=${DIAS[d]}`).join(', ')}. Partido: ${e.equipo.diaPartido}=${DIAS[e.equipo.diaPartido]}. Duración: ${e.equipo.duracion} min. Hora: ${e.equipo.hora}.`,
    `Ajustes: activación ${e.ajustes.activacion} %, partido final ${e.ajustes.partido} %, margen ${e.ajustes.margen} min, aviso al hablar ${e.ajustes.avisoCharla} s, letra ${e.ajustes.texto}.`,
    ...(Object.values(e.modelo).some((x) => x?.trim()) ? [`Modelo de juego: ${Object.entries(e.modelo).filter(([, x]) => x?.trim()).map(([k, x]) => `${MOMENTOS[k as Momento]}: ${x}`).join(' ; ')}`] : []),
    `Tareas (id | nombre | momento | m² por jugador | minutos): ${ts.slice(0, 30).map((t) => `${t.id} | ${t.titulo} | ${t.momento} | ${m2PorJugador(t)} | ${minutosDe(t)}`).join(' ; ')}`,
    `Últimas sesiones: ${h.map((s) => `${s.fecha}: ${s.bloques.map((b) => `${b.titulo} ${b.minutos}min ${s.valor[b.id] ?? 'sin valorar'}`).join(', ')}${min(s) ? `, real ${min(s)} min` : ''}${Object.keys(s.rpe).length ? `, esfuerzo ${f1(media(Object.values(s.rpe)))}` : ''}${s.habla ? `, entrenador hablando ${Math.round(s.habla / 60)} min` : ''}`).join(' ; ') || 'ninguna todavía'}`].join('\n');
}
