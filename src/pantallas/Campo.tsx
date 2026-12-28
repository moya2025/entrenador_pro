import { useEffect, useRef, useState } from 'react';
import { cambiar, useEstado } from '../almacen';
import { Dictar, Pestanas } from '../componentes/ui';
import { Pizarra } from '../componentes/Pizarra';
import { MOMENTOS_FRASE, type MomentoFrase } from '../contenido/frases';
import { conNombre, frasesDe, proponer } from '../frasesDia';
import { nuevoId, type Campo as TCampo, type Sesion, type Valor } from '../modelo';
import { grupos, media, reloj, reparto, suma } from '../reglas';
import { todas } from './Entrenar';

let audio: AudioContext | null = null;
function pita() {
  navigator.vibrate?.([400, 150, 400]);
  if (!audio) return;
  for (const i of [0, 0.35, 0.7]) { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 1750; o.connect(g).connect(audio.destination); g.gain.setValueAtTime(0.5, audio.currentTime + i); g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + i + 0.28); o.start(audio.currentTime + i); o.stop(audio.currentTime + i + 0.3); }
}
const VAL: [Valor, string][] = [['bien', 'Funcionó'], ['medias', 'A medias'], ['mal', 'No funcionó']];

export function Campo() {
  const e = useEstado((x) => x), c = e.campo, s = e.sesiones.find((x) => x.id === c?.sesionId);
  const [v, pon] = useState<'tarea' | 'gente' | 'frases' | 'notas'>('tarea'), [cierre, cerrar] = useState(false);
  const [ahora, tic] = useState(Date.now()), pitado = useRef<number | null>(null);
  const fin = c?.fin ?? null;
  useEffect(() => { if (!fin) return; const t = setInterval(() => tic(Date.now()), 250); return () => clearInterval(t); }, [fin]);
  const resto = !c ? 0 : c.fin ? Math.max(0, Math.ceil((c.fin - ahora) / 1000)) : c.resto;
  useEffect(() => { if (c?.fin && resto === 0 && pitado.current !== c.fin) { pitado.current = c.fin; pita(); } }, [resto, c?.fin]);
  // Mantiene la pantalla encendida mientras corre el reloj.
  useEffect(() => { if (!fin) return; let w: any, vivo = true; const pide = async () => { try { w = await (navigator as any).wakeLock?.request('screen'); if (!vivo) w?.release(); } catch { /* no disponible */ } }; pide(); const vuelve = () => { if (document.visibilityState === 'visible') { tic(Date.now()); pide(); } }; document.addEventListener('visibilitychange', vuelve); return () => { vivo = false; w?.release?.(); document.removeEventListener('visibilitychange', vuelve); }; }, [fin]);

  if (!c || !s) return <main className="pila"><h1>No hay ninguna sesión en marcha</h1><div><a className="b si" href="#hoy">Ir a hoy</a></div></main>;
  const b = s.bloques[c.bloque], t = todas(e).find((x) => x.id === b.tareaId);
  const ses = (f: (x: Sesion) => Sesion) => cambiar((x) => ({ ...x, sesiones: x.sesiones.map((y) => y.id === s.id ? f(y) : y) }));
  const cam = (n: Partial<TCampo>) => cambiar((x) => ({ ...x, campo: x.campo && { ...x.campo, ...n } }));
  const irA = (i: number) => cam({ bloque: i, fin: null, resto: s.bloques[i].minutos * 60 });
  const marcha = () => { try { audio ??= new AudioContext(); audio.resume(); } catch { /* sin sonido */ } tic(Date.now()); if (c.fin) cam({ fin: null, resto }); else cam({ fin: Date.now() + (resto || b.minutos * 60) * 1000 }); };
  const pueden = e.jugadores.filter((j) => j.estado === 'disponible' || j.estado === 'tocado'), estan = pueden.filter((j) => !s.faltan.includes(j.id));
  if (cierre) return <Cierre s={s} ses={ses} vuelve={() => cerrar(false)} />;
  const ult = c.bloque === s.bloques.length - 1;
  return <div className="campo">
    <div className="arriba"><div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <div className="fila entre"><span>Bloque {c.bloque + 1} de {s.bloques.length}</span><a href="#hoy" style={{ color: '#fff', minHeight: 44, display: 'flex', alignItems: 'center' }}>Salir</a></div>
      <h1 style={{ fontSize: 'clamp(23px,4vw,34px)' }}>{b.titulo}</h1>
      <div className="fila entre" style={{ gap: '12px 40px', marginTop: 8 }}>
        <div role="timer" className={'reloj' + (resto === 0 ? ' fin' : '')}>{reloj(resto)}</div>
        <div className="pila" style={{ flex: '1 1 300px', gap: 10 }}>
          <div className="fila" style={{ flexWrap: 'nowrap' }}><button className="b si grande" onClick={marcha}>{c.fin && resto > 0 ? 'Pausa' : resto === 0 ? 'Repetir' : resto < b.minutos * 60 ? 'Seguir' : 'Empezar'}</button>
            <button className="b grande" onClick={() => ult ? (cam({ fin: null, resto }), cerrar(true)) : irA(c.bloque + 1)}>{ult ? 'Terminar' : 'Siguiente'}</button></div>
          <div className="fila" style={{ flexWrap: 'nowrap' }}><button className="b p" style={{ flex: 1 }} disabled={!c.bloque} onClick={() => irA(c.bloque - 1)}>Anterior</button><button className="b p" style={{ flex: 1 }} onClick={() => c.fin ? cam({ fin: Math.max(c.fin, Date.now()) + 60000 }) : cam({ resto: resto + 60 })}>Un minuto más</button></div>
        </div>
      </div>
    </div></div>
    <div className="cuerpo">
      <Pestanas xs={{ tarea: 'Tarea', gente: `Lista (${estan.length})`, frases: 'Qué decir', notas: 'Notas' }} v={v} pon={pon} />
      {v === 'tarea' && <div className="cols"><div className="pila">{t ? <><Pizarra t={t} mini /><p style={{ fontSize: 18 }}>{t.reglas}</p></> : <p style={{ fontSize: 18 }}>{b.detalle}</p>}</div>
        <aside className="pila">{t && <div className="caja pila" style={{ fontSize: 18 }}><p><strong>Con balón:</strong> {t.conBalon}</p><p><strong>Sin balón:</strong> {t.sinBalon}</p></div>}{t && <div><p><strong>Si les cuesta:</strong> {t.masFacil}</p><p style={{ marginTop: 8 }}><strong>Si les sobra:</strong> {t.masDificil}</p></div>}{!!estan.length && <p>{reparto(estan.filter((j) => j.puesto !== 'Portero').length)}</p>}</aside></div>}
      {v === 'gente' && <Gente s={s} ses={ses} />}
      {v === 'frases' && <Decir />}
      {v === 'notas' && <Notas s={s} ses={ses} bloque={b.titulo} />}
    </div>
  </div>;
}

