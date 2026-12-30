import type { ReactNode } from 'react';
import { useEstado } from '../almacen';
import type { Lamina } from '../componentes/Presentar';
import { Imagen } from '../componentes/ui';
import { llama, MOMENTOS, type Estado, type Momento, type VideoP } from '../modelo';
import { marcador, temporada } from '../partidos';
import { enTexto } from '../reglas';
import { CAMPO, SISTEMAS, trazado } from '../tactica';
import { contar, porFase, type Recuento } from '../video';
import { Dibujo } from './Planes';

/** Punto de partida para entregar algo: a la familia, al vestuario o al club. */
export function Informes() {
  const e = useEstado((x) => x), t = temporada(e), ya = e.partidos.filter((p) => p.estado === 'acabado').sort((a, b) => b.fecha.localeCompare(a.fecha)), h = e.sesiones.filter((s) => s.hecha);
  const G = ({ t: r, d, v, children }: { t: string; d: string; v: string; children?: ReactNode }) => <section className="tarj"><h2>{r}</h2><p className="suave">{d}</p>{children ?? <p className="lin">{v}</p>}</section>, li = (n: number, x: ReactNode) => (n ? x : undefined);
  return <><header className="titulo"><div><h1>Informes</h1><p>Lo que has registrado, listo para enseñar, imprimir o enviar.</p></div></header>
    <div className="rej ancha"><G t="Del rival y de vídeo" d="Láminas para el vestuario con sus tres preguntas por fase." v="Analiza un vídeo y aparecerá aquí.">{li(e.videos.length, e.videos.map((v) => <a key={v.id} className="lin enlin" href={`#video-${v.id}/informe`}><strong>{v.rival || v.t}</strong><br /><span className="suave">{enTexto(v.fecha)}. {v.marcas.filter((m) => m.ok).length} jugadas</span></a>))}</G>
      <G t="Planes de partido" d="Objetivos, charla y presentación." v="Todavía ninguno. Empieza en Plan de partido.">{li(e.planes.length, e.planes.map((p) => <a key={p.id} className="lin enlin" href={'#plan-' + p.id}><strong>{p.titulo}</strong><br /><span className="suave">{enTexto(p.fecha)}</span></a>))}</G>
      <G t="Pospartido" d="Resultado, minutos, crónica y prioridades." v="Cierra un partido y tendrás su informe.">{li(ya.length, ya.map((p) => { const g = marcador(p); return <a key={p.id} className="lin enlin" href={'#partido-' + p.id}><strong>{p.rival || 'Rival'}, {g.gf} - {g.gc}</strong><br /><span className="suave">{enTexto(p.fecha)}</span></a>; }))}</G>
      <G t="Por persona" d="Uno para la familia y otro solo para ti." v="Añade tu plantilla.">{li(e.jugadores.length, <div className="fila" style={{ marginTop: 10 }}>{[...e.jugadores].sort((a, b) => a.dorsal - b.dorsal).map((j) => <a key={j.id} className="b p" href={'#informe-' + j.id}>{llama(j) || j.dorsal}</a>)}</div>)}</G>
      <G t="La temporada" d="Para el club o para tu cuaderno del curso." v=""><p className="lin">{h.length} {h.length === 1 ? 'entrenamiento' : 'entrenamientos'} y {t.n} {t.n === 1 ? 'partido' : 'partidos'}: {t.r.g} ganados, {t.r.e} empatados y {t.r.p} perdidos.</p><p className="lin"><a href="#partidos-minutos">Minutos de cada uno</a></p><p className="lin"><a href="#curso">Memoria del curso</a></p></G></div></>;
}

