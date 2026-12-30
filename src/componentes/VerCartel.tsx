import { useEffect, useState } from 'react';
import { useEstado } from '../almacen';
import { dibujaCartel, type Cartel } from '../cartel';
import type { Partido } from '../modelo';
import { guardarArchivo, Hoja } from './ui';

const TIT: Record<Cartel, string> = { convocatoria: 'Convocatoria', partido: 'Día de partido', resultado: 'Resultado' };
/** Imagen lista para el grupo. */
export function BotonCartel({ p, c = 'b' }: { p: Partido; c?: string }) {
  const e = useEstado((x) => x), [ab, abre] = useState(false), ops = (p.estado === 'acabado' ? ['resultado'] : ['convocatoria', 'partido']) as Cartel[], [q, pon] = useState<Cartel>(ops[0]), [b, tiene] = useState<{ u: string; b: Blob } | null>(null), [mal, falla] = useState('');
  useEffect(() => { if (!ab) return; let vivo = true, u = ''; tiene(null); falla(''); dibujaCartel(e, p, ops.includes(q) ? q : ops[0]).then((x) => { if (!vivo) return; u = URL.createObjectURL(x); tiene({ u, b: x }); }, (x) => vivo && falla((x as Error).message)); return () => { vivo = false; if (u) URL.revokeObjectURL(u); }; }, [ab, q, p, e]);
  return <><button className={c} onClick={() => abre(true)}>Crear cartel</button>{ab && <Hoja titulo="Cartel para el grupo" cierra={() => abre(false)}>{ops.length > 1 && <div className="fila">{ops.map((x) => <button key={x} className={'b p' + (q === x ? ' on' : '')} aria-pressed={q === x} onClick={() => pon(x)}>{TIT[x]}</button>)}</div>}{mal ? <p className="error">{mal}</p> : b ? <img src={b.u} alt={`Cartel: ${TIT[q]}`} className="cartel" /> : <div className="cartel hueco" />}<div className="fila"><button className="b si" disabled={!b} onClick={() => b && guardarArchivo(b.b, `${TIT[q]} ${p.rival || 'partido'}.png`)}>Guardar o compartir</button></div>{q === 'convocatoria' && ops.length > 1 && <p className="nota">Lleva los nombres de los convocados: envíalo solo al grupo del equipo.</p>}</Hoja>}</>;
}
