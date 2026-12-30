import { useEffect, useRef, useState } from 'react';
import { cambiar, useEstado, ver } from '../almacen';
import { CampoTactico } from '../componentes/CampoTactico';
import { Dictar, Hoja, Pestanas } from '../componentes/ui';
import { Pizarra } from '../componentes/Pizarra';
import { comparar, crearPin, decidir, deshacer, proponerDeDatos, puedePin, vale } from '../evolucion';
import { filtrar } from '../ia/filtro';
import { leerRespuesta, responderSinIA, sistemaAgente, type Respuesta } from '../ia/agente';
import { consultar, usarIA } from '../ia/conexion';
import { nuevoId, type Decide, type Propuesta, type Turno } from '../modelo';

const avisa = (t: string) => dispatchEvent(new CustomEvent('aviso', { detail: t }));
const EJEMPLOS = ['¿Qué entrenamos el martes?', '¿Qué material necesito?', '¿Qué cambiarías?', 'Entrenamos martes y jueves a las 18:30', '¿Cómo explico una suplencia?', 'Letra más grande'];
type V = 'charla' | 'propuestas' | 'historial' | 'decide';

export function Asistente({ v: ini }: { v?: V }) {
  const [v, pon] = useState<V>(ini ?? 'charla'), n = useEstado((e) => e.propuestas).filter((p) => p.estado === 'pendiente').length;
  return <><h1>{{ charla: 'Habla con tu asistente', propuestas: 'Tú decides', historial: 'Lo que ha cambiado', decide: 'Quién decide' }[v]}</h1>
    <Pestanas xs={{ charla: 'Conversar', propuestas: n ? `Propuestas (${n})` : 'Propuestas', historial: 'Historial', decide: 'Quién decide' }} v={v} pon={pon} />
    {v === 'charla' ? <Charla /> : v === 'propuestas' ? <Pendientes /> : v === 'historial' ? <Historial /> : <Gobierno />}</>;
}

/** Pide la firma de quien decide. Si no hay ningún PIN, firma el propietario. */
function usarFirma() {
  const g = useEstado((e) => e.gobierno), [pide, pon] = useState<{ hace: (id: string) => void; solo?: boolean } | null>(null);
  const hay = !!g.propietario.pin;
  const firma = (hace: (id: string) => void, solo = false) => (hay ? pon({ hace, solo }) : hace('propietario'));
  return { firma, hoja: pide && <Firma quienes={pide.solo ? [g.propietario] : [g.propietario, ...g.delegados]} cierra={() => pon(null)} vale={(id) => { pide.hace(id); pon(null); }} /> };
}
function Firma({ quienes, cierra, vale: ok }: { quienes: Decide[]; cierra: () => void; vale: (id: string) => void }) {
  const [id, pon] = useState(quienes[0].id), [p, pin] = useState(''), [err, falla] = useState(''), q = quienes.find((x) => x.id === id)!, tope = useRef(0);
  const va = async () => { if (Date.now() < tope.current) { falla('Espera unos segundos antes de probar otra vez.'); return; } if (q.pin && (await vale(p, q.pin))) ok(id); else { tope.current = Date.now() + 2000; falla('El PIN no es correcto.'); pin(''); } };
  return <Hoja titulo="Firma la decisión" cierra={cierra}>{quienes.length > 1 && <label className="c">Quién eres<select value={id} onChange={(x) => pon(x.target.value)}>{quienes.map((x) => <option key={x.id} value={x.id}>{x.nombre || 'Propietario'}</option>)}</select></label>}<form className="pila" onSubmit={(x) => { x.preventDefault(); va(); }}><label className="c">PIN<input type="password" inputMode="numeric" autoComplete="off" value={p} onChange={(x) => pin(x.target.value)} /></label>{err && <p role="alert" style={{ color: 'var(--rojo)', fontWeight: 600 }}>{err}</p>}<div><button className="b si" disabled={!p}>Firmar</button></div></form></Hoja>;
}

