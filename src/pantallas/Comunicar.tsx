import { useState } from 'react';
import { cambiar, useEstado } from '../almacen';
import { Copiar, Dictar, Hoja, Pestanas } from '../componentes/ui';
import { MEJOR_ASI, MOMENTOS_FRASE, type MomentoFrase } from '../contenido/frases';
import { DESTINOS, GUIAS, MENSAJES, PEDIR, type Destino } from '../contenido/guias';
import { conNombre, frasesDe } from '../frasesDia';
import { consultar, usarIA } from '../ia/conexion';
import { sistemaCharla } from '../ia/trabajos';
import { llama, edadDe, nuevoId, type Estado } from '../modelo';
import { charlaBase, CUANDO, duraCharla, type Cuando } from '../seguimiento';
import { DIAS, enTexto, iso } from '../reglas';
import { aLas, proximo, semanaDe } from '../partidos';
import { enviarCorreo, usarPuente } from '../puente';
import { MejorarMensaje } from './Motores';

export function Comunicar({ v: ini }: { v?: 'mensajes' | 'charlas' }) {
  const [v, pon] = useState<'charlas' | 'frases' | 'guias' | 'pedir' | 'mensajes'>(ini ?? 'frases');
  return <><h1>{{ charlas: 'Charlas al equipo', frases: 'Qué decir en cada momento', guias: 'Conversaciones difíciles', pedir: 'Qué pedir a cada uno', mensajes: 'Mensajes listos para enviar' }[v]}</h1>
    <Pestanas xs={{ frases: 'Frases', charlas: 'Charlas', guias: 'Conversaciones', pedir: 'Qué pedir', mensajes: 'Mensajes' }} v={v} pon={pon} />
    {v === 'charlas' ? <Charlas /> : v === 'frases' ? <Frases /> : v === 'guias' ? <Guias /> : v === 'pedir' ? <Pedir /> : <Mensajes />}</>;
}

function Frases() {
  const e = useEstado((x) => x), [m, pon] = useState<MomentoFrase>('inicio'), [n, quien] = useState(''), [t, escribe] = useState(''), [solo, fav] = useState(false);
  const xs = frasesDe(e, m).filter((f) => !solo || e.favoritas.includes(f.id));
  return <div className="cols"><section className="pila">
    <div className="dos"><label className="c">Momento<select value={m} onChange={(x) => pon(x.target.value as MomentoFrase)}>{(Object.keys(MOMENTOS_FRASE) as MomentoFrase[]).map((k) => <option key={k} value={k}>{MOMENTOS_FRASE[k]}</option>)}</select></label><label className="c">Para<select value={n} onChange={(x) => quien(x.target.value)}><option value="">Todo el grupo</option>{e.jugadores.filter((j) => llama(j)).map((j) => <option key={j.id}>{llama(j)}</option>)}</select></label></div>
    <label className="fila"><input type="checkbox" checked={solo} onChange={(x) => fav(x.target.checked)} />Solo mis favoritas</label>
    <div>{xs.length ? xs.map((f) => { const g = e.favoritas.includes(f.id); return <div key={f.id} className="lin"><p style={{ fontSize: 20, lineHeight: 1.3, fontWeight: 600 }}>{conNombre(f.t, n)}</p><div className="fila" style={{ gap: 6, marginTop: 8 }}><button className={'b p' + (g ? ' on' : '')} aria-pressed={g} onClick={() => cambiar((x) => ({ ...x, favoritas: g ? x.favoritas.filter((y) => y !== f.id) : [...x.favoritas, f.id] }))}>{g ? 'Favorita' : 'Guardar'}</button><Copiar t={conNombre(f.t, n)} />{f.propia && <button className="b p peligro" onClick={() => cambiar((x) => ({ ...x, frasesPropias: x.frasesPropias.filter((y) => y.id !== f.id) }), true)}>Borrar</button>}{e.usadas[f.id] && <span className="nota">Dicha el {new Date(e.usadas[f.id]).toLocaleDateString('es-ES')}</span>}</div></div>; }) : <p>No tienes favoritas en este momento. Quita el filtro para ver todas.</p>}</div>
    <label className="c">Añade una tuya<input value={t} onChange={(x) => escribe(x.target.value)} /></label><div><button className="b" disabled={!t.trim()} onClick={() => { cambiar((x) => ({ ...x, frasesPropias: [{ id: nuevoId(), m, t: t.trim() }, ...x.frasesPropias] })); escribe(''); }}>Guardar mi frase</button></div>
  </section><aside className="pila"><h2>Mejor así</h2>{MEJOR_ASI.map((x) => <div key={x.di} className="lin" style={{ paddingTop: 4 }}><p className="suave" style={{ textDecoration: 'line-through' }}>{x.evita}</p><p style={{ fontWeight: 700, margin: '3px 0' }}>{x.di}</p><p className="nota">{x.por}</p></div>)}</aside></div>;
}

