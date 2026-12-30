import { useEffect, useRef, useState } from 'react';
import { cambiar, useEstado } from '../almacen';
import { siguiente } from '../companero';
import { Dictar, Hoja, Icono } from '../componentes/ui';
import { usarIA } from '../ia/conexion';
import { callar, decir, usarVoz } from '../voz';
import { Tarjeta, usarCharla } from './Asistente';

/** Preguntas útiles según lo que tenga delante. */
function ideas(r: string, hay: boolean): string[] {
  if (r === 'campo') return ['¿Qué digo al empezar la sesión?', hay ? '¿Cómo lo hago más fácil?' : '¿Qué material necesito?', '¿Qué toca el jueves?'];
  if (r.startsWith('sesion')) return ['¿Cómo se hacen estos ejercicios en vídeo?', '¿Qué material necesito para esta sesión?', '¿Qué digo al empezar la sesión?', ...(hay ? ['Hazla para 14 jugadores'] : [])];
  if (r.startsWith('partido') || r === 'conocer') return ['¿Qué alineación me propones?', '¿Cuándo jugamos y contra quién?', ...(hay ? ['¿Cómo ataco a un 1-4-3-3?'] : [])];
  return ['¿Qué entrenamos el martes?', '¿Cómo se hace la basculación?', '¿Cómo es el próximo rival?', '¿Quién está sancionado?', '¿Qué material necesito?', '¿Qué alineación me propones?', '¿Qué gestiones me quedan?'];
}
export function Companero({ r }: { r: string }) {
  const [ab, abre] = useState(false); useEffect(() => { abre(false); }, [r]);
  return <><button className={'habla noimp' + (r === 'campo' ? ' en-campo' : '')} onClick={() => abre(true)}><Icono n="asistente" />Pregúntame</button>{ab && <Panel r={r} cierra={() => { callar(); abre(false); }} />}</>;
}
function Panel({ r, cierra }: { r: string; cierra: () => void }) {
  const e = useEstado((x) => x), { listo, nombre } = usarIA(), voz = usarVoz(), lee = !!e.enVoz && voz.hay, { manda, esp, turnos, f, hay, nube, pon, t } = usarCharla(r, (x) => { if (lee) decir(x); }, lee), ini = useRef(turnos.at(-1)?.id), i = turnos.findIndex((x) => x.id === ini.current), ver = turnos.slice(i < 0 ? 0 : i + 1).slice(-4), s = siguiente(e), fin = useRef<HTMLDivElement>(null);
  useEffect(() => { fin.current?.scrollIntoView({ block: 'nearest' }); }, [turnos.length, esp]);
  return <Hoja titulo="Tu compañero" cierra={cierra}>
    <p className="suave">{listo ? `Hablas con ${nombre}. Sabe qué pantalla tienes abierta, tu programa y tu plantilla por dorsal.` : 'Sin IA contesto con tus datos y la biblioteca. Con IA, además, razono y converso.'}{!listo && <> <a href="#motores">Conectar IA</a></>}</p>
    <div className="charla corta" aria-live="polite">{ver.map((x) => <div key={x.id} className={x.de}><p style={{ whiteSpace: 'pre-wrap' }}>{x.t}</p>{!!x.ir?.length && <div className="fila">{x.ir.map((y) => <a key={y.h} className="b p" href={y.h} target={y.h.startsWith('http') ? '_blank' : undefined} rel="noreferrer" onClick={() => { if ('#' + r === y.h) cierra(); }}>{y.t}</a>)}</div>}{x.propuestas?.map((id) => { const p = e.propuestas.find((y) => y.id === id); return p && <Tarjeta key={id} p={p} corta />; })}</div>)}{esp && <p className="suave">Pensando…</p>}<div ref={fin} /></div>
    {!ver.length && <div className="fila" style={{ gap: 6 }}>{ideas(r, hay).map((x) => <button key={x} className="b p" onClick={() => manda(x)}>{x}</button>)}</div>}{!ver.length && !s && <p className="nota">Todavía no hay sesiones por delante. Empieza por el <a href="#programa">programa</a>.</p>}
    <form className="pila" onSubmit={(x) => { x.preventDefault(); manda(t); }}><label className="c">Escribe o dicta<textarea value={t} style={{ minHeight: 56 }} onChange={(x) => pon(x.target.value)} onKeyDown={(x) => { if (x.key === 'Enter' && !x.shiftKey && !x.nativeEvent.isComposing) { x.preventDefault(); manda(t); } }} /></label>
      {hay && nube && f.cambios > 0 && <p className="nota">Se enviará así: «{f.texto}»</p>}{!!f.salud.length && <p className="error">No lo envío: hay datos de salud ({f.salud.join(', ')}). Escribe solo lo que puede hacer.</p>}
      <div className="fila"><Dictar una r="Hablar" c="b si" alOir={manda} /><button className="b" disabled={!t.trim() || esp || !!f.salud.length}>Enviar</button>{voz.habla && <button type="button" className="b" onClick={callar}>Callar</button>}</div></form>
    {voz.hay && <label className="fila"><input type="checkbox" checked={!!e.enVoz} onChange={(x) => { if (!x.target.checked) callar(); cambiar((y) => ({ ...y, enVoz: x.target.checked })); }} />Contestarme en voz alta</label>}
    <div className="fila entre"><a href="#asistente">Ver toda la conversación</a><span className="nota">Nada cambia sin tu visto bueno.</span></div></Hoja>;
}
