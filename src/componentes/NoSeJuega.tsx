import { useState } from 'react';
import { cambiar, useEstado } from '../almacen';
import type { Partido } from '../modelo';
import { porQueNo, seJuega, textoNoSeJuega } from '../partidos';
import { enTexto } from '../reglas';
import { Copiar, Hoja } from './ui';

const avisa = (t: string) => dispatchEvent(new CustomEvent('aviso', { detail: { t, deshacer: true } }));
const pon = (id: string, f: (p: Partido) => Partido) => cambiar((x) => ({ ...x, partidos: x.partidos.map((y) => (y.id === id ? f(y) : y)) }), true);
/** Botón y formulario para anular o aplazar un partido. */
export function BotonNoSeJuega({ p }: { p: Partido }) {
  const [ab, abre] = useState(false), [que, es] = useState<'anulado' | 'aplazado'>('aplazado'), [m, escribe] = useState(p.motivo ?? ''), [f, dia] = useState(''), [h, hora] = useState('');
  const guarda = () => { pon(p.id, (y) => (que === 'aplazado' && f ? { ...y, estado: 'previo', antes: y.antes ?? y.fecha, fecha: f, hora: h, quedada: undefined, motivo: m.trim() || undefined } : { ...y, estado: que, motivo: m.trim() || undefined })); abre(false); avisa(que === 'anulado' ? 'Partido anulado' : f ? 'Partido cambiado de día' : 'Partido aplazado'); };
  return <><button className="b p" onClick={() => abre(true)}>{p.estado === 'aplazado' ? 'Poner la nueva fecha' : 'No se juega ese día'}</button>{ab && <Hoja titulo={`${p.rival || 'Partido'}, ${enTexto(p.fecha)}`} cierra={() => abre(false)}><div className="pila"><div className="fila" role="group" aria-label="Qué pasa">{([['aplazado', 'Se aplaza'], ['anulado', 'Se cancela']] as const).map(([k, t]) => <button key={k} className={'b' + (que === k ? ' on' : '')} aria-pressed={que === k} onClick={() => es(k)}>{t}</button>)}</div>
    <label className="c">Por qué<textarea value={m} placeholder="Campo inundado, el rival se retira, lo pide el otro club…" onChange={(x) => escribe(x.target.value)} /></label>
    {que === 'aplazado' && <div className="dos"><label className="c">Nueva fecha, si la hay<input type="date" value={f} onChange={(x) => dia(x.target.value)} /></label><label className="c">Hora<input type="time" value={h} onChange={(x) => hora(x.target.value)} /></label></div>}
    <div><button className="b si" onClick={guarda}>Guardar</button></div></div></Hoja>}</>;
}
/** Qué ha pasado con el partido, a la vista. */
export function QuePaso({ p }: { p: Partido }) {
  const e = useEstado((x) => x), L = e.liga?.partidos.find((x) => p.rivalId && (p.casa ? x.v : x.l) === p.rivalId && (p.casa ? x.l : x.v) === e.liga!.propio), [ed, edita] = useState(false), [m, escribe] = useState(p.motivo ?? '');
  return <section className="caja amar pila" style={{ margin: '14px 0' }}><h2>{p.estado === 'anulado' ? 'No se juega' : p.estado === 'aplazado' ? 'Aplazado, sin fecha nueva' : 'Cambió de día'}</h2><p>{p.estado === 'previo' ? `Era el ${enTexto(p.antes!)}. Ahora es el ${enTexto(p.fecha)}.` : `Estaba puesto para el ${enTexto(p.fecha)}.`}</p>{ed ? <><label className="c">Por qué<textarea value={m} onChange={(x) => escribe(x.target.value)} /></label><div><button className="b si" onClick={() => { pon(p.id, (y) => ({ ...y, motivo: m.trim() || undefined })); edita(false); avisa('Motivo guardado'); }}>Guardar el motivo</button></div></> : <p><strong>Motivo:</strong> {p.motivo?.trim() || 'no lo sé. Escríbelo cuando te lo digan.'}</p>}
    <div className="fila noimp">{!ed && <button className="b p" onClick={() => { escribe(p.motivo ?? ''); edita(true); }}>{p.motivo ? 'Cambiar el motivo' : 'Escribir el motivo'}</button>}<Copiar t={textoNoSeJuega(e, p)} r="Copiar aviso para el grupo" />{p.estado === 'aplazado' && <BotonNoSeJuega p={p} />}{!seJuega(p) && !L?.est && <button className="b p" onClick={() => { pon(p.id, (y) => ({ ...y, estado: 'previo', motivo: undefined })); avisa('Vuelve a estar en pie'); }}>Sí se juega</button>}</div></section>;
}
/** Línea breve para listas y para el inicio. */
export const AvisoNoSeJuega = ({ ps }: { ps: Partido[] }) => (ps.length ? <section className="caja amar pila">{ps.map((p) => <a key={p.id} href={'#partido-' + p.id} style={{ color: 'inherit', textDecoration: 'none', display: 'block' }}><strong>{p.rival || 'Partido'}, {enTexto(p.antes && p.estado === 'previo' ? p.antes : p.fecha)}.</strong> {porQueNo(p)} <u>Ver</u></a>)}</section> : null);