function Guias() {
  const [d, pon] = useState<Destino>('jugadores');
  return <div className="pila"><div className="fila" style={{ gap: 6 }}>{(Object.keys(DESTINOS) as Destino[]).map((k) => <button key={k} className={'b p' + (d === k ? ' on' : '')} aria-pressed={d === k} onClick={() => pon(k)}>{DESTINOS[k]}</button>)}</div>
    <div>{GUIAS.filter((g) => g.para === d).map((g) => <details className="g" key={g.id}><summary><span><h3>{g.t}</h3><span className="suave">{g.cuando}</span></span></summary><div className="cols" style={{ display: undefined }}><div><h3>Pasos</h3><ol>{g.pasos.map((p) => <li key={p}>{p}</li>)}</ol><h3 style={{ marginTop: 14 }}>Evita</h3><ul>{g.evita.map((p) => <li key={p}>{p}</li>)}</ul></div><div className="di"><h3>Puedes decir</h3><ul>{g.di.map((p) => <li key={p}>«{p}»</li>)}</ul></div></div></details>)}</div></div>;
}

function Pedir() {
  const p = useEstado((x) => x.pedido);
  return <div className="rej" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,330px),1fr))', gap: 30 }}>{PEDIR.map((g) => <section key={g.id}><div className="fila entre"><h2>{g.a}</h2></div>{g.items.map((t, i) => { const k = `${g.id}-${i}`; return <label key={k} className="lin fila" style={{ flexWrap: 'nowrap', alignItems: 'flex-start', gap: 12 }}><input type="checkbox" checked={!!p[k]} onChange={() => cambiar((x) => ({ ...x, pedido: { ...x.pedido, [k]: !x.pedido[k] } }))} /><span>{t}</span></label>; })}<div style={{ marginTop: 12 }}><Copiar t={g.items.map((x) => '- ' + x).join('\n')} r="Copiar la lista" /></div></section>)}</div>;
}

