import { useState } from 'react';
import { cambiar, useEstado } from '../almacen';
import { Marca, Pestanas, enVista } from '../componentes/ui';
import { Pizarra } from '../componentes/Pizarra';
import { todas, visibles } from '../evolucion';
import { edadDe, MOMENTOS, nuevoId, tareaNueva, type Momento, type Sesion, type Tarea } from '../modelo';
import { deIso, enTexto, iso, jugadoresDe, lunesDe, minutosDe, revisar, suma } from '../reglas';
import { semanaDe } from '../partidos';
import { crearSesion } from './Hoy';
import { PedirTarea } from './Motores';

const guardaSesion = (id: string, f: (s: Sesion) => Sesion, d = false) => cambiar((e) => ({ ...e, sesiones: e.sesiones.map((s) => s.id === id ? f(s) : s) }), d);

export function Entrenar({ fecha }: { fecha?: string }) {
  const [v, pon] = useState<'sesion' | 'tareas'>(fecha ? 'sesion' : 'tareas');
  return <><h1>{v === 'sesion' ? 'Prepara la sesión' : 'Tus tareas'}</h1><Pestanas xs={{ tareas: 'Tareas', sesion: 'Sesión' }} v={v} pon={pon} />{v === 'sesion' ? <VerSesion fecha={fecha} /> : <Banco />}</>;
}

function VerSesion({ fecha }: { fecha?: string }) {
  const e = useEstado((x) => x), hoy = iso(new Date());
  const l = lunesDe(new Date()), sig = new Date(l); sig.setDate(l.getDate() + 7);
  const dias = [...semanaDe(e, l), ...semanaDe(e, sig)].filter((d) => d.tipo === 'entreno' && d.fecha >= hoy).slice(0, 5);
  const [f, pon] = useState(fecha ?? dias[0]?.fecha ?? hoy);
  const s = e.sesiones.find((x) => x.fecha === f), ts = todas(e), edad = edadDe(e.equipo.categoria);
  const lista = dias.some((d) => d.fecha === f) ? dias : [{ fecha: f }, ...dias];
  const cambia = (g: (s: Sesion) => Sesion, d = false) => s && guardaSesion(s.id, g, d);
  const mueve = (i: number, n: number) => cambia((x) => { const b = [...x.bloques]; [b[i], b[i + n]] = [b[i + n], b[i]]; return { ...x, bloques: b }; });
  const tot = s ? suma(s.bloques) : 0, dif = tot - e.equipo.duracion;
  return <div className="pila g">
    <label className="c noimp" style={{ maxWidth: 360 }}>Día<select value={f} onChange={(x) => pon(x.target.value)}>{lista.map((d) => <option key={d.fecha} value={d.fecha}>{enTexto(d.fecha)}</option>)}</select></label>
    {!s ? <div className="caja pila"><h2>Aún no hay sesión para el {enTexto(f)}</h2><p>La monto con tus tareas según el día de la semana. Después cambias lo que quieras.</p><div><button className="b si" onClick={() => crearSesion(f)}>Montar la sesión</button></div></div> : <>
      <div className="dos"><label className="c">Objetivo<input value={s.objetivo} onChange={(x) => cambia((y) => ({ ...y, objetivo: x.target.value }))} /></label><label className="c">Hora<input type="time" value={s.hora} onChange={(x) => cambia((y) => ({ ...y, hora: x.target.value }))} /></label></div>
      <div className="fila entre"><p><strong>{tot} minutos.</strong> {dif === 0 ? 'Justo lo que dura tu sesión.' : dif > 0 ? `Te pasas ${dif}.` : `Te sobran ${-dif}.`}</p>
        <div className="fila noimp"><button className="b p" onClick={() => crearSesion(f)}>Montar otra</button>{!enVista && <button className="b p" onClick={() => print()}>Imprimir</button>}</div></div>
      <div>{s.bloques.map((b, i) => { const t = ts.find((x) => x.id === b.tareaId); return <article key={b.id} className="lin hoja cols" style={{ gridTemplateColumns: undefined, gap: 20 }}>
        <div className="pila" style={{ gap: 10 }}>
          <div className="fila"><h3 style={{ flex: 1 }}>{b.titulo}</h3><strong>{b.minutos} min</strong></div>
          <p>{t ? t.reglas : b.detalle}</p>{t && <p className="suave">{t.conBalon} {t.sinBalon}</p>}
          <div className="fila noimp" style={{ gap: 6 }}>
            <button className="b p" aria-label="Un minuto menos" onClick={() => cambia((x) => ({ ...x, bloques: x.bloques.map((y) => y.id === b.id ? { ...y, minutos: Math.max(1, y.minutos - 1) } : y) }))}>−1</button>
            <button className="b p" aria-label="Un minuto más" onClick={() => cambia((x) => ({ ...x, bloques: x.bloques.map((y) => y.id === b.id ? { ...y, minutos: y.minutos + 1 } : y) }))}>+1</button>
            <button className="b p" disabled={!i} onClick={() => mueve(i, -1)}>Subir</button><button className="b p" disabled={i === s.bloques.length - 1} onClick={() => mueve(i, 1)}>Bajar</button>
            <button className="b p peligro" onClick={() => cambia((x) => ({ ...x, bloques: x.bloques.filter((y) => y.id !== b.id) }), true)}>Quitar</button>
          </div>
          <label className="c noimp">Cambiar por<select value={b.tareaId ?? ''} onChange={(x) => { const n = ts.find((y) => y.id === x.target.value); cambia((y) => ({ ...y, bloques: y.bloques.map((z) => z.id === b.id ? { ...z, tareaId: n?.id, titulo: n?.titulo ?? 'Bloque libre', detalle: n ? undefined : 'Escribe en las notas qué harás.' } : z) }), true); }}><option value="">Bloque libre</option>{ts.map((x) => <option key={x.id} value={x.id}>{x.titulo}{x.edadMin > edad ? ` (desde ${x.edadMin} años)` : ''}</option>)}</select></label>
        </div>{t ? <Pizarra t={t} mini /> : <span />}
      </article>; })}</div>
      <div className="noimp"><button className="b" onClick={() => cambia((x) => ({ ...x, bloques: [...x.bloques, { id: nuevoId(), titulo: 'Bloque libre', minutos: 10, detalle: 'Elige una tarea.' }] }))}>Añadir un bloque</button></div>
      {s.hecha && <div className="caja"><h3>Cómo fue</h3>{s.bloques.map((b) => <p key={b.id}>{b.titulo}: {({ bien: 'funcionó', medias: 'a medias', mal: 'no funcionó' } as Record<string, string>)[s.valor[b.id]] ?? 'sin valorar'}</p>)}{s.notas.map((n) => <p key={n.id}>«{n.texto}»</p>)}</div>}
    </>}
  </div>;
}