/** Barras de recuento: lo que se ha visto, con sus números. */
const Barras = ({ rs }: { rs: Recuento[] }) => { const mx = Math.max(1, ...rs.map((r) => r.n)); return <div className="barras">{rs.map((r) => <div key={r.e.id}><span>{r.e.t}</span><i><u className={r.e.signo} style={{ width: `${r.n / mx * 100}%` }} /></i><b>{r.n}</b></div>)}</div>; };
export function laminasVideo(e: Estado, v: VideoP): Lamina[] {
  const rs = contar(v, e.etiquetas).filter((r) => r.n), ok = v.marcas.filter((m) => m.ok), fs = porFase(rs), con = ok.filter((m) => m.zona), { L, W } = CAMPO[11], esR = v.de === 'rival', nombre = esR ? v.rival || v.t : e.equipo.nombre, sig = (id: string) => e.etiquetas.find((x) => x.id === id)?.signo, sis = e.planes.find((p) => p.rivalId === v.id)?.sistemaR ?? '', largo = ok.length ? Math.max(...ok.map((m) => m.fin)) / 60 : 0;
  const r: Lamina[] = [{ t: nombre, portada: true, c: <><p>{esR ? 'Análisis del rival' : v.de === 'entreno' ? 'Análisis de entrenamiento' : 'Nuestro análisis'}</p><h1>{nombre}</h1><p>{enTexto(v.fecha)}{v.competicion ? `, ${v.competicion}` : ''}</p></> }];
  r.push({ t: 'El partido y cómo lo he mirado', c: <div className="dos-l"><div><h3>Partido</h3><p>{v.t}{v.contrario ? `. Contra ${v.contrario}` : ''}.</p>{v.resultado && <p>Resultado: {v.resultado}.</p>}{(v.camiseta || v.camisetaR) && <p>{nombre} viste {v.camiseta || 'sin apuntar'}{v.camisetaR ? `; el contrario, ${v.camisetaR}` : ''}.</p>}{v.resumen?.[0]?.t === 'Resumen' && <p>{v.resumen[0].hace}</p>}</div><div><h3>Método</h3><p>{ok.length} jugadas confirmadas a mano{largo >= 1 ? ` hasta el minuto ${Math.round(largo)}` : ''}.</p><p>{ok.filter((m) => m.origen === 'ia').length} las propuso la IA y las revisé.</p>{v.metodo && <p>{v.metodo}</p>}<p>Con menos de cinco jugadas hablo de indicio.</p></div></div> });
  if (SISTEMAS[sis]) r.push({ t: `Cómo se colocan: ${sis}`, c: <div className="dos-l"><Dibujo s={sis} rival={esR} /><div>{v.hace && <><h3>Qué hacen</h3><p>{v.hace}</p></>}</div></div> });
  if (rs.length) r.push({ t: 'Lo que más se repite', c: <div className="dos-l"><Barras rs={[...rs].sort((a, b) => b.n - a.n).slice(0, 7)} /><div>{con.length >= 3 ? <><svg viewBox={`-1 -1 ${L + 2} ${W + 2}`} className="piz" role="img" aria-label="Zonas de las jugadas"><path d={trazado(11)} fill="none" stroke="#fff" strokeWidth=".4" />{con.map((m) => <circle key={m.id} cx={m.zona![0] / 100 * L} cy={m.zona![1] / 100 * W} r="2.2" fill={sig(m.tag) === 'mal' ? '#ff7a1a' : sig(m.tag) === 'bien' ? '#ffc800' : '#fff'} stroke="#12211b" strokeWidth=".5" />)}</svg><p className="leyenda"><span><i style={{ background: '#ffc800' }} />Bien</span><span><i style={{ background: '#ff7a1a' }} />Mal</span><span><i style={{ background: '#fff' }} />Neutro</span> Atacan hacia la derecha.</p></> : <p>Marca la zona en tres jugadas o más y verás aquí el mapa.</p>}</div></div> });
  const tres = (t: string, h: string, s: string, y: string, rr?: Recuento[]) => ({ t, c: <div className="tres-l"><div><h3>{esR ? 'Qué hacen' : 'Qué hacemos'}</h3><p>{h || 'Sin escribir.'}</p>{!!rr?.length && <Barras rs={rr.slice(0, 4)} />}</div><div><h3>{esR ? 'Dónde sufren' : 'Dónde sufrimos'}</h3><p>{s || 'Sin escribir.'}</p></div><div className="clave-l"><h3>Qué haremos</h3><p>{y || 'Sin escribir.'}</p></div></div> });
  const rf = (v.resumen ?? []).filter((x) => x.t !== 'Resumen'); if (rf.length) for (const x of rf) r.push(tres(x.t, x.hace, x.sufre, x.haria, fs.find(([m]) => MOMENTOS[m as Momento].toLowerCase() === x.t.toLowerCase())?.[1])); else { for (const [m, rr] of fs) r.push({ t: MOMENTOS[m], c: <Barras rs={rr} /> }); }
  if (v.imagenes.length) for (let i = 0; i < Math.min(8, v.imagenes.length); i += 2) r.push({ t: 'En imágenes', c: <div className="dos-l">{v.imagenes.slice(i, i + 2).map((k, z) => <Imagen key={k} id={k} alt={`Captura ${i + z + 1}`} />)}</div> });
  if (v.hace || v.sufre || v.haremos) r.push(tres('Las tres preguntas', v.hace, v.sufre, v.haremos)); return r;
}
