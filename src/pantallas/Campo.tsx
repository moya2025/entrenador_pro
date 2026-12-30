import { useEffect, useRef, useState } from 'react';
import { cambiar, useEstado, ver as estadoAhora } from '../almacen';
import { Dictar, Pestanas } from '../componentes/ui';
import { AprendeBloque, Guiada, VerTareaEnMarcha } from '../componentes/ComoSeHace';
import { MOMENTOS_FRASE, type MomentoFrase } from '../contenido/frases';
import { conNombre, frasesDe, proponer } from '../frasesDia';
import { llama, edadDe, nuevoId, type Campo as TCampo, type Sesion, type Valor } from '../modelo';
import { pensarSola } from '../ia/agente';
import { comprimir, grupos, jugadoresDe, media, reloj, reparto, suma } from '../reglas';
import { proponerDeDatos, todas, visibles } from '../evolucion';

let audio: AudioContext | null = null;
function pita() {
  navigator.vibrate?.([400, 150, 400]);
  if (!audio) return;
  for (const i of [0, 0.35, 0.7]) { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 1750; o.connect(g).connect(audio.destination); g.gain.setValueAtTime(0.5, audio.currentTime + i); g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + i + 0.28); o.start(audio.currentTime + i); o.stop(audio.currentTime + i + 0.3); }
}
const VAL: [Valor, string][] = [['bien', 'Funcionó'], ['medias', 'A medias'], ['mal', 'No funcionó']];

