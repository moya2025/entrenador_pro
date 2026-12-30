import { useEffect, useMemo, useRef, useState } from 'react';
import type { Tarea } from '../modelo';
import { busca, enlace, esEstirar, ESTIRAR, guiaDe, TIPO_V, VIDEO_ESTIRAR, videosDe, type Video } from '../contenido/aprende';
import { escena, pelicula } from '../pelicula';
import { Pizarra } from './Pizarra';
import { enVista } from './ui';

const quieto = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

/** El ejercicio en movimiento, paso a paso. Solo gasta batería cuando se ve en pantalla. */
export function EnMovimiento({ t }: { t: Tarea }) {
  const p = useMemo(() => pelicula(t), [t]), [i, va] = useState(0), [q, mueve] = useState(0), [anda, pon] = useState(() => !quieto()), [seVe, ve] = useState(false), caja = useRef<HTMLDivElement>(null), n = p.pasos.length, k = Math.min(i, n - 1);
  useEffect(() => { va(0); mueve(0); }, [t.id]);
  useEffect(() => { const o = new IntersectionObserver(([x]) => ve(x.isIntersecting), { threshold: 0.35 }); if (caja.current) o.observe(caja.current); return () => o.disconnect(); }, []);
  useEffect(() => {
    if (!anda || !seVe || !n) return; let vivo = true, ant = 0, s = 0, pinta = 0; const total = p.pasos[k].s, m = Math.min(1.7, total * 0.6);
    const f = (a: number) => { if (!vivo) return; if (ant) s += Math.min(0.1, (a - ant) / 1000); ant = a; if (s >= total) { va((k + 1) % n); mueve(0); return; } if (a - pinta > 30 && s < m + 0.1) { pinta = a; mueve(s / m); } requestAnimationFrame(f); };
    requestAnimationFrame(f); return () => { vivo = false; };
  }, [anda, seVe, k, p, n]);
  const ir = (d: number) => { pon(false); va((k + d + n) % n); mueve(1); }, cuadro = n ? { ...t, fichas: escena(p, k, q) } : t;
  return <div className="peli" ref={caja}><div className="noimp"><Pizarra t={cuadro} mini sinFlechas />{!!p.leyenda && <p className="ley">{p.leyenda.map(([c, x]) => <span key={x}><i style={{ background: c }} />{x}</span>)}</p>}
    {n > 0 && <><p className="paso" aria-live="off"><b>{k + 1} de {n}</b>{p.pasos[k].t}</p><div className="mandos-p"><button className="b p" aria-label="Paso anterior" onClick={() => ir(-1)}>Anterior</button><button className="b p" onClick={() => { if (!anda) mueve(0); pon(!anda); }}>{anda ? 'Parar' : 'Reproducir'}</button><button className="b p" aria-label="Paso siguiente" onClick={() => ir(1)}>Siguiente</button></div></>}</div>
    <div className="solo-imp"><Pizarra t={t} mini /></div></div>;
}

function UnVideo({ v }: { v: Video }) {
  const [ab, abre] = useState(false), datos = <span className="v-t"><strong>{v.t}</strong><span className="nota">{TIPO_V[v.tipo]}. {v.canal}{v.ingles ? '. En inglés, se entiende mirando' : ''}{v.parecido ? '. Parecido, no idéntico' : ''}</span></span>, tri = <span className="v-p" aria-hidden="true"><svg viewBox="0 0 24 24" width="26"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor" /></svg></span>;
  return <div className="video-y">{enVista ? <a className="v-b" href={enlace(v.id)} target="_blank" rel="noreferrer">{tri}{datos}</a> : ab ? <><div className="v-m"><iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&playsinline=1`} title={v.t} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div><p className="fila entre"><strong>{v.t}</strong><a href={enlace(v.id)} target="_blank" rel="noopener">Abrir en YouTube</a></p></> : <button className="v-b" onClick={() => abre(true)}>{tri}{datos}</button>}
    <p className="v-mira"><strong>Fíjate:</strong> {v.mira}</p></div>;
}
export function Videos({ xs, tema }: { xs: Video[]; tema: string }) {
  const [mas, todo] = useState(false), ver = mas ? xs : xs.slice(0, 2);
  return <section className="pila videos noimp" style={{ gap: 10 }}><h3>Míralo hecho de verdad</h3>{xs.length ? <div className="v-l">{ver.map((v) => <UnVideo key={v.id} v={v} />)}</div> : <p>No he encontrado un vídeo que enseñe justo este. Guíate por el dibujo en movimiento.</p>}
    <div className="fila">{xs.length > ver.length && <button className="b p" onClick={() => todo(true)}>{xs.length - ver.length === 1 ? 'Ver otro vídeo' : `Ver los otros ${xs.length - ver.length}`}</button>}<a className="b p" href={busca(tema)} target="_blank" rel="noreferrer">Buscar más en YouTube</a></div></section>;
}
/** Lo primero que se ve: el ejercicio en movimiento y, al lado, hecho de verdad. */
export function VerTareaEnMarcha({ t }: { t: Tarea }) { return <div className="marcha"><EnMovimiento t={t} /><Videos xs={videosDe(t)} tema={t.titulo} /></div>; }
/** Cómo montarlo, dirigirlo y corregirlo. Solo en los ejercicios que la tienen. */
export function Guiada({ t }: { t: Tarea }) {
  const g = guiaDe(t); if (!g) return null;
  return <details className="g guia-p aprende"><summary><strong>Cómo montarlo y dirigirlo, paso a paso</strong></summary><div className="pila" style={{ paddingBottom: 16 }}>
    <div className="dos"><div><h4>Antes, lo montas</h4><ul>{g.monta.map((x) => <li key={x}>{x}</li>)}</ul></div><div><h4>Así se hace</h4><ol>{g.hazlo.map((x) => <li key={x}>{x}</li>)}</ol></div></div>
    <p className="organiza"><strong>Diles:</strong> «{g.di}»</p><div><h4>Si ves esto, haz esto</h4><ul>{g.mal.map(([a, b]) => <li key={a}><strong>{a}</strong> {b}</li>)}</ul></div></div></details>;
}
/** Bloques sin tarea: por ahora, los estiramientos. */
export function AprendeBloque({ titulo }: { titulo: string }) {
  if (!esEstirar(titulo)) return null;
  return <div className="aprende pila"><div><h4>Seis estiramientos, veinte o treinta segundos cada uno y con cada pierna</h4><ol>{ESTIRAR.map(([a, b]) => <li key={a}><strong>{a}.</strong> {b}</li>)}</ol><p className="suave">Tiene que tirar, no doler. Quien tenga una molestia, que no estire esa zona y te lo diga.</p></div><Videos xs={VIDEO_ESTIRAR} tema="estiramientos al acabar de entrenar" /></div>;
}