export function Tarjeta({ p, corta }: { p: Propuesta; corta?: boolean }) {
  const e = useEstado((x) => x), { firma, hoja } = usarFirma(), xs = comparar(e, p.cambio), c = p.cambio;
  const va = (si: boolean) => firma((id) => { cambiar((x) => decidir(x, p.id, si, id)); avisa(si ? (ver().propuestas.find((x) => x.id === p.id)?.estado === 'aprobada' ? 'Aprobado y aplicado' : 'No se ha podido aplicar') : 'Rechazado. No cambia nada'); });
  return <article className="propuesta"><div className="pila" style={{ gap: 10 }}><div><h3>{p.titulo}</h3><span className="nota">{{ datos: 'Aprendido de tus sesiones', ia: 'Idea de la IA', tu: 'Pedido por ti' }[p.origen]}</span></div>
    <p><strong>Por qué:</strong> {p.porque}</p>{!!p.pruebas.length && <ul>{p.pruebas.map((x) => <li key={x}>{x}</li>)}</ul>}
    {p.estado === 'pendiente' && <><div className="cambios">{xs.map((x) => <div key={x.que}><strong>{x.que}</strong>{x.antes ? <p><s>{x.antes}</s></p> : null}<p className="nuevo">{x.despues}</p></div>)}</div>
      {c.tipo === 'jugada' && !corta && <CampoTactico j={c.jugada} t={Math.min(1, c.jugada.pasos.length - 1)} mini />}{c.tipo === 'tarea' && !corta && <Pizarra t={c.tarea} mini />}
      <div className="fila"><button className="b si" onClick={() => va(true)}>Aprobar</button><button className="b" onClick={() => va(false)}>Rechazar</button></div></>}
    {p.estado !== 'pendiente' && <p className="nota">{{ aprobada: 'Aprobada', rechazada: 'Rechazada', deshecha: 'Aprobada y después deshecha' }[p.estado]}{p.por ? ` por ${p.por}` : ''}{p.decidida ? `, ${new Date(p.decidida).toLocaleDateString('es-ES')}` : ''}.</p>}
    {p.estado === 'aprobada' && p.inversa && <div><button className="b p" onClick={() => firma((id) => { cambiar((x) => deshacer(x, p.id, id)); avisa('Deshecho: vuelve a estar como antes'); })}>Deshacer</button></div>}</div>{hoja}</article>;
}

/** La conversación, igual en la pantalla del asistente que en el botón de cualquier otra. */
export function usarCharla(pantalla: string, alContestar?: (t: string) => void, voz = false) {
  const e = useEstado((x) => x), [t, pon] = useState(''), [esp, espera] = useState(false);
  const { listo: hay, nube, nombre, prepara } = usarIA(), f = hay ? prepara(t) : { texto: t, salud: [] as string[], cambios: 0 }, turnos = e.charla.slice(-30);
  const manda = async (q: string) => {
    if (!q.trim() || esp) return; const fq = hay ? prepara(q) : null; if (fq?.salud.length) { pon(q); return; }
    pon(''); const yo: Turno = { id: nuevoId(), de: 'yo', t: q.trim() }; const previos = ver().charla.slice(-6); cambiar((x) => ({ ...x, charla: [...x.charla, yo].slice(-60) }));
    let r: Respuesta;
    const orden = responderSinIA(ver(), q, pantalla);
    // Lo que sale de tus datos se contesta al momento; la IA queda para lo que hay que pensar.
    if (!hay || orden.propuestas.length || (orden.ir?.length && q.length < 60)) r = orden;
    else { espera(true); try { const s = sistemaAgente(ver(), q, (x) => x, pantalla, voz); r = leerRespuesta(ver(), await consultar(s.texto, [...previos.filter((x) => !nube || !filtrar(x.t, ver().jugadores).salud.length).map((x) => `${x.de === 'yo' ? 'Entrenador' : 'Asistente'}: ${x.t.slice(0, 600)}`), `Entrenador: ${q}`].join('\n')), s.xs); } catch (x) { r = { ...orden, t: `${(x as Error).message}\n\nMientras tanto, esto es lo que tengo:\n\n${orden.t}` }; } espera(false); }
    cambiar((x) => ({ ...x, propuestas: [...r.propuestas, ...x.propuestas].slice(0, 120), charla: [...x.charla, { id: nuevoId(), de: 'agente' as const, t: r.t, fuentes: r.fuentes, propuestas: r.propuestas.map((p) => p.id), ir: r.ir }].slice(-60) })); alContestar?.(r.t);
  };
  return { t, pon, esp, manda, turnos, f, hay, nube, nombre };
}