function Banco() {
  const e = useEstado((x) => x), [m, pon] = useState<Momento | ''>(''), [q, busca] = useState('');
  const edad = edadDe(e.equipo.categoria);
  const veces = (id: string) => e.sesiones.filter((s) => s.hecha).flatMap((s) => s.bloques.filter((b) => b.tareaId === id).map((b) => s.valor[b.id])).filter(Boolean);
  const [ocultas, verOcultas] = useState(false), xs = (ocultas ? todas(e).filter((t) => e.ocultas.includes(t.id)) : visibles(e)).filter((t) => (!m || t.momento === m) && (t.titulo + t.objetivo).toLowerCase().includes(q.toLowerCase()));
  return <div className="pila g">
    <div className="fila"><button className="b si" onClick={() => { const t = tareaNueva(); cambiar((x) => ({ ...x, tareas: [t, ...x.tareas] })); location.hash = 'tarea-' + t.id; }}>Dibujar una tarea</button><PedirTarea /></div>
    <div className="dos"><label className="c">Momento del juego<select value={m} onChange={(x) => pon(x.target.value as Momento)}><option value="">Todos</option>{(Object.keys(MOMENTOS) as Momento[]).filter((k) => todas(e).some((t) => t.momento === k)).map((k) => <option key={k} value={k}>{MOMENTOS[k]}</option>)}</select></label><label className="c">Buscar<input type="search" value={q} onChange={(x) => busca(x.target.value)} /></label></div>
    {!!e.ocultas.length && <label className="fila"><input type="checkbox" checked={ocultas} onChange={(x) => verOcultas(x.target.checked)} />Ver las {e.ocultas.length} que ya no se proponen</label>}
    {xs.length ? <div className="rej">{xs.map((t) => { const v = veces(t.id), b = v.filter((x) => x === 'bien').length; return <button key={t.id} className="tar" onClick={() => { location.hash = 'tarea-' + t.id; }}><Pizarra t={t} mini /><h3>{t.titulo}</h3><span className="nota">{MOMENTOS[t.momento]}, {jugadoresDe(t)} jugadores, {minutosDe(t)} minutos{t.edadMin > edad ? `, desde ${t.edadMin} años` : ''}{t.origen === 'propia' ? '. Tuya' : t.origen === 'ia' ? '. Creada con IA' : ''}{v.length ? `. Funcionó ${b} de ${v.length}` : ''}</span></button>; })}</div> : <p>No hay tareas con ese filtro. Quita el filtro o dibuja una nueva.</p>}
  </div>;
}

