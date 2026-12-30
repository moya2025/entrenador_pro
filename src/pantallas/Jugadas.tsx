import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { cambiar, useEstado, ver as estado } from '../almacen';
import { CampoTactico, mover, type Ver } from '../componentes/CampoTactico';
import type { Camara, Mando } from '../componentes/Campo3D';
import { Hoja, Marca, Pestanas, enVista } from '../componentes/ui';
import { ESCENARIOS } from '../contenido/escenarios';
import { JUGADAS_BASE } from '../contenido/jugadasBase';
import { MOMENTOS, nuevoId, type Estado, type Jugada, type Momento, type Punto } from '../modelo';
import { espacios, jugadaDe, lectura, SISTEMAS } from '../tactica';

const Campo3D = lazy(() => import('../componentes/Campo3D'));
export const jugadas = (e: Estado) => [...e.jugadas, ...JUGADAS_BASE];
const avisa = (t: string, d = false) => dispatchEvent(new CustomEvent('aviso', { detail: d ? { t, deshacer: true } : t }));

export function Jugadas() {
  const [v, pon] = useState<'pizarra' | 'ysi'>('pizarra'), e = useEstado((x) => x), [nueva, abre] = useState(false), [m, filtra] = useState('');
  const xs = jugadas(e).filter((j) => !m || j.momento === m), ms = [...new Set(jugadas(e).map((j) => j.momento))];
  return <><h1>{v === 'pizarra' ? 'Jugadas' : 'Y si pasa esto…'}</h1><Pestanas xs={{ pizarra: 'Campo táctico', ysi: 'Y si…' }} v={v} pon={pon} />
    {v === 'pizarra' ? <div className="pila g"><div className="fila"><button className="b si" onClick={() => abre(true)}>Armar una jugada</button><label className="fila" style={{ gap: 8 }}>Ver<select value={m} style={{ width: 'auto' }} onChange={(x) => filtra(x.target.value)}><option value="">Todas</option>{ms.map((k) => <option key={k} value={k}>{MOMENTOS[k]}</option>)}</select></label></div>
      <div className="rej" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,330px),1fr))' }}>{xs.map((j) => <button key={j.id} className="tar" onClick={() => { location.hash = 'jugada-' + j.id; }}><CampoTactico j={j} t={Math.min(1, j.pasos.length - 1)} mini /><h3>{j.titulo}</h3><span className="nota">{MOMENTOS[j.momento]}, {j.pasos.length} {j.pasos.length === 1 ? 'paso' : 'pasos'}{j.origen === 'propia' ? '. Tuya' : j.origen === 'ia' ? '. Propuesta por la IA' : ''}</span></button>)}</div></div> : <YSi />}
    {nueva && <Nueva cierra={() => abre(false)} />}</>;
}

function Nueva({ cierra }: { cierra: () => void }) {
  const cat = estado().equipo.categoria, [s, sis] = useState(['prebenjamin', 'benjamin', 'alevin'].includes(cat) ? 'F8 1-3-3-1' : '1-4-3-3'), [r, riv] = useState(['prebenjamin', 'benjamin', 'alevin'].includes(cat) ? 'F8 1-3-3-1' : '1-4-4-2'), [m, mom] = useState<Momento>('org_of'), [t, tit] = useState('');
  const tam = SISTEMAS[s].tam, op = Object.keys(SISTEMAS).filter((k) => SISTEMAS[k].tam === tam);
  return <Hoja titulo="Armar una jugada" cierra={cierra}><label className="c">Nombre<input value={t} onChange={(x) => tit(x.target.value)} placeholder="Salida por la derecha" /></label>
    <div className="dos"><label className="c">Tu sistema<select value={s} onChange={(x) => { sis(x.target.value); const n = SISTEMAS[x.target.value].tam; if (r !== 'sin' && SISTEMAS[r].tam !== n) riv(Object.keys(SISTEMAS).find((k) => SISTEMAS[k].tam === n)!); }}>{Object.keys(SISTEMAS).map((k) => <option key={k}>{k}</option>)}</select></label>
      <label className="c">Rival<select value={r} onChange={(x) => riv(x.target.value)}>{op.map((k) => <option key={k}>{k}</option>)}<option value="sin">Sin rival</option></select></label>
      <label className="c">Momento<select value={m} onChange={(x) => mom(x.target.value as Momento)}>{(['org_of', 'org_def', 'tr_of', 'tr_def', 'finalizacion', 'abp'] as Momento[]).map((k) => <option key={k} value={k}>{MOMENTOS[k]}</option>)}</select></label></div>
    <div><button className="b si" onClick={() => { const j = jugadaDe({ titulo: t.trim() || 'Jugada sin nombre', momento: m, sistema: s, rival: r, pasos: [] }, 'propia'); cambiar((e) => ({ ...e, jugadas: [j, ...e.jugadas] })); location.hash = 'jugada-' + j.id; }}>Ir al campo</button></div></Hoja>;
}