export function Campo() {
  const e = useEstado((x) => x), c = e.campo, s = e.sesiones.find((x) => x.id === c?.sesionId);
  const [v, pon] = useState<'tarea' | 'gente' | 'aten' | 'frases' | 'notas' | 'plan'>('tarea'), [cierre, cerrar] = useState(false);
  const [ahora, tic] = useState(Date.now()), pitado = useRef<number | null>(null);
  const fin = c?.fin ?? null, desde = c?.habla ?? null, avisado = useRef<number | null>(null);
  useEffect(() => { if (!fin && !desde) return; const t = setInterval(() => tic(Date.now()), 250); return () => clearInterval(t); }, [fin, desde]);
  const resto = !c ? 0 : c.fin ? Math.max(0, Math.ceil((c.fin - ahora) / 1000)) : c.resto;
  useEffect(() => { if (c?.fin && resto === 0 && pitado.current !== c.fin) { pitado.current = c.fin; pita(); } }, [resto, c?.fin]);
  const lleva = desde ? Math.max(0, Math.floor((ahora - desde) / 1000)) : 0, tope = e.ajustes.avisoCharla;
  useEffect(() => { if (desde && tope && lleva >= tope && avisado.current !== desde) { avisado.current = desde; navigator.vibrate?.([200, 100, 200]); } }, [lleva, desde, tope]);
  // Mantiene la pantalla encendida mientras corre el reloj.
  useEffect(() => { if (!fin) return; let w: any, vivo = true; const pide = async () => { try { w = await (navigator as any).wakeLock?.request('screen'); if (!vivo) w?.release(); } catch { /* no disponible */ } }; pide(); const vuelve = () => { if (document.visibilityState === 'visible') { tic(Date.now()); pide(); } }; document.addEventListener('visibilitychange', vuelve); return () => { vivo = false; w?.release?.(); document.removeEventListener('visibilitychange', vuelve); }; }, [fin]);

  if (!c || !s) return <main className="pila"><h1>No hay ninguna sesión en marcha</h1><div><a className="b si" href="#inicio">Volver al inicio</a></div></main>;
  const b = s.bloques[c.bloque], t = todas(e).find((x) => x.id === b.tareaId);
  const ses = (f: (x: Sesion) => Sesion) => cambiar((x) => ({ ...x, sesiones: x.sesiones.map((y) => y.id === s.id ? f(y) : y) }));
  const cam = (n: Partial<TCampo>) => cambiar((x) => ({ ...x, campo: x.campo && { ...x.campo, ...n } }));
  // Tiempo real del bloque: lo consumido, más lo que siguió después de llegar a cero.
  const cuenta = () => { const total = c.total ?? b.minutos * 60, pasado = c.fin && Date.now() > c.fin ? Math.min(1800, (Date.now() - c.fin) / 1000) : 0, x = Math.round(Math.max(0, total - resto) + pasado); if (x > 20) ses((y) => ({ ...y, real: { ...y.real, [b.id]: x } })); };
  const calla = () => { if (c.habla) { const x = Math.min(1800, Math.round((Date.now() - c.habla) / 1000)); ses((y) => ({ ...y, habla: (y.habla ?? 0) + x })); cam({ habla: null }); } };
  const irA = (i: number) => { cuenta(); calla(); cam({ bloque: i, fin: null, resto: s.bloques[i].minutos * 60, total: s.bloques[i].minutos * 60 }); };
  const marcha = () => { try { audio ??= new AudioContext(); audio.resume(); } catch { /* sin sonido */ } tic(Date.now()); if (c.fin) cam({ fin: null, resto }); else cam({ fin: Date.now() + (resto || b.minutos * 60) * 1000 }); };
  const pueden = e.jugadores.filter((j) => j.estado === 'disponible' || j.estado === 'tocado'), estan = pueden.filter((j) => !s.faltan.includes(j.id));
  if (cierre) return <Cierre s={s} ses={ses} vuelve={() => cerrar(false)} />;
  const ult = c.bloque === s.bloques.length - 1;
  return <div className="campo">
    <div className="arriba"><div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <div className="fila entre"><span>Bloque {c.bloque + 1} de {s.bloques.length}</span><a href="#inicio" style={{ color: '#fff', minHeight: 44, display: 'flex', alignItems: 'center' }}>Salir</a></div>
      <h1 style={{ fontSize: 'clamp(23px,4vw,34px)' }}>{b.titulo}</h1>
      <div className="fila entre" style={{ gap: '12px 40px', marginTop: 8 }}>
        <div role="timer" className={'reloj' + (resto === 0 ? ' fin' : '')}>{reloj(resto)}</div>
        <div className="pila" style={{ flex: '1 1 300px', gap: 10 }}>
          <div className="fila" style={{ flexWrap: 'nowrap' }}><button className="b si grande" onClick={marcha}>{c.fin && resto > 0 ? 'Pausa' : resto === 0 ? 'Repetir' : resto < b.minutos * 60 ? 'Seguir' : 'Empezar'}</button>
            <button className="b grande" onClick={() => ult ? (cuenta(), calla(), cam({ fin: null, resto }), cerrar(true)) : irA(c.bloque + 1)}>{ult ? 'Terminar' : 'Siguiente'}</button></div>
          <div className="fila" style={{ flexWrap: 'nowrap' }}><button className="b p" style={{ flex: 1 }} disabled={!c.bloque} onClick={() => irA(c.bloque - 1)}>Anterior</button><button className="b p" style={{ flex: 1 }} onClick={() => cam({ total: (c.total ?? b.minutos * 60) + 60, ...(c.fin ? { fin: Math.max(c.fin, Date.now()) + 60000 } : { resto: resto + 60 }) })}>Un minuto más</button></div>
          <button className={'b p' + (desde ? ' si' : '')} aria-pressed={!!desde} onClick={() => { if (desde) calla(); else { tic(Date.now()); cam({ habla: Date.now() }); } }}>{desde ? `Hablando ${reloj(lleva)}${tope && lleva >= tope ? '. Que jueguen' : '. Toca al acabar'}` : `Voy a hablar${s.habla ? `. Llevas ${reloj(s.habla)}` : ''}`}</button>
        </div>
      </div>
    </div></div>
    <div className="cuerpo">
      <Pestanas xs={{ tarea: 'Tarea', gente: `Lista (${estan.length})`, aten: 'A quién', frases: 'Qué decir', notas: 'Notas', plan: 'Cambio de plan' }} v={v} pon={pon} />
      {v === 'tarea' && <div className="cols"><div className="pila">{!c.bloque && s.guion && <div className="caja osc pila"><h2>Para empezar</h2><p style={{ fontSize: 19 }}>{s.guion.charla}</p></div>}{ult && s.guion && <div className="caja osc pila"><h2>Para acabar</h2><p style={{ fontSize: 19 }}>{s.guion.cierre}</p></div>}{t ? <><VerTareaEnMarcha t={t} />{b.detalle && <p style={{ fontSize: 18 }}><strong>Organización:</strong> {b.detalle}</p>}<p style={{ fontSize: 18 }}>{t.reglas}</p><Guiada t={t} /></> : <><p style={{ fontSize: 18 }}>{b.detalle}</p><AprendeBloque titulo={b.titulo} /></>}</div>
        <aside className="pila">{t && <div className="caja pila" style={{ fontSize: 18 }}><p><strong>Con balón:</strong> {t.conBalon}</p><p><strong>Sin balón:</strong> {t.sinBalon}</p></div>}{t && <div><p><strong>Si les cuesta:</strong> {t.masFacil}</p><p style={{ marginTop: 8 }}><strong>Si les sobra:</strong> {t.masDificil}</p></div>}{s.guion && <div><h3>En qué fijarte</h3><ul>{s.guion.fijate.map((x) => <li key={x}>{x}</li>)}</ul></div>}{!!estan.length && <p>{reparto(estan.filter((j) => j.puesto !== 'Portero').length)}</p>}</aside></div>}
      {v === 'gente' && <Gente s={s} ses={ses} />}
      {v === 'aten' && <Atencion s={s} ses={ses} />}
      {v === 'plan' && <Plan s={s} ses={ses} desde={c.bloque} hecho={() => { cam({ fin: null, resto: 0, total: 0 }); const n = estadoAhora().sesiones.find((x) => x.id === s.id)!.bloques[c.bloque].minutos * 60; cam({ resto: n, total: n }); pon('tarea'); }} estan={estan.length} />}
      {v === 'frases' && <Decir />}
      {v === 'notas' && <Notas s={s} ses={ses} bloque={b.titulo} />}
    </div>
  </div>;
}