export function EditarTarea({ id }: { id: string }) {
  const e = useEstado((x) => x), t = todas(e).find((x) => x.id === id);
  if (!t) return <div className="pila"><h1>Esta tarea ya no existe</h1><div><a className="b" href="#entrenar">Volver a tus tareas</a></div></div>;
  const base = t.origen === 'base' && !e.tareas.some((x) => x.id === id);
  const pon = (n: Tarea) => cambiar((x) => ({ ...x, tareas: x.tareas.map((y) => y.id === id ? n : y) }));
  const copia = () => { const n: Tarea = { ...structuredClone(t), id: nuevoId(), titulo: t.titulo + ' (mi versión)', origen: 'propia' }; cambiar((x) => ({ ...x, tareas: [n, ...x.tareas] })); location.hash = 'tarea-' + n.id; };
  const disp = e.jugadores.filter((j) => j.estado === 'disponible' || j.estado === 'tocado').length;
  const T = (k: 'objetivo' | 'reglas' | 'conBalon' | 'sinBalon' | 'masFacil' | 'masDificil' | 'material', r: string) => base ? (t[k] ? <p><strong>{r}:</strong> {t[k]}</p> : null) : <label className="c">{r}<textarea value={t[k]} style={k === 'reglas' ? undefined : { minHeight: 60 }} onChange={(x) => pon({ ...t, [k]: x.target.value })} /></label>;
  const R = (k: 'largo' | 'ancho' | 'series' | 'minutos' | 'pausa' | 'rpe', r: string, a: number, b: number, u: string) => <label key={k} style={{ display: 'grid', gridTemplateColumns: '92px minmax(0,1fr) 62px', gap: 10, alignItems: 'center' }}><span>{r}</span><input type="range" min={a} max={b} value={t[k]} disabled={base} onChange={(x) => pon({ ...t, [k]: +x.target.value })} /><strong style={{ textAlign: 'right' }}>{t[k]}{u}</strong></label>;
  return <div className="pila g">
    <div className="fila entre"><a className="b p noimp" href="#entrenar">Volver</a>{!base && <input aria-label="Nombre" value={t.titulo} style={{ flex: '1 1 260px', width: 'auto', fontSize: 20, fontWeight: 800 }} onChange={(x) => pon({ ...t, titulo: x.target.value })} />}<div className="fila noimp">{e.ocultas.includes(id) && <button className="b p si" onClick={() => cambiar((x) => ({ ...x, ocultas: x.ocultas.filter((y) => y !== id) }))}>Volver a proponer</button>}{!enVista && <button className="b p" onClick={() => print()}>Imprimir ficha</button>}<button className={'b p' + (base ? ' si' : '')} onClick={copia}>{base ? 'Hacer mi versión' : 'Duplicar'}</button>{!base && <button className="b p peligro" onClick={() => { cambiar((x) => ({ ...x, tareas: x.tareas.filter((y) => y.id !== id) }), true); location.hash = 'entrenar'; dispatchEvent(new CustomEvent('aviso', { detail: 'Tarea borrada' })); }}>Borrar</button>}</div></div>
    {base && <h1>{t.titulo}</h1>}
    <div className="cols">
      <div className="pila"><Pizarra key={id} t={t} pon={base ? undefined : pon} />{base && <p className="nota noimp">Es una tarea del banco. Haz tu versión para mover fichas y cambiar textos.</p>}{T('objetivo', 'Objetivo')}{T('reglas', 'Cómo se juega')}{T('conBalon', 'Con balón')}{T('sinBalon', 'Sin balón')}</div>
      <aside className="pila g">
        <section className="pila" style={{ gap: 6 }}><h2>Medidas y tiempos</h2>{R('largo', 'Largo', 5, 110, ' m')}{R('ancho', 'Ancho', 5, 75, ' m')}{R('series', 'Series', 1, 10, '')}{R('minutos', 'Minutos', 1, 20, "'")}{R('pausa', 'Pausa', 0, 5, "'")}{R('rpe', 'Esfuerzo', 1, 10, '')}</section>
        <section className="caja"><h2>Comprobado sin IA</h2>{revisar(t, edadDe(e.equipo.categoria), disp).map((a) => <div className="aviso" key={a.t}><Marca ok={a.ok} /><span><strong>{a.t}</strong> {a.d}</span></div>)}</section>
        <section className="pila">{!base && <div className="dos"><label className="c">Momento<select value={t.momento} onChange={(x) => pon({ ...t, momento: x.target.value as Momento })}>{(Object.keys(MOMENTOS) as Momento[]).map((k) => <option key={k} value={k}>{MOMENTOS[k]}</option>)}</select></label><label className="c">Edad mínima<input type="number" min={5} max={18} value={t.edadMin} onChange={(x) => pon({ ...t, edadMin: +x.target.value })} /></label></div>}{T('masFacil', 'Más fácil')}{T('masDificil', 'Más difícil')}{T('material', 'Material')}</section>
      </aside>
    </div>
  </div>;
}
export const fechaValida = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(+deIso(s));