export function EditarJugada({ id: ini }: { id: string }) {
  const [id, cambiaId] = useState(ini), e = useEstado((x) => x), j = jugadas(e).find((x) => x.id === id);
  const [t, ponT] = useState(0), [anda, corre] = useState(false), [vista, mira] = useState<'plana' | '3d'>('plana'), [cam, camara] = useState<Camara>('grada'), [ojos, ponOjos] = useState('P6'), [sel, elige] = useState<string>(), [zona, ponZona] = useState<'todo' | 'ataque' | 'defensa'>('todo');
  const [ver, ponVer] = useState<Ver>({ pases: false, espacios: false, nombres: false }), [sin3d, no3d] = useState(false), [graba, grabando] = useState(false), mando = useRef<Mando | null>(null), [hayMando, sabe] = useState(false), tr = useRef(0); tr.current = t;
  // Deshacer propio de esta jugada, para no tocar nada de otras pantallas.
  const atras = useRef<Jugada[]>([]), [cuantos, hayAtras] = useState(0);
  const n = j?.pasos.length ?? 1;
  useEffect(() => {
    if (!anda || !j) return; let vivo = true, ant = performance.now(), espera = 0, q = tr.current >= n - 1 ? 0 : tr.current;
    const f = (a: number) => { if (!vivo) return; const d = Math.min(0.1, (a - ant) / 1000); ant = a; if (espera > 0) espera -= d; else { const i = Math.floor(q), nx = Math.min(n - 1, q + d / (j.pasos[i + 1]?.seg ?? 2)); if (Math.floor(nx) > i) { q = i + 1; espera = 0.55; } else q = nx; ponT(q); if (q >= n - 1) { setTimeout(() => vivo && corre(false), 500); return; } } requestAnimationFrame(f); };
    requestAnimationFrame(f); return () => { vivo = false; };
  }, [anda, j?.pasos, n]);
  const listo = useCallback((m: Mando | null) => { mando.current = m; sabe(!!m); }, []), falla = useCallback(() => { no3d(true); mira('plana'); }, []);
  if (!j) return <div className="pila"><h1>Esta jugada ya no existe</h1><div><a className="b" href="#jugadas">Volver a las jugadas</a></div></div>;
  const paso = Math.min(n - 1, Math.floor(t)), quieto = t === paso && !anda;
  /** Al tocar una jugada de la biblioteca se crea tu versión, sin preguntar y sin perder el original. */
  const pon = (f: (x: Jugada) => Jugada, deshacer = true) => {
    if (j.origen === 'base') { const copia: Jugada = { ...structuredClone(j), id: nuevoId(), titulo: `${j.titulo} (mi versión)`, origen: 'propia' }; atras.current = [copia]; hayAtras(1); cambiar((x) => ({ ...x, jugadas: [f(copia), ...x.jugadas] })); cambiaId(copia.id); history.replaceState(null, '', '#jugada-' + copia.id); avisa('He creado tu versión. La original sigue en la lista'); return; }
    if (deshacer) { atras.current = [...atras.current.slice(-39), estado().jugadas.find((x) => x.id === id)!]; hayAtras(atras.current.length); }
    cambiar((x) => ({ ...x, jugadas: x.jugadas.map((y) => (y.id === id ? f(y) : y)) }));
  };
  const vuelve = () => { const v = atras.current.pop(); hayAtras(atras.current.length); if (v) { corre(false); ponT(Math.min(paso, v.pasos.length - 1)); cambiar((x) => ({ ...x, jugadas: x.jugadas.map((y) => (y.id === id ? v : y)) })); } };
  const lleva = (f: string, p: Punto, primero: boolean) => pon((x) => mover(x, paso, f, p), primero);
  const ir = (i: number) => { corre(false); ponT(i); };
  const nuevoPaso = () => { pon((x) => ({ ...x, pasos: [...x.pasos.slice(0, paso + 1), { id: nuevoId(), pos: { ...x.pasos[paso].pos }, texto: '', seg: 2 }, ...x.pasos.slice(paso + 1)] })); ponT(paso + 1); };
  const quita = () => { pon((x) => ({ ...x, pasos: x.pasos.filter((_, i) => i !== paso) })); ponT(Math.max(0, paso - 1)); };
  const nombre = (d: string) => e.jugadores.find((x) => String(x.dorsal) === d)?.nombre;
  const s = j.fichas.find((f) => f.id === sel), lee = quieto ? lectura(j, paso) : null;
  const anade = (eq: 'propio' | 'rival') => pon((x) => { let k = 1; const u = x.fichas.filter((f) => f.e === eq).map((f) => +f.n); while (u.includes(k)) k++; const f = { id: (eq === 'propio' ? 'P' : 'R') + nuevoId(), e: eq, n: String(k) }; return { ...x, fichas: [...x.fichas, f], pasos: x.pasos.map((p) => ({ ...p, pos: { ...p.pos, [f.id]: [50, eq === 'propio' ? 96 : 4] as Punto } })) }; });
  const guarda = async (b: Blob, ext: string) => { const f = new File([b], `${j.titulo.replace(/[^\p{L}\d _-]/gu, '').trim() || 'jugada'}.${ext}`, { type: b.type }); if (navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f] }); return; } catch (x) { if ((x as Error).name === 'AbortError') return; } const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
  const video = async () => { const l = mando.current?.lienzo as any; if (!l?.captureStream || typeof MediaRecorder === 'undefined') { avisa('Este navegador no permite grabar vídeo. Guarda una foto de cada paso'); return; } const tipo = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((x) => MediaRecorder.isTypeSupported(x))!; const g = new MediaRecorder(l.captureStream(30), { mimeType: tipo, videoBitsPerSecond: 6e6 }), xs: Blob[] = []; g.ondataavailable = (x) => { if (x.data.size) xs.push(x.data); }; g.onstop = () => { grabando(false); guarda(new Blob(xs, { type: tipo.split(';')[0] }), tipo.includes('mp4') ? 'mp4' : 'webm'); }; grabando(true); ponT(0); g.start(); await new Promise((k) => setTimeout(k, 500)); corre(true); const dur = j.pasos.slice(1).reduce((a, p) => a + p.seg + 0.55, 0) * 1000 + 900; setTimeout(() => g.stop(), dur); };
  const T = (k: keyof Ver, r: string) => <button className={'b p' + (ver[k] ? ' on' : '')} aria-pressed={ver[k]} onClick={() => ponVer({ ...ver, [k]: !ver[k] })}>{r}</button>;
  return <div className="pila">
    <div className="fila entre noimp"><a className="b p" href="#jugadas">Volver</a><input aria-label="Nombre de la jugada" value={j.titulo} style={{ flex: '1 1 240px', width: 'auto', fontSize: 20, fontWeight: 800 }} onChange={(x) => pon((y) => ({ ...y, titulo: x.target.value }), false)} />
      <div className="fila"><button className="b p" disabled={!cuantos} onClick={vuelve}>Deshacer</button>{j.origen !== 'base' && <button className="b p peligro" onClick={() => { cambiar((x) => ({ ...x, jugadas: x.jugadas.filter((y) => y.id !== id) }), true); location.hash = 'jugadas'; avisa('Jugada borrada', true); }}>Borrar</button>}</div></div>
    <div className="cols jugada"><section className="pila" style={{ gap: 10 }}>
      <div className="fila entre" style={{ gap: 6 }}><div className="fila" style={{ gap: 6 }} role="group" aria-label="Vista"><button className={'b p' + (vista === 'plana' ? ' on' : '')} aria-pressed={vista === 'plana'} onClick={() => mira('plana')}>Pizarra</button><button className={'b p' + (vista === '3d' ? ' on' : '')} aria-pressed={vista === '3d'} disabled={sin3d} onClick={() => { if (innerWidth < 700 && cam === 'grada') camara('fondo'); mira('3d'); }}>3D</button></div>
        {vista === '3d' ? <div className="fila" style={{ gap: 6 }}>{([['grada', 'Grada'], ['fondo', 'Detrás'], ['arriba', 'Desde arriba'], ['ojos', 'Ojos del jugador']] as [Camara, string][]).map(([k, r]) => <button key={k} className={'b p' + (cam === k ? ' on' : '')} aria-pressed={cam === k} onClick={() => { if (k === 'ojos' && s && s.e !== 'balon') ponOjos(s.id); camara(k); }}>{r}</button>)}{cam === 'ojos' && <select aria-label="Jugador" value={ojos} style={{ width: 'auto' }} onChange={(x) => ponOjos(x.target.value)}>{j.fichas.filter((f) => f.e !== 'balon').map((f) => <option key={f.id} value={f.id}>{f.e === 'propio' ? 'Tu' : 'Su'} {f.n}{f.e === 'propio' && nombre(f.n) ? `, ${nombre(f.n)}` : ''}</option>)}</select>}</div>
          : <select aria-label="Zona del campo" value={zona} style={{ width: 'auto' }} onChange={(x) => ponZona(x.target.value as typeof zona)}><option value="todo">Todo el campo</option><option value="ataque">Mitad de ataque</option><option value="defensa">Mitad de defensa</option></select>}</div>
      {vista === '3d' ? <Suspense fallback={<div className="tres espera">Preparando el campo…</div>}><Campo3D j={j} t={t} ver={ver} camara={cam} ojos={ojos} sel={sel} elige={elige} pon={quieto ? lleva : undefined} listo={listo} falla={falla} /></Suspense> : <CampoTactico j={j} t={t} ver={ver} nombre={nombre} sel={sel} elige={elige} pon={quieto ? lleva : undefined} zona={zona} />}
      {sin3d && <p className="nota">Este dispositivo no puede dibujar en 3D. La pizarra funciona igual.</p>}
      <div className="pasos noimp"><button className="b si" disabled={n < 2} onClick={() => corre(!anda)}>{anda ? 'Parar' : 'Ver la jugada'}</button>{j.pasos.map((p, i) => <button key={p.id} className={'b p' + (paso === i ? ' on' : '')} aria-pressed={paso === i} aria-label={`Paso ${i + 1}`} onClick={() => ir(i)}>{i + 1}</button>)}<button className="b p" disabled={anda} onClick={nuevoPaso}>Añadir paso</button>{n > 1 && <button className="b p peligro" disabled={anda} onClick={quita}>Quitar paso</button>}</div>
      <label className="c">Qué pasa en el paso {paso + 1}<textarea value={j.pasos[paso].texto} style={{ minHeight: 60 }} onChange={(x) => pon((y) => ({ ...y, pasos: y.pasos.map((p, i) => (i === paso ? { ...p, texto: x.target.value } : p)) }), false)} placeholder="Mueve las fichas y escribe aquí la idea" /></label>
    </section>
    <aside className="pila g">
      <section className="caja"><h2>Lo que dice el campo</h2>{lee ? lee.map((x) => <div className="aviso" key={x.t}><Marca ok={x.ok} /><span>{x.t}</span></div>) : <p className="suave" style={{ marginTop: 8 }}>Para la jugada para leer el paso.</p>}{ver.espacios && quieto && <p style={{ marginTop: 10 }}><strong>Llegas antes al {espacios(j, j.pasos[paso].pos).propio} % del campo.</strong> Azul, tú. Amarillo, ellos.</p>}<p className="nota" style={{ marginTop: 10 }}>Calculado por distancias. No tiene en cuenta velocidad ni calidad.</p></section>
      <section className="pila" style={{ gap: 10 }}><h2>Mostrar</h2><div className="fila" style={{ gap: 6 }}>{T('pases', 'Líneas de pase')}{T('espacios', 'Quién llega antes')}{vista === 'plana' && T('nombres', 'Nombres')}</div>{ver.pases && <p className="nota">Línea continua: pase libre. Discontinua: justo. Punteada: cortado.</p>}</section>
      <section className="pila" style={{ gap: 10 }}><h2>Fichas</h2><p className="suave">{s ? (s.e === 'balon' ? 'Balón elegido.' : `${s.e === 'propio' ? 'Tu' : 'Su'} ${s.n} elegido${s.e === 'propio' && nombre(s.n) ? `: ${nombre(s.n)}` : ''}.`) : 'Arrastra una ficha para moverla. Quien lleva el balón lo arrastra consigo.'}</p><div className="fila" style={{ gap: 6 }}><button className="b p" onClick={() => anade('propio')}>Añadir jugador</button><button className="b p" onClick={() => anade('rival')}>Añadir rival</button>{s && s.e !== 'balon' && <button className="b p peligro" onClick={() => { pon((x) => ({ ...x, fichas: x.fichas.filter((f) => f.id !== s.id), pasos: x.pasos.map((p) => { const { [s.id]: _q, ...pos } = p.pos; return { ...p, pos }; }) })); elige(undefined); }}>Quitar</button>}</div></section>
      <label className="c">Cuándo usarla<textarea value={j.nota} style={{ minHeight: 60 }} onChange={(x) => pon((y) => ({ ...y, nota: x.target.value }), false)} /></label>
      {!enVista && vista === '3d' && hayMando && <section className="pila" style={{ gap: 10 }}><h2>Enseñarla al equipo</h2><div className="fila" style={{ gap: 6 }}><button className="b p" disabled={graba || n < 2} onClick={video}>{graba ? 'Grabando…' : 'Guardar vídeo'}</button><button className="b p" disabled={graba} onClick={async () => { const b = await mando.current?.foto(); if (b) guarda(b, 'png'); }}>Guardar foto</button></div></section>}
    </aside></div></div>;
}