function Charla() {
  const e = useEstado((x) => x), { t, pon, esp, manda, turnos, f, hay, nube, nombre } = usarCharla('asistente'), fin = useRef<HTMLDivElement>(null);
  useEffect(() => { fin.current?.scrollIntoView({ block: 'nearest' }); }, [e.charla.length, esp]);
  return <div className="cols"><section className="pila">
    <div className="charla" aria-live="polite">{!turnos.length && <div className="di"><p><strong>Pregúntame o dime qué quieres cambiar.</strong> Respondo con lo que hay en la biblioteca y con lo que tú me enseñas. Si propongo un cambio, te explico por qué y esperas tú a aprobarlo.</p></div>}
      {turnos.map((x) => <div key={x.id} className={x.de}><p style={{ whiteSpace: 'pre-wrap' }}>{x.t}</p>{!!x.fuentes?.length && <p className="nota">De: {x.fuentes.map((y, i) => <span key={y.t + i}>{i ? ' · ' : ''}{y.u ? <a href={y.u} target="_blank" rel="noreferrer">{y.t}</a> : y.t}</span>)}</p>}{!!x.ir?.length && <div className="fila">{x.ir.map((y) => <a key={y.h} className="b p" href={y.h} target={y.h.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{y.t}</a>)}</div>}{x.propuestas?.map((id) => { const p = e.propuestas.find((y) => y.id === id); return p && <Tarjeta key={id} p={p} />; })}</div>)}{esp && <p className="suave">Pensando…</p>}<div ref={fin} /></div>
    <div className="fila" style={{ gap: 6 }}>{EJEMPLOS.map((x) => <button key={x} className="b p" onClick={() => manda(x)}>{x}</button>)}</div>
    <form className="pila" onSubmit={(x) => { x.preventDefault(); manda(t); }}><label className="c">Tu mensaje<textarea value={t} style={{ minHeight: 70 }} onChange={(x) => pon(x.target.value)} onKeyDown={(x) => { if (x.key === 'Enter' && !x.shiftKey && !x.nativeEvent.isComposing) { x.preventDefault(); manda(t); } }} /></label>
      {hay && nube && f.cambios > 0 && <p className="nota">Se enviará así: «{f.texto}»</p>}{!!f.salud.length && <p style={{ color: 'var(--rojo)', fontWeight: 600 }}>No lo envío: hay datos de salud ({f.salud.join(', ')}). Escribe solo lo que puede hacer.</p>}
      <div className="fila"><button className="b si" disabled={!t.trim() || esp || !!f.salud.length}>Enviar</button><Dictar alOir={(x) => pon((a) => (a ? a + ' ' : '') + x)} />{!!turnos.length && <button type="button" className="b" onClick={() => cambiar((x) => ({ ...x, charla: [] }), true)}>Vaciar</button>}</div></form></section>
    <aside className="pila"><div className="caja osc pila"><h2>{hay ? `Conectado: ${nombre}` : 'Funciona sin IA'}</h2><p>{hay ? (nube ? 'Recibe tu mensaje, tu programa, las cifras del grupo y a cada jugador por su dorsal, con puesto y características. Nunca los nombres, las notas ni nada de salud.' : 'Todo se queda en tu red.') : 'Entiendo órdenes sencillas y busco en la biblioteca. Con un motor de IA, además converso, creo jugadas y razono las propuestas.'}</p><div><a className="b p" href="#motores">Elegir IA</a></div></div>
      {hay && <label className="fila caja" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}><input type="checkbox" checked={e.gobierno.solo} onChange={(x) => cambiar((y) => ({ ...y, gobierno: { ...y.gobierno, solo: x.target.checked } }))} /><span><strong>Que piense por su cuenta.</strong> Al cerrar cada sesión mira las cifras y te deja propuestas.{nube ? ' Cada vez consume saldo de tu clave.' : ''}</span></label>}
      <div><h3>Puedes decirme</h3><ul><li>«¿Qué alineación me propones?»</li><li>«Recuérdame pedir las llaves el jueves»</li><li>«Pon las sesiones de 80 minutos»</li><li>«Apunta: en nuestro club el lateral sube solo si el extremo cierra»</li><li>«Quiero que la aplicación tenga…» y lo guardo para programarlo</li></ul></div><a href="#biblioteca-fuentes">De dónde aprende</a></aside></div>;
}

