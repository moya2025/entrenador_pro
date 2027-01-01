import { llama } from '../modelo';
import { useState } from 'react';
import { cambiar, useEstado } from '../almacen';
import { conAuto, proximaLectura } from '../auto';
import { Camiseta } from '../componentes/Camiseta';
import { GolesPorPartido } from '../componentes/Graficos';
import { Banda, Partidazo } from '../componentes/Partidazo';
import { Hoja, Pestanas } from '../componentes/ui';
import { comoVamos, equipoL, jugadoL, leerPegado, ligaDeArchivo, ligaDesdeTabla, nombreL, rivalDe, sancionados, sincroniza, type Leido, motivoL } from '../liga';
import type { Liga, PartidoL } from '../modelo';
import { hoyIso, proximo } from '../partidos';
import { enTexto } from '../reglas';

const avisa = (t: string, d = false) => dispatchEvent(new CustomEvent('aviso', { detail: d ? { t, deshacer: true } : t }));
const sinDia = (f: string) => enTexto(f).replace(/^\S+ /, '');
const TIT = { tabla: 'Clasificación', calendario: 'Calendario', rival: 'Próximo rival', goleadores: 'Goleadores', sanciones: 'Sanciones', poner: 'Actualizar' };
type V = keyof typeof TIT;
const Racha = ({ r }: { r: string }) => <span className="racha" role="img" aria-label={`Últimos: ${[...r].map((x) => ({ G: 'ganado', E: 'empatado', P: 'perdido' }[x])).join(', ')}`}>{[...r].map((x, i) => <i key={i} className={x}>{x}</i>)}</span>;