function YSi() {
  const e = useEstado((x) => x), q = e.escenarios, listos = ESCENARIOS.filter((s) => q[s.id]?.plan.trim()).length;
  const pon = (id: string, n: Partial<{ plan: string; jugada: string }>) => cambiar((x) => ({ ...x, escenarios: { ...x.escenarios, [id]: { ...(x.escenarios[id] ?? { plan: '', jugada: '' }), ...n } } }));
  return <div className="pila"><p className="suave" style={{ maxWidth: '68ch' }}>Decide ahora, en casa y tranquilo, lo que en el partido tendrás que decidir en diez segundos. Llevas {listos} de {ESCENARIOS.length}.</p>
    <div className="rej" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,330px),1fr))', gap: 28 }}>{ESCENARIOS.map((s) => <section key={s.id} className="pila" style={{ gap: 8 }}><h3>{s.t}</h3><label className="c" style={{ fontWeight: 400 }}><span className="suave">{s.p}</span><textarea value={q[s.id]?.plan ?? ''} onChange={(x) => pon(s.id, { plan: x.target.value })} /></label><label className="c">Jugada<select value={q[s.id]?.jugada ?? ''} onChange={(x) => pon(s.id, { jugada: x.target.value })}><option value="">Ninguna</option>{jugadas(e).map((j) => <option key={j.id} value={j.id}>{j.titulo}</option>)}</select></label>{q[s.id]?.jugada && <a className="b p" style={{ alignSelf: 'flex-start' }} href={'#jugada-' + q[s.id].jugada}>Verla en el campo</a>}</section>)}</div></div>;
}