function Pendientes() {
  const xs = useEstado((e) => e.propuestas).filter((p) => p.estado === 'pendiente');
  return <div className="pila g"><div className="fila"><button className="b" onClick={() => { const a = ver().propuestas.length; cambiar(proponerDeDatos); avisa(ver().propuestas.length > a ? 'Hay ideas nuevas' : 'Nada nuevo por ahora'); }}>Mirar mis sesiones otra vez</button></div>
    {xs.length ? <div className="lista-p">{xs.map((p) => <Tarjeta key={p.id} p={p} />)}</div> : <p>No hay nada pendiente. Miro tus sesiones cada vez que cierras una, y solo propongo si tengo pruebas.</p>}</div>;
}
function Historial() {
  const e = useEstado((x) => x), xs = e.propuestas.filter((p) => p.estado !== 'pendiente').sort((a, b) => (b.decidida ?? '').localeCompare(a.decidida ?? ''));
  return <div className="cols"><section>{xs.length ? <div className="lista-p">{xs.map((p) => <Tarjeta key={p.id} p={p} corta />)}</div> : <p>Aquí verás cada decisión, quién la tomó y un botón para volver atrás.</p>}</section>
    <aside className="pila"><h2>Mejoras por programar</h2><p className="suave">Lo que has aprobado y exige tocar el código. El asistente no puede reescribirse solo.</p>{e.mejoras.length ? e.mejoras.map((m) => <div key={m.id} className="lin pila" style={{ gap: 8 }}><p>{m.t}</p><div><a className="b p" target="_blank" rel="noreferrer" href={`https://github.com/moya2025/entrenador_pro/issues/new?title=${encodeURIComponent(m.t.slice(0, 90))}&body=${encodeURIComponent(`${m.t}\n\nPor qué: ${m.porque}`)}`}>Llevar a GitHub</a></div></div>) : <p>Ninguna.</p>}<p className="nota">El repositorio es público: no escribas nombres de jugadores.</p></aside></div>;
}

function Gobierno() {
  const g = useEstado((e) => e.gobierno), { firma, hoja } = usarFirma(), [p, pin] = useState(''), [n, nom] = useState(''), [np, npin] = useState(''), ok = puedePin(), bueno = (x: string) => /^\d{4,8}$/.test(x);
  const pon = (f: (x: typeof g) => typeof g) => cambiar((e) => ({ ...e, gobierno: f(e.gobierno) }));
  return <div className="cols"><section className="pila g"><div className="pila"><h2>Propietario</h2><p>Aprueba los cambios y nombra a quien pueda aprobar con él.</p><label className="c">Nombre<input value={g.propietario.nombre} readOnly={!!g.propietario.pin} onChange={(x) => pon((y) => ({ ...y, propietario: { ...y.propietario, nombre: x.target.value } }))} /></label>
      {!ok ? <p className="nota">El PIN solo funciona con la aplicación instalada desde su dirección segura.</p> : g.propietario.pin ? <div className="pila" style={{ gap: 8 }}><p><strong>PIN activado.</strong> Nadie aprueba nada sin él.</p><div><button className="b p peligro" onClick={() => firma(() => pon((y) => ({ ...y, propietario: { ...y.propietario, pin: null }, delegados: [] })), true)}>Quitar el PIN y los delegados</button></div></div>
        : <><label className="c">PIN de 4 a 8 cifras<input type="password" inputMode="numeric" autoComplete="new-password" value={p} onChange={(x) => pin(x.target.value)} /></label><div><button className="b si" disabled={!bueno(p)} onClick={async () => { const k = await crearPin(p); pon((y) => ({ ...y, propietario: { ...y.propietario, pin: k } })); pin(''); avisa('PIN activado'); }}>Activar el PIN</button></div></>}</div>
    <div className="pila"><h2>Delegados</h2>{g.delegados.map((d) => <div key={d.id} className="lin fila entre"><strong>{d.nombre}</strong><button className="b p peligro" onClick={() => firma(() => pon((y) => ({ ...y, delegados: y.delegados.filter((x) => x.id !== d.id) })), true)}>Retirar</button></div>)}{!g.delegados.length && <p className="suave">Nadie más. Todas las decisiones son tuyas.</p>}
      {g.propietario.pin ? <><div className="dos"><label className="c">Nombre<input value={n} onChange={(x) => nom(x.target.value)} /></label><label className="c">Su PIN<input type="password" inputMode="numeric" autoComplete="new-password" value={np} onChange={(x) => npin(x.target.value)} /></label></div><div><button className="b" disabled={!n.trim() || !bueno(np)} onClick={() => firma(async () => { const k = await crearPin(np); pon((y) => ({ ...y, delegados: [...y.delegados, { id: nuevoId(), nombre: n.trim(), pin: k }] })); nom(''); npin(''); avisa('Delegado añadido'); }, true)}>Nombrar delegado</button></div></> : <p className="nota">Para nombrar a alguien, activa antes tu PIN.</p>}</div></section>
    <aside className="pila"><div className="caja pila"><h2>Las reglas</h2><ul><li>Toda propuesta explica su porqué.</li><li>Nada cambia sin una firma.</li><li>Lo aprobado se puede deshacer.</li><li>Lo rechazado no vuelve con los mismos datos.</li><li>Un delegado aprueba, pero no nombra a otros.</li></ul></div><p className="nota">El PIN frena errores y curiosos. No es una caja fuerte: quien controle la tablet puede saltárselo. Si lo olvidas, haz una copia y recupérala: vuelve sin PIN.</p></aside>{hoja}</div>;
}