const rellena = (t: string, e: Estado) => {
  const q = e.equipo, s = semanaDe(e, new Date()), p = s.find((d) => d.tipo === 'partido'), hoy = iso(new Date()), par = proximo(e, hoy);
  const v: Record<string, string> = { equipo: q.nombre, entrenador: q.entrenador || '[tu nombre]', rival: par?.rival || q.rival || '[rival]', dia: par ? `${enTexto(par.fecha)} ${aLas(par)}` : p && p.fecha >= hoy ? enTexto(p.fecha) : '[día]', hora: q.hora, dias: q.dias.map((d) => DIAS[d].toLowerCase()).join(', '), convocados: e.jugadores.filter((j) => (par ? par.convocados.includes(j.id) : j.estado === 'disponible')).map((j) => `${j.dorsal} ${llama(j)}`).join('\n') || '[jugadores]', objetivo: e.sesiones.filter((x) => s.some((d) => d.fecha === x.fecha)).map((x) => x.objetivo.toLowerCase()).join(', ') || '[objetivo]' };
  if (par?.lugar) t = t.replace('Campo: \n', `Campo: ${par.lugar}\n`);
  return t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? `[${k}]`);
};
function Mensajes() {
  const e = useEstado((x) => x), [id, pon] = useState(MENSAJES[0].id), m = MENSAJES.find((x) => x.id === id)!;
  const [a, asunto] = useState(rellena(m.asunto, e)), [c, cuerpo] = useState(rellena(m.cuerpo, e));
  const familias = ['m-golpe', 'm-arbitro'].includes(id) ? [] : [...new Set(e.jugadores.map((j) => j.familia.email.trim()).filter(Boolean))];
  const { p } = usarPuente(), puede = !!p.url && !!p.clave && !e.ejemplo, [ab, abre] = useState<string | null>(null), [err, falla] = useState(''), [esp, espera] = useState(false), [otros, mas] = useState('');
  const para = [...new Set([...familias, ...otros.split(/[\s,;]+/).filter((x) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x))])];
  const correo = `mailto:?${familias.length ? `bcc=${familias.map(encodeURIComponent).join(',')}&` : ''}subject=${encodeURIComponent(a)}&body=${encodeURIComponent(c)}`;
  return <div className="cols"><section className="pila"><label className="c">Tipo de mensaje<select value={id} onChange={(x) => { const n = MENSAJES.find((y) => y.id === x.target.value)!; pon(n.id); asunto(rellena(n.asunto, e)); cuerpo(rellena(n.cuerpo, e)); }}>{MENSAJES.map((x) => <option key={x.id} value={x.id}>{x.t}</option>)}</select></label>
    <label className="c">Asunto<input value={a} onChange={(x) => asunto(x.target.value)} /></label><label className="c">Mensaje<textarea style={{ minHeight: 330 }} value={c} onChange={(x) => cuerpo(x.target.value)} /></label>
    <div className="fila">{puede && <button className="b si" onClick={() => { falla(''); abre(nuevoId()); }}>Enviar desde aquí</button>}<a className={'b' + (puede ? '' : ' si')} href={correo}>Abrir en mi correo</a><Copiar t={c} r="Copiar para WhatsApp" c="b" /><MejorarMensaje texto={c} pon={cuerpo} /></div></section>
    <aside className="pila"><div className="caja pila"><h2>Quién lo recibirá</h2><p>{id === 'm-arbitro' ? 'Escribe la dirección del comité o del club.' : id === 'm-golpe' ? 'Solo esa familia. Escribe su dirección en tu correo y llámala también.' : familias.length ? `${familias.length} familias, en copia oculta. Nadie ve las direcciones de los demás.` : 'Todavía no hay correos de familias. Añádelos en cada jugador.'}</p><p>{puede ? 'Antes de enviar verás el mensaje y los destinatarios.' : <>Se abre tu correo y decides tú. Para enviar desde aquí, <a href="#conexion">conecta tu cuenta</a>.</>}</p></div>{!!e.enviados.length && <div><h3>Enviados</h3>{e.enviados.slice(0, 6).map((x) => <p key={x.id} className="nota">{new Date(x.fecha).toLocaleDateString('es-ES')}: {x.asunto}, a {x.n}</p>)}</div>}<p className="nota">Con menores, escribe siempre a la familia y nunca al jugador en privado.</p></aside>
    {ab && <Hoja titulo="Revisa antes de enviar" cierra={() => abre(null)}><p><strong>{a}</strong></p><p className="caja" style={{ whiteSpace: 'pre-wrap', maxHeight: 220, overflow: 'auto' }}>{c}</p><label className="c">Añadir direcciones<input value={otros} placeholder="nombre@correo.es" onChange={(x) => mas(x.target.value)} /></label><p><strong>{para.length === 1 ? 'Lo recibirá una persona' : `Lo recibirán ${para.length} personas`}</strong>, en copia oculta{para.length ? `: ${para.join(', ')}` : ''}.</p>{/\[[^\]]+\]|: \n/.test(c + '\n') && <p className="caja amar">Quedan huecos por rellenar en el mensaje.</p>}{err && <p role="alert" style={{ color: 'var(--rojo)', fontWeight: 600 }}>{err}</p>}<div><button className="b si" disabled={!para.length || esp} onClick={async () => { espera(true); falla(''); try { await enviarCorreo(ab, para, a, c); cambiar((x) => ({ ...x, enviados: [{ id: ab, fecha: new Date().toISOString(), asunto: a, n: para.length }, ...x.enviados].slice(0, 100) })); abre(null); dispatchEvent(new CustomEvent('aviso', { detail: 'Correo enviado' })); } catch (x) { falla((x as Error).message); } espera(false); }}>{esp ? 'Enviando…' : `Enviar a ${para.length}`}</button></div></Hoja>}</div>;
}