function Gente({ s, ses }: { s: Sesion; ses: (f: (x: Sesion) => Sesion) => void }) {
  const js = useEstado((x) => x.jugadores), [n, cuantos] = useState(2), [g, haz] = useState<string[][]>([]);
  const pueden = js.filter((j) => j.estado === 'disponible' || j.estado === 'tocado'), no = js.filter((j) => j.estado === 'lesionado' || j.estado === 'ausente');
  const estan = pueden.filter((j) => !s.faltan.includes(j.id)), et = (id: string) => { const j = js.find((x) => x.id === id); return j ? `${j.dorsal} ${llama(j)}` : ''; };
  if (!js.length) return <p>Añade tu plantilla en Equipo para pasar lista.</p>;
  return <div className="pila g"><section className="pila"><p><strong>Han venido {estan.length} de {pueden.length}.</strong> Toca a quien falte.</p>
    <div className="asis">{pueden.map((j) => { const f = s.faltan.includes(j.id); return <button key={j.id} className={f ? 'no' : ''} aria-pressed={!f} onClick={() => ses((x) => ({ ...x, faltan: f ? x.faltan.filter((y) => y !== j.id) : [...x.faltan, j.id] }))}>{j.dorsal}<span>{llama(j)}{j.estado === 'tocado' ? ' *' : ''}</span></button>; })}</div>
    {pueden.some((j) => j.estado === 'tocado') && <p className="nota">* Con molestias.</p>}{!!no.length && <p className="nota">No cuentan hoy: {no.map((j) => llama(j) || j.dorsal).join(', ')}.</p>}</section>
    <section className="pila"><h2>Hacer grupos</h2><div className="fila">{[2, 3, 4].map((k) => <button key={k} className={'b p' + (n === k ? ' on' : '')} aria-pressed={n === k} onClick={() => cuantos(k)}>{k} grupos</button>)}<button className="b p si" onClick={() => haz(grupos(estan.map((j) => j.id), n))}>Repartir</button></div>
      {!!g.length && <div className="dos">{g.map((x, i) => <div key={i} className="caja"><h3>Grupo {i + 1}</h3><p>{x.map(et).join(', ')}</p></div>)}</div>}</section></div>;
}

