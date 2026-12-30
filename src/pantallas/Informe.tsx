import { useState } from 'react';
import { cambiar, useEstado } from '../almacen';
import { Copiar, Imprimir, Pestanas } from '../componentes/ui';
import { CINCO_C } from '../modelo';
import { hoyIso, marcador, minutosDe, temporada } from '../partidos';
import { enTexto, media } from '../reglas';

const f1 = (n: number) => n.toFixed(1).replace('.', ',');
/** Dos informes distintos: el tuyo y el que puede leer la familia. */
export function Informe({ id }: { id: string }) {
  const e = useEstado((x) => x), [v, pon] = useState<'familia' | 'interno'>('familia'), j = e.jugadores.find((x) => x.id === id);
  if (!j) return <div className="pila"><h1>Este jugador ya no está</h1><div><a className="b" href="#equipo">Ir al equipo</a></div></div>;
  const { bien, mejora, casa } = { bien: '', mejora: '', casa: '', ...j.informe }, escribe = (k: 'bien' | 'mejora' | 'casa') => (y: string) => cambiar((q) => ({ ...q, jugadores: q.jugadores.map((z) => (z.id === id ? { ...z, informe: { bien: '', mejora: '', casa: '', ...z.informe, [k]: y } } : z)) })), uno = escribe('bien'), dos = escribe('mejora'), tres = escribe('casa');
  const t = temporada(e), f = t.filas.find((x) => x.id === id)!, h = e.sesiones.filter((s) => s.hecha), vino = h.filter((s) => !s.faltan.includes(id)).length, rpe = h.map((s) => s.rpe[id]).filter(Boolean), ps = e.partidos.filter((p) => p.estado === 'acabado' && p.convocados.includes(id)).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const at = h.reduce((a, s) => { const x = s.atencion?.[id]; return x ? { b: a.b + x.bien, c: a.c + x.corrige } : a; }, { b: 0, c: 0 }), interno = v === 'interno', nombre = j.nombre ? (j.mote ? `${j.nombre} «${j.mote}»` : j.nombre) : j.mote || `Dorsal ${j.dorsal}`;
  const texto = [`Informe de ${nombre}, ${e.equipo.nombre}`, '', `Asistencia: ${vino} de ${h.length} entrenamientos.`, t.n ? `Partidos: ${f.citado}, con ${f.min} minutos.` : '', j.objetivo ? `Objetivo acordado: ${j.objetivo}.` : '', '', bien && `Lo que hace bien: ${bien}`, mejora && `En lo que trabajamos: ${mejora}`, casa && `Cómo podéis ayudar: ${casa}`, '', e.equipo.entrenador].filter((x, i, a) => x || (i && a[i - 1])).join('\n');
  return <><div className="fila entre noimp"><a className="b p" href="#informes">Volver</a><div className="fila">{!interno && <Copiar t={texto} r="Copiar el texto" />}<Imprimir c="b p si" nombre={`Informe de ${nombre}`} /></div></div>
    <div style={{ marginTop: 14 }}><Pestanas xs={{ familia: 'Para la familia', interno: 'Solo para ti' }} v={v} pon={pon} /></div>
    <article className="hoja hoja-imp tarj pila g" style={{ maxWidth: 860 }}><div><h1>{nombre}</h1><p className="suave">{j.puesto}, dorsal {j.dorsal}. {e.equipo.nombre}{e.equipo.club ? `, ${e.equipo.club}` : ''}. {enTexto(hoyIso())}</p></div>
      <div className="cifras"><div><strong>{vino} de {h.length}</strong><span>entrenamientos</span></div><div><strong>{f.min}</strong><span>minutos en {f.citado} {f.citado === 1 ? 'partido' : 'partidos'}</span></div>{!!(f.goles + f.pases) && <div><strong>{f.goles} y {f.pases}</strong><span>goles y pases de gol</span></div>}{interno && !!rpe.length && <div><strong>{f1(media(rpe))}</strong><span>esfuerzo medio, de 1 a 10</span></div>}</div>
      {j.objetivo && <div><h2>Objetivo acordado</h2><p>{j.objetivo}</p></div>}
      {interno ? <><p className="caja amar"><strong>No lo compartas:</strong> contiene tus observaciones.</p>{!!ps.length && <div><h2>Partido a partido</h2>{ps.map((p) => { const m = Math.round((minutosDe(p).seg[id] ?? 0) / 60), g = marcador(p); return <div key={p.id} className="fila entre" style={{ padding: '5px 0' }}><span>{p.rival || 'Rival'}, {g.gf} - {g.gc}</span><span><span className="barrita"><i style={{ width: `${Math.min(100, m / (p.partes * p.minutos) * 100)}%` }} /></span>{m} min</span></div>; })}</div>}
          <div><h2>Lo que has observado</h2>{CINCO_C.map((c) => { const xs = j.notas.filter((n) => n.c === c).sort((a, b) => a.fecha.localeCompare(b.fecha)); return xs.length ? <div key={c} className="lin"><strong>{c}: {xs.map((x) => x.nivel).join(', ')} de 5</strong>{xs.map((x) => <p key={x.id}>{x.texto} <span className="nota">{x.fecha}</span></p>)}</div> : null; })}{!j.notas.length && <p>Nada todavía. Anota conductas en su ficha.</p>}</div>{!!(at.b + at.c) && <p>Le has animado {at.b} veces y corregido {at.c}.</p>}</>
        : <>{([['Lo que hace bien', bien, uno, 'Dos cosas concretas que hayas visto'], ['En lo que trabajamos', mejora, dos, 'Una sola, en positivo'], ['Cómo podéis ayudar en casa', casa, tres, 'Algo sencillo: preguntarle qué ha aprendido']] as const).map(([r, x, set, ph]) => <div key={r} className={x ? '' : 'noimp'}><h2>{r}</h2><textarea className="noimp" aria-label={r} value={x} placeholder={ph} onChange={(y) => set(y.target.value)} /><p className="solo-imp">{x}</p></div>)}<p className="nota noimp">No aparecen tus observaciones, ni el esfuerzo, ni comparaciones con otros jugadores.</p><p className="solo-imp">{e.equipo.entrenador}</p></>}
    </article></>;
}