function Charlas() {
  const { e, listo, nombre, prepara } = usarIA(), hoy = iso(new Date()), par = proximo(e, hoy), [c, pon] = useState<Cuando>(par?.fecha === hoy ? 'previa' : 'inicio'), [idea, piensa] = useState(''), [t, escribe] = useState(''), [esp, espera] = useState(false), [err, falla] = useState(''), s = duraCharla(t), plan = e.planes.find((x) => x.partidoId === par?.id), nene = edadDe(e.equipo.categoria) <= 11, sal = prepara(idea).salud;
  const ia = async () => { espera(true); falla(''); try { escribe((await consultar(sistemaCharla(e, CUANDO[c], idea || (c === 'previa' ? plan?.con.slice(0, 2).join('; ') ?? '' : '')), 'Escribe la charla.')).trim()); } catch (x) { falla((x as Error).message); } espera(false); };
  return <div className="cols"><section className="tarj pila"><div className="fila" style={{ gap: 6 }}>{(Object.keys(CUANDO) as Cuando[]).map((k) => <button key={k} className={'b p' + (c === k ? ' on' : '')} aria-pressed={c === k} onClick={() => pon(k)}>{CUANDO[k]}</button>)}</div><label className="c">Qué quieres que se lleven<textarea style={{ minHeight: 64 }} value={idea} placeholder="Que nos ayudemos cuando la perdemos" onChange={(x) => piensa(x.target.value)} /></label>{!!sal.length && <p className="error">Hay datos de salud ({sal.join(', ')}). Quítalos para usar la IA.</p>}
    <div className="fila"><button className={'b' + (listo ? '' : ' si')} onClick={() => escribe(charlaBase(e, c, idea, plan?.con.slice(0, 2)))}>Montar una charla</button>{listo && <button className="b si" disabled={esp || !!sal.length} onClick={ia}>{esp ? `${nombre} está escribiendo…` : 'Escribir con IA'}</button>}<Dictar alOir={(x) => piensa((a) => (a ? a + ' ' : '') + x)} /></div>{err && <p className="error" role="alert">{err}</p>}
    {t && <><textarea aria-label="Charla" value={t} style={{ minHeight: 240, fontSize: 20, lineHeight: 1.5 }} onChange={(x) => escribe(x.target.value)} /><p className={s > (nene ? 60 : 120) ? 'marca-a' : 'suave'}>{s} segundos.{s > (nene ? 60 : 120) ? ` Es larga: con esta edad, mejor menos de ${nene ? 60 : 120}.` : ''}</p><div className="fila"><Copiar t={t} />{par && <button className="b p" onClick={() => { cambiar((x) => ({ ...x, partidos: x.partidos.map((y) => (y.id === par.id ? { ...y, charla: t } : y)) }), true); dispatchEvent(new CustomEvent('aviso', { detail: { t: `Guardada en el partido${par.rival ? ` contra ${par.rival}` : ''}`, deshacer: true } })); }}>Guardar en el próximo partido</button>}</div></>}</section>
    <aside className="tarj pila"><h2>{nene ? 'Con los pequeños' : 'Que llegue'}</h2><ul>{(nene ? ['Agáchate a su altura y que te vean la cara.', 'Una idea. Si dices tres, no queda ninguna.', 'Pregunta algo y espera la respuesta.', 'Nada de ganar o perder: qué vamos a intentar.', 'Menos de un minuto.'] : ['Primero que beban y respiren.', 'Tres ideas como mucho, la importante al final.', 'Pregunta qué ven ellos: están dentro.', 'Habla de lo siguiente, no de lo que ya pasó.', 'Termina con quien menos habla.']).map((x) => <li key={x}>{x}</li>)}</ul><a href="#seguimiento">Hablar con cada uno por separado</a></aside></div>;
}
