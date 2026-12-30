import { useEstado } from '../almacen';
import { filaL, nombreL, sancionados } from '../liga';
import type { Partido } from '../modelo';
import { confirman, hoyIso } from '../partidos';
import { deIso, enTexto } from '../reglas';
import { Escudo } from './ui';
import { Camiseta } from './Camiseta';

/** El próximo partido, en grande. */
export function Partidazo({ p, botones = true }: { p: Partido; botones?: boolean }) {
  const e = useEstado((x) => x), L = e.liga, q = e.equipo, d = Math.round((+deIso(p.fecha) - +deIso(hoyIso())) / 864e5), a = filaL(L, L?.propio), b = filaL(L, p.rivalId), r = L?.equipos.find((x) => x.id === p.rivalId), c = confirman(p), s = sancionados(e, p.fecha).length;
  const yo = <div className="lado-p"><Escudo t={84} /><strong>{L ? nombreL(L, L.propio) : q.nombre}</strong>{a && <span>{a.pos}.º, {a.pts} puntos</span>}</div>, el = <div className="lado-p"><Camiseta ropa={r?.uno} t={84} uno="#8a9a92" dos="#ffffff" /><strong>{p.rival}</strong>{b && <span>{b.pos}.º, {b.pts} puntos</span>}</div>;
  return <section className="partidazo" aria-label={`Próximo partido contra ${p.rival}`}>{q.fotos?.aficion && <img className="fondo-p" src={q.fotos.aficion} alt="" />}<div className="dentro-p"><p className="cuando-p">{enTexto(p.fecha).replace(/^./, (x) => x.toUpperCase())}{p.hora ? `, ${p.hora}` : ''}</p>
      <div className="cara-p">{p.casa ? yo : el}<div className="falta-p"><strong>{d > 0 ? d : 'Hoy'}</strong>{d > 0 && <span>{d === 1 ? 'día' : 'días'}</span>}</div>{p.casa ? el : yo}</div>
      <p>{p.casa ? 'En casa' : 'Fuera'}{p.lugar ? `, ${p.lugar}` : ''}</p>
      {botones && <div className="fila"><a className="b si" href={'#partido-' + p.id}>Preparar el partido</a>{L && p.rivalId && <a className="b" href="#liga-rival">Conocer al rival</a>}<span className="datos-p">{p.convocados.length ? `${c.si.length} de ${p.convocados.length} vienen` : 'Sin lista todavía'}{s ? `. ${s} ${s === 1 ? 'sancionado' : 'sancionados'}` : ''}</span></div>}</div></section>;
}
/** Título con foto. Sin foto, título normal. */
export function Banda({ t, d, foto, children }: { t: string; d?: string; foto?: string; children?: React.ReactNode }) {
  return foto ? <header className="banda"><img src={foto} alt="" /><div><h1>{t}</h1>{d && <p>{d}</p>}</div>{children}</header> : <header className="titulo"><div><h1>{t}</h1>{d && <p>{d}</p>}</div>{children}</header>;
}