export function PantallaLiga({ v: ini }: { v?: V }) {
  const e = useEstado((x) => x), L = e.liga, [v, pon] = useState<V>(L ? ini ?? 'tabla' : 'poner');
  if (!L) return <><h1>Liga</h1><p style={{ maxWidth: '68ch' }}>Trae la clasificación de tu grupo y tendrás delante cómo vais, al próximo rival y las sanciones.</p><Poner /></>;
  if (!L.propio || !equipoL(L, L.propio)) return <div className="pila"><h1>¿Cuál es tu equipo?</h1><div className="fila">{L.equipos.map((x) => <button key={x.id} className="b" onClick={() => { cambiar((y) => sincroniza(y, { ...L, propio: x.id }), true); pon('tabla'); }}>{x.n}</button>)}</div></div>;
  return <><Banda t="Liga" d={`${L.nombre}${L.temporada ? `, ${L.temporada}` : ''}. Datos del ${sinDia(L.fecha)}.`} foto={e.equipo.fotos?.aficion} /><Pestanas xs={TIT} v={v} pon={pon} />
    {v === 'tabla' ? <Tabla L={L} /> : v === 'calendario' ? <Calendario L={L} /> : v === 'rival' ? <Rival /> : v === 'goleadores' ? <Goleadores L={L} /> : v === 'sanciones' ? <Sanciones L={L} /> : <Poner L={L} />}</>;
}
function Tabla({ L }: { L: Liga }) {
  const [o, ordena] = useState<'pos' | 'gf' | 'gc'>('pos'), [id, abre] = useState<string>(), m = (a: number, b: number) => a / Math.max(1, b);
  const xs = [...L.tabla].sort((a, b) => (o === 'pos' ? a.pos - b.pos : o === 'gf' ? m(b.gf, b.pj) - m(a.gf, a.pj) : m(a.gc, a.pj) - m(b.gc, b.pj)));
  if (!xs.length) return <p>Aún no hay clasificación. Cópiala en «Actualizar».</p>;
  return <div className="pila g"><div className="caja osc"><h2>Cómo vais</h2>{comoVamos(L).map((x) => <p key={x} style={{ marginTop: 6 }}>{x}</p>)}</div><GolesPorPartido L={L} />
    <div className="fila" role="group" aria-label="Ordenar">{([['pos', 'Por puntos'], ['gf', 'Quién marca más'], ['gc', 'Quién encaja menos']] as const).map(([k, t]) => <button key={k} className={'b p' + (o === k ? ' on' : '')} aria-pressed={o === k} onClick={() => ordena(k)}>{t}</button>)}</div>
    <div className="tarj tabla liga"><table><thead><tr><th>N.º</th><th>Equipo</th><th>Puntos</th><th>Jugados</th><th><abbr title="Ganados">G</abbr></th><th><abbr title="Empatados">E</abbr></th><th><abbr title="Perdidos">P</abbr></th><th>Goles</th><th>Últimos</th></tr></thead><tbody>{xs.map((x) => <tr key={x.eq} className={x.eq === L.propio ? 'yo' : ''}><td>{x.pos}</td><th scope="row"><span className="eq-t"><Camiseta ropa={equipoL(L, x.eq)?.uno} t={30} /><button className="enl" onClick={() => abre(x.eq)}>{nombreL(L, x.eq)}</button></span></th><td><strong>{x.pts}</strong></td><td>{x.pj}</td><td>{x.g}</td><td>{x.e}</td><td>{x.p}</td><td>{x.gf} a {x.gc}</td><td><Racha r={x.racha} /></td></tr>)}</tbody></table></div>
    {L.equipos.some((x) => x.retirado) && <p className="nota">Retirado de la competición: {L.equipos.filter((x) => x.retirado).map((x) => x.n).join(', ')}.</p>}
    {id && <Hoja titulo={nombreL(L, id)} cierra={() => abre(undefined)}><FichaEquipo L={L} id={id} casa /></Hoja>}</div>;
}
/** Lo que se sabe de un equipo del grupo. */
export function FichaEquipo({ L, id, casa, breve }: { L: Liga; id: string; casa: boolean; breve?: boolean }) {
  const r = rivalDe(L, id, casa), f = r?.fila; if (!r) return null;
  return <div className="pila">{f && <div className="fila entre"><span><strong>{f.pos}.º</strong> con {f.pts} puntos. {f.gf} goles a favor y {f.gc} en contra.</span><Racha r={f.racha} /></div>}
    {id !== L.propio && !!r.claves.length && <ul>{r.claves.slice(1).map((x) => <li key={x}>{x}</li>)}</ul>}
    {r.antes && <p><strong>En la ida:</strong> {r.antes.gf} a {r.antes.gc}, {r.antes.p.l === L.propio ? 'en casa' : 'fuera'}.</p>}
    {r.goleadores.length > 1 && <p><strong>También marcan:</strong> {r.goleadores.slice(1).map((g) => `${g.n} (${g.g})`).join(', ')}.</p>}
    {!!r.bajas && <p>{r.bajas === 1 ? 'Tiene una sanción' : `Tiene ${r.bajas} sanciones`} en el último comité: puede faltarle alguien.</p>}
    {!breve && !!r.eq.campo && <p><strong>Campo:</strong> {r.eq.campo}, césped {r.eq.cesped}. {r.eq.dir && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.eq.dir)}`} target="_blank" rel="noreferrer">Cómo llegar</a>}</p>}
    {!!r.eq.uno && <p><strong>Visten:</strong> {r.eq.uno.replace(/^./, (c) => c.toLowerCase())}.</p>}</div>;
}
function Rival() {
  const e = useEstado((x) => x), L = e.liga!, p = proximo({ partidos: e.partidos.filter((x) => x.rivalId) }, hoyIso()); if (!p) return <p>No queda ningún partido de liga por jugar.</p>;
  return <div className="pila g"><Partidazo p={p} botones={false} /><div className="cols"><section className="tarj pila"><h2>Cómo es {p.rival}</h2><FichaEquipo L={L} id={p.rivalId!} casa={p.casa} /></section><aside className="pila"><a className="b si" href={'#partido-' + p.id}>Preparar este partido</a><a className="b" href="#planes">Hacer el plan de partido</a><a className="b" href="#video">Analizar un vídeo suyo</a><p className="nota">Son datos de la clasificación, no de haberlos visto jugar. Si puedes, ve a verlos o pide un vídeo.</p></aside></div></div>;
}
function Calendario({ L }: { L: Liga }) {
  const js = [...new Set(L.partidos.map((x) => x.j))].sort((a, b) => a - b), hoy = hoyIso(), prox = js.find((j) => L.partidos.some((x) => x.j === j && x.f >= hoy)) ?? js.at(-1)!, [q, ver] = useState<'mios' | 'todos'>('mios'), [j, pon] = useState(prox), partidos = useEstado((x) => x.partidos);
  if (!js.length) return <p>Copia una jornada de la web de la federación en «Actualizar» y aparecerá aquí.</p>;
  const fila = (x: PartidoL, con?: boolean) => { const yo = x.l === L.propio || x.v === L.propio, p = yo ? partidos.find((y) => y.rivalId === (x.l === L.propio ? x.v : x.l) && y.casa === (x.l === L.propio)) : undefined, g = jugadoL(x) ? (yo ? (x.l === L.propio ? x.gl! - x.gv! : x.gv! - x.gl!) : 0) : 0, c = <><Camiseta ropa={equipoL(L, yo ? (x.l === L.propio ? x.v : x.l) : x.l)?.uno} t={36} /><span className="cal-e"><strong style={{ fontWeight: x.l === L.propio ? 800 : 500 }}>{nombreL(L, x.l)}</strong> - <strong style={{ fontWeight: x.v === L.propio ? 800 : 500 }}>{nombreL(L, x.v)}</strong><br /><span className="suave">{con ? `Jornada ${x.j}. ` : ''}{x.est === 'retirado' ? `${enTexto(x.f).replace(/^./, (y) => y.toUpperCase())}. No se juega. ${motivoL(L, x)}` : `${enTexto(x.f).replace(/^./, (y) => y.toUpperCase())}${x.h ? `, ${x.h}` : ''}${x.est ? `. ${x.est === 'suspendido' ? 'Suspendido' : 'Aplazado'}. ${motivoL(L, x)}` : x.antes ? `. Aplazado: era el ${enTexto(x.antes)}` : ''}`}</span></span>{jugadoL(x) ? <strong className={'tanteo' + (yo && g > 0 ? ' gana' : '')}>{x.gl} - {x.gv}</strong> : null}</>; return p ? <a key={x.l + x.v} href={'#partido-' + p.id} className="lin fila entre enlin">{c}</a> : <div key={x.l + x.v} className="lin fila entre">{c}</div>; };
  return <div className="pila g liga-cal"><div className="fila" style={{ flexWrap: 'wrap' }}><button className={'b p' + (q === 'mios' ? ' on' : '')} aria-pressed={q === 'mios'} onClick={() => ver('mios')}>Los nuestros</button><button className={'b p' + (q === 'todos' ? ' on' : '')} aria-pressed={q === 'todos'} onClick={() => ver('todos')}>Todo el grupo</button>{q === 'todos' && <label className="fila">Jornada<select style={{ width: 'auto' }} value={j} onChange={(x) => pon(+x.target.value)}>{js.map((x) => <option key={x}>{x}</option>)}</select></label>}</div>
    {q === 'mios' ? (() => { const m = L.partidos.filter((x) => x.l === L.propio || x.v === L.propio).sort((a, b) => a.f.localeCompare(b.f)); return <div className="cols"><section><h2>Por jugar</h2>{m.filter((x) => !jugadoL(x)).map((x) => fila(x, true))}</section><section><h2>Jugados</h2>{m.filter(jugadoL).reverse().map((x) => fila(x, true))}</section></div>; })()
      : <div style={{ maxWidth: 760 }}>{L.partidos.filter((x) => x.j === j).map((x) => fila(x))}{L.partidos.some((x) => x.j === j && x.f < hoy && !jugadoL(x) && !x.est) && <p className="nota" style={{ marginTop: 10 }}>Faltan resultados. Abre esa jornada en la web, cópiala y pégala en «Actualizar».</p>}{L.partidos.some((x) => x.j === j && x.f >= hoy && !x.h && !x.est) && <p className="nota" style={{ marginTop: 10 }}>Donde no hay hora, la fecha es la del calendario inicial y puede moverse al sábado.</p>}</div>}</div>;
}
function Goleadores({ L }: { L: Liga }) {
  return L.goleadores.length ? <div className="tarj tabla liga"><table><thead><tr><th>N.º</th><th>Jugador</th><th>Equipo</th><th>Goles</th><th>Partidos</th><th>De penalti</th></tr></thead><tbody>{L.goleadores.map((g, i) => <tr key={g.n + i} className={g.eq === L.propio ? 'yo' : ''}><td>{i + 1}</td><th scope="row">{g.n}</th><td>{nombreL(L, g.eq)}</td><td><strong>{g.g}</strong></td><td>{g.pj}</td><td>{g.pen}</td></tr>)}</tbody></table></div> : <p>Copia el ranking de goleadores en «Actualizar» y aparecerá aquí.</p>;
}
function Sanciones({ L }: { L: Liga }) {
  const e = useEstado((x) => x), viv = sancionados(e), ot = L.sanciones.filter((s) => s.eq !== L.propio), nuestras = L.sanciones.filter((s) => s.eq === L.propio);
  return <div className="cols"><section className="pila g"><div className={viv.length ? 'caja amar' : 'caja'}><h2>Nuestros sancionados</h2>{viv.length ? <>{viv.map((s) => { const j = e.jugadores.find((x) => x.id === s.id)!; return <p key={s.id + s.f} style={{ marginTop: 8 }}><strong>{j.dorsal}. {llama(j)}:</strong> {s.quedan === 1 ? 'un partido' : `${s.quedan} partidos`} por cumplir. Comité del {sinDia(s.f)}.</p>; })}<p style={{ marginTop: 10 }}>Cuento los partidos que se han jugado desde ese comité. Confírmalo con el club antes de hacer la lista.</p></> : <p style={{ marginTop: 8 }}>Nadie tiene partidos pendientes, según los comités cargados.</p>}</div>
      {!!nuestras.length && <div><h2>Todas las nuestras</h2>{nuestras.map((s) => <p key={s.f + s.n} className="lin">{s.n || 'Sin nombre'}: {s.partidos} {s.partidos === 1 ? 'partido' : 'partidos'}. {sinDia(s.f)}</p>)}</div>}</section>
    <aside><h2>En los demás equipos</h2>{ot.length ? ot.map((s, i) => <p key={i} className="lin">{nombreL(L, s.eq)}: {s.partidos} {s.partidos === 1 ? 'partido' : 'partidos'}. <span className="suave">{sinDia(s.f)}</span></p>) : <p>Sin datos.</p>}<p className="nota" style={{ marginTop: 10 }}>De otros equipos no guardo nombres: solo que tienen una baja posible.</p></aside></div>;
}
const PASOS = [['Clasificación', 'Clasificaciones, con tu grupo elegido'], ['Resultados y horas', 'Partidos, en la jornada que quieras'], ['Goleadores', 'Rankings'], ['Sanciones', 'Sanciones, el último comité']];
function Poner({ L }: { L?: Liga }) {
  const [t, escribe] = useState(''), [r, lee] = useState<Leido | null | undefined>(), hoy = hoyIso();
  const leer = (x: string) => { const nueva = !L ? ligaDesdeTabla(x, hoy) : null; lee(L ? leerPegado(x, L, hoy) : nueva && { liga: nueva, tipo: 'clasificación', n: nueva.tabla.length }); };
  const guarda = () => { if (!r) return; cambiar((e) => (r.liga.propio ? sincroniza(e, r.liga) : { ...e, liga: r.liga }), true); avisa('Liga actualizada', true); escribe(''); lee(undefined); };
  const archivo = async (f?: File) => { if (!f) return; const l = ligaDeArchivo(await f.text()); if (l) { cambiar((e) => sincroniza(e, l), true); avisa('Liga cargada', true); } else avisa('Ese archivo no lleva una liga'); };
  return <div className="pila g">{conAuto && L && <section className="caja osc pila"><h2>Se actualiza sola</h2><p>Los lunes y los miércoles por la noche leo la web de la federación: resultados, horas, clasificación, goleadores, sanciones y plantilla. Al abrir la aplicación ya está puesto.</p><p>{L.ultima ? `Última lectura: ${new Date(L.ultima).toLocaleString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}. ` : ''}Próxima: {proximaLectura()}.</p>{L.ultima && Date.now() - Date.parse(L.ultima) > 6 * 864e5 && <p><strong>Lleva más de seis días sin leerse.</strong> Mientras tanto puedes pegarla abajo.</p>}</section>}<div className="cols"><section className="pila"><h2>{conAuto && L ? 'Si no quieres esperar: copiar y pegar' : 'Copiar y pegar, una vez por semana'}</h2><p>Abre la página, selecciónalo todo, cópialo y pégalo aquí. Reconozco yo qué es.</p>
      <label className="c">Lo que has copiado<textarea rows={8} value={t} onChange={(x) => { escribe(x.target.value); lee(undefined); }} /></label><div className="fila"><button className="b si" disabled={!t.trim()} onClick={() => leer(t)}>Leer</button>{L?.fuente && <a className="b" href={L.fuente} target="_blank" rel="noreferrer">Abrir la web de la federación</a>}</div>
      {r === null && <p className="caja amar"><strong>No lo reconozco.</strong> Copia la página entera, con los nombres de los equipos. {L ? '' : 'Para empezar necesito la clasificación.'}</p>}
      {r && <div className="caja pila"><p><strong>{{ clasificación: `Clasificación de ${r.n} equipos`, partidos: `${r.n} ${r.n === 1 ? 'partido' : 'partidos'}`, goleadores: `${r.n} goleadores`, sanciones: `${r.n} ${r.n === 1 ? 'sanción' : 'sanciones'} de un comité` }[r.tipo]}.</strong></p>{r.tipo === 'clasificación' ? <p>{r.liga.tabla.slice(0, 3).map((x) => `${x.pos}. ${nombreL(r.liga, x.eq)}, ${x.pts}`).join('; ')}…</p> : r.tipo === 'partidos' ? <ul>{r.liga.partidos.filter((x) => x !== L!.partidos.find((y) => y.l === x.l && y.v === x.v)).map((x) => <li key={x.l + x.v}>{nombreL(r.liga, x.l)} - {nombreL(r.liga, x.v)}: {jugadoL(x) ? `${x.gl} a ${x.gv}` : x.est ?? `${sinDia(x.f)}${x.h ? `, ${x.h}` : ''}`}</li>)}</ul> : r.tipo === 'sanciones' ? <p>Nuestras: {r.liga.sanciones.filter((s) => s.eq === r.liga.propio && s.f === r.liga.sanciones[0].f).map((s) => `${s.n} (${s.partidos})`).join(', ') || 'ninguna'}.</p> : null}<div className="fila"><button className="b si" onClick={guarda}>Guardar</button><button className="b" onClick={() => lee(undefined)}>No guardar</button></div></div>}</section>
    <aside className="pila g"><div><h2>Qué copiar</h2>{PASOS.map(([a, b]) => <p key={a} className="lin"><strong>{a}:</strong> {b}.</p>)}</div><div className="pila"><h3>Desde un archivo</h3><p className="suave">Un archivo de liga, o la copia de un equipo que la lleve dentro. Añade lo que falte y respeta lo tuyo.</p><label className="b" style={{ alignSelf: 'start' }}>Elegir archivo<input type="file" accept=".json,application/json" className="oculto" onChange={(x) => { archivo(x.target.files?.[0]); x.target.value = ''; }} /></label></div></aside></div></div>;
}