function Gente({ s, ses }: { s: Sesion; ses: (f: (x: Sesion) => Sesion) => void }) {
  const js = useEstado((x) => x.jugadores), [n, cuantos] = useState(2), [g, haz] = useState<string[][]>([]);
  const pueden = js.filter((j) => j.estado === 'disponible' || j.estado === 'tocado'), no = js.filter((j) => j.estado === 'lesionado' || j.estado === 'ausente');
  const estan = pueden.filter((j) => !s.faltan.includes(j.id)), et = (id: string) => { const j = js.find((x) => x.id === id); return j ? `${j.dorsal} ${j.nombre}` : ''; };
  if (!js.length) return <p>Añade tu plantilla en Equipo para pasar lista.</p>;
  return <div className="pila g"><section className="pila"><p><strong>Han venido {estan.length} de {pueden.length}.</strong> Toca a quien falte.</p>
    <div className="asis">{pueden.map((j) => { const f = s.faltan.includes(j.id); return <button key={j.id} className={f ? 'no' : ''} aria-pressed={!f} onClick={() => ses((x) => ({ ...x, faltan: f ? x.faltan.filter((y) => y !== j.id) : [...x.faltan, j.id] }))}>{j.dorsal}<span>{j.nombre}{j.estado === 'tocado' ? ' *' : ''}</span></button>; })}</div>
    {pueden.some((j) => j.estado === 'tocado') && <p className="nota">* Con molestias.</p>}{!!no.length && <p className="nota">No cuentan hoy: {no.map((j) => j.nombre || j.dorsal).join(', ')}.</p>}</section>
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
    <section>{s.bloques.map((b) => <div key={b.id} className="lin fila entre"><strong style={{ flex: '1 1 220px' }}>{b.titulo}</strong><div className="fila" style={{ gap: 6 }}>{VAL.map(([k, n]) => <button key={k} className={'b p' + (s.valor[b.id] === k ? ' on' : '')} aria-pressed={s.valor[b.id] === k} onClick={() => ses((x) => ({ ...x, valor: { ...x.valor, [b.id]: k } }))}>{n}</button>)}</div></div>)}</section>
    {!!js.length && <section className="pila"><h2>Esfuerzo de cada jugador, de 1 a 10</h2><p className="suave">Pásales la tablet uno a uno. Respondidos: {r.length} de {js.length}{r.length ? `. Media ${media(r).toFixed(1).replace('.', ',')}` : ''}.</p>
      <div className="asis">{js.map((x) => <button key={x.id} className={x.id === q ? '' : 'no'} aria-pressed={x.id === q} onClick={() => quien(x.id)}>{x.dorsal} {s.rpe[x.id] ? `· ${s.rpe[x.id]}` : ''}<span>{x.nombre}</span></button>)}</div>
      {j && <div className="caja pila"><h3>{j.nombre || `Dorsal ${j.dorsal}`}: ¿cuánto te ha costado?</h3><div className="asis peq">{Array.from({ length: 10 }, (_, i) => i + 1).map((n) => <button key={n} className={s.rpe[q] === n ? '' : 'no'} onClick={() => { ses((x) => ({ ...x, rpe: { ...x.rpe, [q]: n } })); const i = js.findIndex((x) => x.id === q); if (js[i + 1]) quien(js[i + 1].id); }}>{n}</button>)}</div><p className="nota">1, muy fácil. 5, duro. 10, lo máximo que puedes dar.</p></div>}</section>}
    <section className="caja osc pila"><p className="frase">Una palabra cada uno: ¿qué os lleváis hoy?</p></section>
    <div className="fila"><button className="b si" onClick={() => { ses((x) => ({ ...x, hecha: true })); cambiar((x) => ({ ...x, campo: null })); location.hash = 'hoy'; dispatchEvent(new CustomEvent('aviso', { detail: `Sesión guardada: ${suma(s.bloques)} minutos` })); }}>Guardar y cerrar la sesión</button><button className="b" onClick={vuelve}>Volver al campo</button></div>
  </main>;
}
