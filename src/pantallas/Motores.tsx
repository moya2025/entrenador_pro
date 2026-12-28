import { useState } from 'react';
import { cambiar, useEstado } from '../almacen';
import { Dictar, enVista, Hoja } from '../componentes/ui';
import { consultar, usarIA } from '../ia/conexion';
import { usarCuenta } from '../ia/cuenta';
import { confDe, esLocal, listarModelos, MOTORES } from '../ia/motores';
import { sistemaMensaje } from '../ia/trabajos';
import type { MotorConf } from '../modelo';

export function Motores() {
  const ia = useEstado((e) => e.ia), [id, pon] = useState(MOTORES.some((x) => x.id === ia.activo) ? ia.activo : 'ollama'), cta = usarCuenta(), m = MOTORES.find((x) => x.id === id)!, c = confDe(m, ia.motores[id]);
  const [mods, lista] = useState<string[]>([]), [est, di] = useState(''), [esp, espera] = useState(false);
  const g = (n: Partial<MotorConf>) => cambiar((e) => ({ ...e, ia: { ...e.ia, motores: { ...e.ia.motores, [id]: { ...confDe(m, e.ia.motores[id]), ...n } } } }));
  const prueba = async () => { espera(true); di(''); try { const x = await listarModelos(m, c, ia.soloLocal); lista(x); di(x.length ? `Conectado. ${x.length} modelos disponibles.` : 'Conectado, pero no hay modelos instalados.'); if (x.length && !c.modelo) g({ modelo: x[0] }); } catch (e) { di((e as Error).message); } espera(false); };
  const bloq = ia.soloLocal && !esLocal(c.url);
  return <div className="pila g"><div className="pila" style={{ gap: 8 }}><h1>Tú eliges la IA</h1><p className="suave" style={{ maxWidth: '68ch' }}>La aplicación funciona sin ninguna. Si conectas una, te ayuda a crear tareas y a mejorar mensajes.</p></div>
    {cta.hay ? <div className="caja osc pila"><h2>Conectada: Claude, con tu cuenta</h2><p>No necesitas clave. La primera vez, Claude te pide permiso. Cada petición gasta de tu límite de uso.</p></div> : enVista && <div className="caja amar"><strong>Buscando tu cuenta de Claude.</strong> Si tarda, recarga la página.</div>}
    {!enVista && <><label className="fila caja" style={{ flexWrap: 'nowrap' }}><input type="checkbox" checked={ia.soloLocal} onChange={(x) => cambiar((e) => ({ ...e, ia: { ...e.ia, soloLocal: x.target.checked } }))} /><span><strong>Solo local.</strong> Bloquea cualquier motor que no esté en tu dispositivo o en la red de casa.</span></label>
    <div className="cols"><section className="pila"><label className="c">Motor<select value={id} onChange={(x) => { pon(x.target.value); lista([]); di(''); }}>{MOTORES.map((x) => <option key={x.id} value={x.id}>{x.t}{x.local ? ' (local)' : ''}</option>)}</select></label><p className="suave">{m.ayuda}</p>
      <label className="c">Dirección<input type="url" value={c.url} onChange={(x) => g({ url: x.target.value.trim() })} placeholder="https://" /></label>
      {!m.local && <label className="c">Clave<input type="password" autoComplete="off" value={c.clave} onChange={(x) => g({ clave: x.target.value.trim() })} /></label>}
      <label className="c">Modelo{mods.length ? <select value={c.modelo} onChange={(x) => g({ modelo: x.target.value })}>{!mods.includes(c.modelo) && <option value={c.modelo}>{c.modelo || 'Elige uno'}</option>}{mods.map((x) => <option key={x}>{x}</option>)}</select> : <input value={c.modelo} onChange={(x) => g({ modelo: x.target.value })} placeholder="Pulsa «Probar conexión» para ver la lista" />}</label>
      <div className="fila"><button className="b" disabled={esp || bloq || enVista} onClick={prueba}>{esp ? 'Probando…' : 'Probar conexión'}</button><button className="b si" disabled={!c.modelo || bloq} onClick={() => cambiar((e) => ({ ...e, ia: { ...e.ia, activo: id, motores: { ...e.ia.motores, [id]: c } } }))}>{ia.activo === id ? 'En uso' : 'Usar este motor'}</button></div>
      {bloq && <p>Este motor está en la nube. Para usarlo, desactiva «Solo local».</p>}{est && <p role="status"><strong>{est}</strong></p>}</section>
      <aside className="pila"><div className="caja osc pila"><h2>Lo que sale de aquí</h2><p>Antes de enviar algo a la nube, los nombres de tu plantilla se cambian por dorsales y se quitan correos y teléfonos. Si hay palabras de salud, no se envía.</p><p>Lo verás siempre antes de confirmar. Las notas de los jugadores no se envían nunca.</p></div><p className="nota">La clave se guarda en este dispositivo, sin cifrar. Usa una con límite de gasto y bloquea la tablet con contraseña.</p></aside></div></>}</div>;
}