function Decir() {
  const e = useEstado((x) => x), [m, pon] = useState<MomentoFrase>('tarea'); const f = proponer(e, m);
  const usa = () => f && cambiar((x) => ({ ...x, usadas: { ...x.usadas, [f.id]: new Date().toISOString() } }));
  return <div className="pila g"><div className="fila" style={{ gap: 6 }}>{(['tarea', 'acierto', 'error', 'cansancio', 'confianza', 'portero', 'cierre'] as MomentoFrase[]).map((k) => <button key={k} className={'b p' + (m === k ? ' on' : '')} aria-pressed={m === k} onClick={() => pon(k)}>{MOMENTOS_FRASE[k]}</button>)}</div>
    {f && <div className="caja osc pila"><p className="frase" style={{ fontSize: 'clamp(24px,5vw,38px)' }}>{conNombre(f.t)}</p><div><button className="b si" onClick={usa}>Otra</button></div></div>}
    <ul style={{ listStyle: 'none', padding: 0 }}>{frasesDe(e, m).filter((x) => x.id !== f?.id).slice(0, 6).map((x) => <li key={x.id} className="lin">{conNombre(x.t)}</li>)}</ul></div>;
}

function Notas({ s, ses, bloque }: { s: Sesion; ses: (f: (x: Sesion) => Sesion) => void; bloque: string }) {
  const [t, pon] = useState(''); const guarda = (x: string) => { const y = x.trim(); if (!y) return; ses((z) => ({ ...z, notas: [{ id: nuevoId(), texto: y, bloque, cuando: new Date().toISOString() }, ...z.notas] })); pon(''); };
  return <div className="pila"><label className="c">Nota sobre «{bloque}»<textarea value={t} onChange={(x) => pon(x.target.value)} /></label><div className="fila"><button className="b si" disabled={!t.trim()} onClick={() => guarda(t)}>Guardar nota</button><Dictar alOir={(x) => pon((a) => (a ? a + ' ' : '') + x)} /></div>
    <p className="nota">No escribas aquí datos de salud ni confidencias.</p>{s.notas.map((n) => <div key={n.id} className="lin fila entre"><span style={{ flex: 1 }}><strong>{n.bloque}.</strong> {n.texto}</span><button className="b p peligro" onClick={() => ses((x) => ({ ...x, notas: x.notas.filter((y) => y.id !== n.id) }))}>Borrar</button></div>)}</div>;
}

