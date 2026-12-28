import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useEstado } from '../almacen';
import { Escudo, Imprimir } from './ui';

export interface Lamina { t: string; c: ReactNode; portada?: boolean }
/** Presentación a pantalla completa para el vestuario. Al imprimir, una lámina por hoja. */
export function Presentar({ xs, cierra, nombre }: { xs: Lamina[]; cierra: () => void; nombre: string }) {
  const [i, va] = useState(0), r = useRef<HTMLDialogElement>(null), q = useEstado((e) => e.equipo), x0 = useRef(0), n = (k: number) => va((a) => Math.min(xs.length - 1, Math.max(0, a + k)));
  useEffect(() => { const d = r.current!; if (!d.open) d.showModal(); document.body.classList.add('presentando'); return () => document.body.classList.remove('presentando'); }, []);
  const L = (x: Lamina, k: number) => <section key={k} className={'lamina' + (x.portada ? ' portada-l' : '')} aria-label={`Lámina ${k + 1} de ${xs.length}`}><header>{!x.portada && <h2>{x.t}</h2>}<Escudo t={0} /></header><div className="cuerpo-l">{x.c}</div><footer><span>{q.club || q.nombre}</span><span>{k + 1} de {xs.length}</span></footer></section>;
  return <dialog ref={r} className="presenta" aria-label={nombre} onCancel={(e) => { e.preventDefault(); cierra(); }} onKeyDown={(e) => { if (['ArrowRight', 'PageDown'].includes(e.key) || (e.key === ' ' && (e.target as HTMLElement).tagName !== 'BUTTON')) { e.preventDefault(); n(1); } else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); n(-1); } }}>
    <div className="escena noimp" onPointerDown={(e) => { x0.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - x0.current; if (Math.abs(d) > 50) n(d < 0 ? 1 : -1); }}>{L(xs[i], i)}</div>
    <div className="mandos noimp"><button className="b p" disabled={!i} onClick={() => n(-1)}>Anterior</button><strong>{i + 1} de {xs.length}</strong><button className="b p si" disabled={i === xs.length - 1} onClick={() => n(1)}>Siguiente</button><Imprimir r="PDF" nombre={nombre} sel=".todas" />{document.fullscreenEnabled && <button className="b p" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { /* no permitido */ })}>Pantalla completa</button>}<button className="b p" onClick={cierra}>Cerrar</button></div>
    <div className="todas solo-imp">{xs.map(L)}</div></dialog>;
}