const usarMotor = () => { const u = usarIA(); return { ...u, envia: (sis: string, t: string) => consultar(sis, t) }; };
export function Envio({ p, nube, nombre }: { p: { texto: string; salud: string[]; cambios: number }; nube: boolean; nombre: string }) {
  if (!nube) return <p className="nota">Se resuelve en tu red, con {nombre}. No sale a internet.</p>;
  return <div className="di"><strong>Se enviará a {nombre}:</strong><p style={{ whiteSpace: 'pre-wrap' }}>{p.texto || '…'}</p>{p.cambios > 0 && <p className="nota">He quitado {p.cambios} {p.cambios === 1 ? 'dato personal' : 'datos personales'}. Revisa que no quede ninguno.</p>}{!!p.salud.length && <p style={{ color: 'var(--rojo)', fontWeight: 700 }}>No lo envío: hay datos de salud ({p.salud.join(', ')}). Escribe solo lo que puede hacer, por ejemplo «trabaja sin contacto».</p>}</div>;
}

export function MejorarMensaje({ texto, pon }: { texto: string; pon: (t: string) => void }) {
  const u = usarMotor(), [abre, ab] = useState(false), [q, que] = useState('Más cercano y más corto'), [r, res] = useState(''), [err, falla] = useState(''), [esp, espera] = useState(false);
  if (!u.listo) return null; const p = u.prepara(`${q}\n\nMensaje:\n${texto}`);
  return <><button className="b" onClick={() => ab(true)}>Mejorar con IA</button>{abre && <Hoja titulo="Mejorar el mensaje" cierra={() => { ab(false); res(''); }}><label className="c">Cómo lo quieres<input value={q} onChange={(x) => que(x.target.value)} /></label><Envio p={p} nube={u.nube} nombre={u.nombre} /><div><button className="b si" disabled={esp || !!p.salud.length} onClick={async () => { espera(true); falla(''); try { res((await u.envia(sistemaMensaje(u.e.equipo), p.texto)).trim()); } catch (e) { falla((e as Error).message); } espera(false); }}>{esp ? 'Escribiendo…' : 'Pedir versión'}</button></div>{err && <p role="alert" style={{ color: 'var(--rojo)', fontWeight: 600 }}>{err}</p>}{r && <><p className="caja" style={{ whiteSpace: 'pre-wrap' }}>{r}</p><div><button className="b si" onClick={() => { pon(r); ab(false); }}>Usar esta versión</button></div></>}</Hoja>}</>;
}

/** El tutor pregunta, corrige y señala huecos. No escribe el trabajo que se entrega. */
export function PreguntarTutor({ preguntas }: { preguntas: string[] }) {
  const u = usarMotor(), [k, va] = useState(0), [t, txt] = useState(''), [r, res] = useState(''), [esp, espera] = useState(false), p = u.prepara(t), q = preguntas[k % preguntas.length];
  const corrige = async () => { espera(true); res(''); try { res((await u.envia(`Eres tutor de un curso UEFA C. El alumno responde a: «${q}». Corrige su respuesta en español, con frases cortas: primero qué está bien, después qué falta o es discutible, y termina con una pregunta que le haga pensar. No escribas la respuesta por él ni un texto que pueda entregar. No inventes normas, cifras ni citas.`, p.texto)).trim()); } catch (e) { res((e as Error).message); } espera(false); };
  return <div className="pila"><p><strong>{q}</strong></p><textarea aria-label="Tu respuesta" value={t} onChange={(x) => txt(x.target.value)} style={{ minHeight: 120 }} />{u.listo && u.nube && !!t.trim() && <Envio p={p} nube nombre={u.nombre} />}<div className="fila">{u.listo ? <button className="b si" disabled={!t.trim() || esp || !!p.salud.length} onClick={corrige}>{esp ? 'Leyendo…' : 'Que me corrija la IA'}</button> : <a className="b p" href="#motores">Conecta una IA para que te corrija</a>}<button className="b p" onClick={() => { va(k + 1); txt(''); res(''); }}>Otra pregunta</button><Dictar alOir={(x) => txt((a) => (a ? a + ' ' : '') + x)} /></div>{r && <p className="di" style={{ whiteSpace: 'pre-wrap' }} role="status">{r}</p>}</div>;
}