function Cierre({ s, ses, vuelve }: { s: Sesion; ses: (f: (x: Sesion) => Sesion) => void; vuelve: () => void }) {
  const js = useEstado((x) => x.jugadores).filter((j) => (j.estado === 'disponible' || j.estado === 'tocado') && !s.faltan.includes(j.id)); const [q, quien] = useState(js[0]?.id ?? '');
  const r = Object.values(s.rpe), j = js.find((x) => x.id === q);
  return <main className="pila g"><div className="pila" style={{ gap: 8 }}><h1>¿Cómo ha ido?</h1><p className="suave">Tu valoración ordena las próximas propuestas.</p></div>
    <Balance s={s} />
    <section>{s.bloques.map((b) => <div key={b.id} className="lin fila entre"><strong style={{ flex: '1 1 220px' }}>{b.titulo}</strong><div className="fila" style={{ gap: 6 }}>{VAL.map(([k, n]) => <button key={k} className={'b p' + (s.valor[b.id] === k ? ' on' : '')} aria-pressed={s.valor[b.id] === k} onClick={() => ses((x) => ({ ...x, valor: { ...x.valor, [b.id]: k } }))}>{n}</button>)}</div></div>)}</section>
    {!!js.length && <section className="pila"><h2>Esfuerzo de cada jugador, de 1 a 10</h2><p className="suave">Pásales la tablet uno a uno. Respondidos: {r.length} de {js.length}{r.length ? `. Media ${media(r).toFixed(1).replace('.', ',')}` : ''}.</p>
      <div className="asis">{js.map((x) => <button key={x.id} className={x.id === q ? '' : 'no'} aria-pressed={x.id === q} onClick={() => quien(x.id)}>{x.dorsal} {s.rpe[x.id] ? `· ${s.rpe[x.id]}` : ''}<span>{llama(x)}</span></button>)}</div>
      {j && <div className="caja pila"><h3>{llama(j) || `Dorsal ${j.dorsal}`}: ¿cuánto te ha costado?</h3><div className="asis peq">{Array.from({ length: 10 }, (_, i) => i + 1).map((n) => <button key={n} className={s.rpe[q] === n ? '' : 'no'} onClick={() => { ses((x) => ({ ...x, rpe: { ...x.rpe, [q]: n } })); const i = js.findIndex((x) => x.id === q); if (js[i + 1]) quien(js[i + 1].id); }}>{n}</button>)}</div><p className="nota">1, muy fácil. 5, duro. 10, lo máximo que puedes dar.</p></div>}</section>}
    <section className="caja osc pila"><p className="frase">Una palabra cada uno: ¿qué os lleváis hoy?</p></section>
    <div className="fila"><button className="b si" onClick={() => { ses((x) => ({ ...x, hecha: true })); cambiar((x) => proponerDeDatos({ ...x, campo: null })); pensarSola(); location.hash = 'hoy'; dispatchEvent(new CustomEvent('aviso', { detail: `Sesión guardada: ${suma(s.bloques)} minutos` })); }}>Guardar y cerrar la sesión</button><button className="b" onClick={vuelve}>Volver al campo</button></div>
  </main>;
}

/** A quién te diriges. Lo normal es hablar siempre a los mismos sin darse cuenta. */
function Atencion({ s, ses }: { s: Sesion; ses: (f: (x: Sesion) => Sesion) => void }) {
  const e = useEstado((x) => x), js = e.jugadores.filter((j) => (j.estado === 'disponible' || j.estado === 'tocado') && !s.faltan.includes(j.id)), [k, tipo] = useState<'bien' | 'corrige'>('bien');
  const a = s.atencion ?? {}, sin = js.filter((j) => !a[j.id]), suma2 = (x: 'bien' | 'corrige') => Object.values(a).reduce((n, y) => n + y[x], 0);
  if (!js.length) return <p>Añade tu plantilla en Equipo para usar esto.</p>;
  return <div className="pila"><p>Cada vez que te dirijas a un jugador, toca su nombre. Al final verás a quién no le has dicho nada.</p>
    <div className="fila" style={{ gap: 6 }}><button className={'b' + (k === 'bien' ? ' on' : '')} aria-pressed={k === 'bien'} onClick={() => tipo('bien')}>Le animo</button><button className={'b' + (k === 'corrige' ? ' on' : '')} aria-pressed={k === 'corrige'} onClick={() => tipo('corrige')}>Le corrijo</button><button className="b p" disabled={!Object.keys(a).length} onClick={() => ses((x) => ({ ...x, atencion: {} }))}>Empezar de cero</button></div>
    <div className="asis">{js.map((j) => <button key={j.id} className={a[j.id] ? '' : 'no'} onClick={() => ses((x) => { const y = x.atencion?.[j.id] ?? { bien: 0, corrige: 0 }; return { ...x, atencion: { ...x.atencion, [j.id]: { ...y, [k]: y[k] + 1 } } }; })}>{j.dorsal}{e.ajustes.mirar.includes(j.id) ? ' ★' : ''}<span>{llama(j)}</span><span>{a[j.id] ? `${a[j.id].bien} y ${a[j.id].corrige}` : 'nada'}</span></button>)}</div>
    <p><strong>{suma2('bien')} ánimos y {suma2('corrige')} correcciones.</strong> {sin.length ? `Sin una palabra: ${sin.map((j) => llama(j) || j.dorsal).join(', ')}.` : 'Les has hablado a todos.'}</p><p className="nota">El primer número son ánimos y el segundo, correcciones.{e.ajustes.mirar.length ? ' La estrella marca en quién querías fijarte.' : ''}</p></div>;
}

/** Llueve, faltan jugadores o te quitan medio campo: rehace lo que queda. */
function Plan({ s, ses, desde, hecho, estan }: { s: Sesion; ses: (f: (x: Sesion) => Sesion) => void; desde: number; hecho: () => void; estan: number }) {
  const e = useEstado((x) => x), quedan = s.bloques.slice(desde), [n, min] = useState(Math.min(120, suma(quedan))), [g, gente] = useState(estan || 14), nuevo = comprimir(quedan, n), ts = todas(e), edad = edadDe(e.equipo.categoria);
  const malas = quedan.map((b) => ({ b, t: ts.find((t) => t.id === b.tareaId) })).filter((x) => x.t && jugadoresDe(x.t) > g).map((x) => ({ ...x, otra: visibles(e).filter((t) => t.id !== x.t!.id && t.momento === x.t!.momento && jugadoresDe(t) <= g && t.edadMin <= edad)[0] ?? visibles(e).filter((t) => jugadoresDe(t) <= g && jugadoresDe(t) > 0 && t.edadMin <= edad && !quedan.some((b) => b.tareaId === t.id)).sort((a, b) => jugadoresDe(b) - jugadoresDe(a))[0] }));
  return <div className="cols"><section className="pila"><h2>Me quedan {n} minutos</h2><input type="range" min={5} max={120} value={n} aria-label="Minutos que quedan" onChange={(x) => min(+x.target.value)} /><div>{nuevo.map((b) => <p key={b.id} className="lin fila entre"><span>{b.titulo}</span><strong>{b.minutos} min</strong></p>)}</div>{nuevo.length < quedan.length && <p>Sale de la sesión: {quedan.filter((b) => !nuevo.some((x) => x.id === b.id)).map((b) => b.titulo).join(', ')}.</p>}<div><button className="b si" onClick={() => { ses((x) => ({ ...x, bloques: [...x.bloques.slice(0, desde), ...nuevo] })); hecho(); }}>Usar este plan</button></div></section>
    <section className="pila"><h2>Somos {g}</h2><input type="range" min={4} max={26} value={g} aria-label="Jugadores presentes" onChange={(x) => gente(+x.target.value)} /><p>{reparto(g)}</p>{malas.length ? malas.map((x) => <div key={x.b.id} className="lin pila" style={{ gap: 8 }}><p><strong>{x.b.titulo}</strong> pide {jugadoresDe(x.t!)}.</p>{x.otra ? <div><button className="b p" onClick={() => ses((y) => ({ ...y, bloques: y.bloques.map((z) => (z.id === x.b.id ? { ...z, tareaId: x.otra!.id, titulo: x.otra!.titulo } : z)) }))}>Cambiar por «{x.otra.titulo}»</button></div> : <p>No tengo otra que encaje. Rota o reduce equipos.</p>}</div>) : <p>Todas las tareas que quedan encajan con ese número.</p>}</section></div>;
}

function Balance({ s }: { s: Sesion }) {
  const e = useEstado((x) => x), t = Object.values(s.real ?? {}).reduce((a, b) => a + b, 0), a = s.atencion ?? {}, sin = Object.keys(a).length ? e.jugadores.filter((j) => (j.estado === 'disponible' || j.estado === 'tocado') && !s.faltan.includes(j.id) && !a[j.id]) : [];
  if (!s.habla && !Object.keys(a).length) return null;
  return <section className="caja"><h2>Tu espejo</h2>{!!s.habla && <p style={{ marginTop: 8 }}><strong>Has hablado {reloj(s.habla)}.</strong>{t > 120 ? ` Es el ${Math.min(100, Math.round(s.habla / t * 100))} % de la sesión.` : ''}</p>}{!!Object.keys(a).length && <p style={{ marginTop: 8 }}>{sin.length ? <><strong>No le has dicho nada a {sin.map((j) => llama(j) || j.dorsal).join(', ')}.</strong> Acércate antes de que se vayan.</> : <strong>Les has hablado a todos.</strong>}</p>}</section>;
}
