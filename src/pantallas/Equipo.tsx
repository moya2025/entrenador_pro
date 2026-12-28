import { useRef, useState } from 'react';
import { cambiar, crearCopia, leerCopia, useEstado } from '../almacen';
import { Copiar, enVista, Hoja, Pestanas } from '../componentes/ui';
import { CATEGORIAS, CINCO_C, ESTADOS, estadoInicial, jugadorNuevo, nuevoId, MOMENTOS, PUESTOS, type Categoria, type EstadoJugador, type Jugador, type Momento } from '../modelo';
import { DIAS, iso, media } from '../reglas';

const avisa = (t: string, d = false) => dispatchEvent(new CustomEvent('aviso', { detail: d ? { t, deshacer: true } : t }));

export function Equipo({ v: ini }: { v?: 'gente' | 'mio' | 'modelo' | 'copia' }) {
  const [v, pon] = useState(ini ?? 'gente'), e = useEstado((x) => x), [abre, ver] = useState<string | null>(null);
  const j = e.jugadores.find((x) => x.id === abre);
  return <><h1>{e.equipo.nombre}</h1><Pestanas xs={{ gente: 'Jugadores', mio: 'Mi equipo', modelo: 'Modelo de juego', copia: 'Copia' }} v={v} pon={pon} />
    {v === 'gente' && <Gente ver={ver} />}{v === 'mio' && <Mio />}{v === 'modelo' && <Modelo />}{v === 'copia' && <Copia />}{j && <Ficha key={j.id} j={j} cierra={() => ver(null)} />}</>;
}

function Gente({ ver }: { ver: (id: string) => void }) {
  const e = useEstado((x) => x), [t, pon] = useState(false), [txt, escribe] = useState('');
  const libre = () => { let n = 1; const d = e.jugadores.map((j) => j.dorsal); while (d.includes(n)) n++; return n; };
  const hechas = e.sesiones.filter((s) => s.hecha);
  const orden = [...e.jugadores].sort((a, b) => a.dorsal - b.dorsal);
  const pega = () => {
    const usados = new Set(e.jugadores.map((j) => j.dorsal)); let n = 1;
    const xs = txt.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const p = l.split(/[;,\t]/).map((x) => x.trim()); let d = 0, nom = p[0], pu = p[1]; const m = l.match(/^(\d{1,2})[\s.,;\t-]+(.*)$/); if (m) { d = +m[1]; const r = m[2].split(/[;,\t]/).map((x) => x.trim()); nom = r[0]; pu = r[1]; } if (!d || usados.has(d)) { while (usados.has(n)) n++; d = n; } usados.add(d); return { ...jugadorNuevo(d), nombre: nom, puesto: PUESTOS.find((q) => q.toLowerCase() === pu?.toLowerCase()) ?? 'Interior' }; });
    if (xs.length) { cambiar((x) => ({ ...x, jugadores: [...x.jugadores, ...xs] }), true); avisa(`${xs.length} jugadores añadidos`, true); } pon(false); escribe('');
  };
  return <div className="pila g"><div className="fila"><button className="b si" onClick={() => { const j = jugadorNuevo(libre()); cambiar((x) => ({ ...x, jugadores: [...x.jugadores, j] })); ver(j.id); }}>Añadir jugador</button><button className="b" onClick={() => pon(true)}>Pegar una lista</button></div>
    {orden.length ? <div>{orden.map((j) => { const f = hechas.filter((s) => s.faltan.includes(j.id)).length, r = hechas.map((s) => s.rpe[j.id]).filter(Boolean); return <button key={j.id} className="jug" onClick={() => ver(j.id)}><span className={'dor ' + j.estado}>{j.dorsal}</span><span><strong style={{ fontSize: 18 }}>{j.nombre || 'Sin nombre'}</strong><br /><span className="suave">{j.puesto}{j.estado !== 'disponible' ? `. ${ESTADOS[j.estado]}` : ''}{!j.imagen ? '. Sin permiso de imagen' : ''}</span></span><span className="nota" style={{ textAlign: 'right' }}>{hechas.length ? <>{hechas.length - f} de {hechas.length} días{r.length ? <><br />Esfuerzo {media(r).toFixed(1).replace('.', ',')}</> : null}</> : null}</span></button>; })}</div> : <div className="caja"><p>Aún no hay jugadores. Añádelos de uno en uno o pega la lista del grupo.</p></div>}
    {t && <Hoja titulo="Pegar una lista" cierra={() => pon(false)}><label className="c">Un jugador por línea. Puedes poner dorsal y puesto.<textarea rows={8} value={txt} onChange={(x) => escribe(x.target.value)} placeholder={'1 Álex, Portero\n4 Marcos, Central\nPau'} /></label><div><button className="b si" disabled={!txt.trim()} onClick={pega}>Añadir a la plantilla</button></div></Hoja>}
  </div>;
}

function Ficha({ j, cierra }: { j: Jugador; cierra: () => void }) {
  const pon = (n: Partial<Jugador>) => cambiar((e) => ({ ...e, jugadores: e.jugadores.map((x) => x.id === j.id ? { ...x, ...n } : x) }));
  const [c, cual] = useState<string>(CINCO_C[4]), [n, nivel] = useState(3), [t, txt] = useState('');
  return <Hoja titulo={j.nombre || 'Jugador nuevo'} cierra={cierra}>
    <div><a className="b p" href={'#informe-' + j.id}>Ver su informe</a></div>
    <div className="dos"><label className="c">Nombre<input value={j.nombre} onChange={(x) => pon({ nombre: x.target.value })} /></label><label className="c">Dorsal<input type="number" inputMode="numeric" min={1} max={99} value={j.dorsal} onChange={(x) => pon({ dorsal: Math.min(99, Math.max(0, +x.target.value)) })} /></label>
      <label className="c">Puesto<select value={j.puesto} onChange={(x) => pon({ puesto: x.target.value })}>{PUESTOS.map((p) => <option key={p}>{p}</option>)}</select></label><label className="c">Pie<select value={j.pie} onChange={(x) => pon({ pie: x.target.value as Jugador['pie'] })}><option value="derecho">Derecho</option><option value="izquierdo">Izquierdo</option><option value="ambos">Ambos</option></select></label></div>
    <div className="fila" role="group" aria-label="Disponibilidad" style={{ gap: 6 }}>{(Object.keys(ESTADOS) as EstadoJugador[]).map((k) => <button key={k} className={'b p' + (j.estado === k ? ' on' : '')} aria-pressed={j.estado === k} onClick={() => pon({ estado: k })}>{ESTADOS[k]}</button>)}</div>
    <label className="fila"><input type="checkbox" checked={j.imagen} onChange={(x) => pon({ imagen: x.target.checked })} /><span>Permiso de imagen firmado</span></label>{j.imagen && <label className="c" style={{ maxWidth: 240 }}>Caduca el<input type="date" value={j.imagenHasta ?? ''} onChange={(x) => pon({ imagenHasta: x.target.value || undefined })} /></label>}
    <label className="c">Objetivo acordado con el jugador<input value={j.objetivo} onChange={(x) => pon({ objetivo: x.target.value })} /></label>
    <h3>Contacto de la familia</h3><div className="dos"><label className="c">Nombre<input value={j.familia.nombre} onChange={(x) => pon({ familia: { ...j.familia, nombre: x.target.value } })} /></label><label className="c">Correo<input type="email" value={j.familia.email} onChange={(x) => pon({ familia: { ...j.familia, email: x.target.value } })} /></label><label className="c">Teléfono<input type="tel" value={j.familia.tel} onChange={(x) => pon({ familia: { ...j.familia, tel: x.target.value } })} /></label></div>
    <h3>Lo que observas</h3><p className="nota">Conductas en el campo, no diagnósticos ni datos de salud.</p>
    <div className="dos"><label className="c">Aspecto<select value={c} onChange={(x) => cual(x.target.value)}>{CINCO_C.map((k) => <option key={k}>{k}</option>)}</select></label><div className="c"><div className="asis peq" role="group" aria-label="Nivel de 1 a 5" style={{ gridTemplateColumns: 'repeat(5,1fr)', marginTop: 24 }}>{[1, 2, 3, 4, 5].map((k) => <button key={k} className={n === k ? '' : 'no'} aria-pressed={n === k} onClick={() => nivel(k)}>{k}</button>)}</div></div></div>
    <label className="c">Qué has visto<textarea value={t} onChange={(x) => txt(x.target.value)} style={{ minHeight: 64 }} /></label><div><button className="b" disabled={!t.trim()} onClick={() => { pon({ notas: [{ id: nuevoId(), fecha: iso(new Date()), c, nivel: n, texto: t.trim() }, ...j.notas] }); txt(''); }}>Guardar observación</button></div>
    {j.notas.map((o) => <div key={o.id} className="lin fila entre"><span style={{ flex: 1 }}><strong>{o.c}, {o.nivel} de 5.</strong> {o.texto}<br /><span className="nota">{o.fecha}</span></span><button className="b p peligro" onClick={() => pon({ notas: j.notas.filter((x) => x.id !== o.id) })}>Borrar</button></div>)}
    <div><button className="b peligro" onClick={() => { cierra(); cambiar((e) => ({ ...e, jugadores: e.jugadores.filter((x) => x.id !== j.id), sesiones: e.sesiones.map((s) => { const { [j.id]: _q, ...rpe } = s.rpe; return { ...s, rpe, faltan: s.faltan.filter((y) => y !== j.id), ...(s.atencion ? { atencion: Object.fromEntries(Object.entries(s.atencion).filter(([k]) => k !== j.id)) } : {}) }; }), partidos: e.partidos.map((p) => ({ ...p, convocados: p.convocados.filter((y) => y !== j.id), once: Object.fromEntries(Object.entries(p.once).filter(([, y]) => y !== j.id)), motivos: Object.fromEntries(Object.entries(p.motivos).filter(([k]) => k !== j.id)), capitan: p.capitan === j.id ? '' : p.capitan, eventos: p.eventos.filter((v) => !(v.tipo === 'cambio' && v.jug === j.id && v.jug2 === j.id)).map((v) => ({ ...v, jug: v.jug === j.id ? undefined : v.jug, jug2: v.jug2 === j.id ? undefined : v.jug2 })) })), videos: e.videos.map((v) => ({ ...v, marcas: v.marcas.map((m) => (m.jug === j.id ? { ...m, jug: undefined } : m)) })), ajustes: { ...e.ajustes, mirar: e.ajustes.mirar.filter((y) => y !== j.id) } }), true); avisa('Jugador borrado, con todos sus datos', true); }}>Borrar jugador y sus datos</button></div>
  </Hoja>;
}

function Mio() {
  const e = useEstado((x) => x), q = e.equipo; const pon = (n: Partial<typeof q>) => cambiar((x) => ({ ...x, equipo: { ...x.equipo, ...n } }));
  return <div className="pila g">
    {e.ejemplo && <div className="caja pila"><p><strong>Este equipo es de ejemplo.</strong> Al empezar con el tuyo se borran los jugadores y las sesiones de muestra. Tus tareas se quedan.</p><div><button className="b si" onClick={() => { cambiar((x) => ({ ...estadoInicial(), listo: true, tareas: x.tareas, ia: x.ia, favoritas: x.favoritas, frasesPropias: x.frasesPropias }), true); avisa('Listo: ahora es tu equipo', true); }}>Empezar con mi equipo</button></div></div>}
    <div className="dos">{([['nombre', 'Nombre del equipo'], ['club', 'Club'], ['entrenador', 'Tu nombre'], ['rival', 'Próximo rival']] as const).map(([k, r]) => <label key={k} className="c">{r}<input value={q[k]} onChange={(x) => pon({ [k]: x.target.value })} /></label>)}
      <label className="c">Categoría<select value={q.categoria} onChange={(x) => pon({ categoria: x.target.value as Categoria })}>{CATEGORIAS.map((c) => <option key={c.id} value={c.id}>{c.t}</option>)}</select></label>
      <label className="c">Licencia que tienes o estudias<select value={q.licencia} onChange={(x) => pon({ licencia: x.target.value as typeof q.licencia })}>{['C', 'B', 'A', 'Pro'].map((l) => <option key={l} value={l}>UEFA {l}</option>)}</select></label>
      <label className="c">Hora de entreno<input type="time" value={q.hora} onChange={(x) => pon({ hora: x.target.value })} /></label>
      <label className="c">Duración de la sesión, en minutos<input type="number" inputMode="numeric" min={30} max={150} value={q.duracion || ''} onChange={(x) => pon({ duracion: +x.target.value })} onBlur={() => pon({ duracion: Math.min(150, Math.max(30, q.duracion || 75)) })} /></label>
      <label className="c">Día de partido<select value={q.diaPartido} onChange={(x) => pon({ diaPartido: +x.target.value, dias: q.dias.filter((d) => d !== +x.target.value) })}>{DIAS.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></label></div>
    <section className="pila"><h2>Días de entreno</h2><div className="fila" style={{ gap: 6 }}>{DIAS.map((d, i) => <button key={d} className={'b p' + (q.dias.includes(i) ? ' on' : '')} aria-pressed={q.dias.includes(i)} disabled={i === q.diaPartido} onClick={() => pon({ dias: q.dias.includes(i) ? q.dias.filter((x) => x !== i) : [...q.dias, i].sort() })}>{d}</button>)}</div></section>
  </div>;
}

function Copia() {
  const copia = useEstado((x) => x.copia), [t, pon] = useState(''), [err, falla] = useState(''), f = useRef<HTMLInputElement>(null);
  const hecha = () => cambiar((e) => ({ ...e, copia: new Date().toISOString() }));
  const abre = (x: string) => { try { const n = leerCopia(x); cambiar(() => ({ ...n, listo: true }), true); falla(''); pon(''); avisa(`Copia recuperada: ${n.jugadores.length} jugadores`, true); } catch (e) { falla((e as Error).message); } };
  const guarda = async () => {
    const a = new File([crearCopia()], `entrenador-pro-${iso(new Date())}.json`, { type: 'application/json' });
    if (navigator.canShare?.({ files: [a] })) { try { await navigator.share({ files: [a], title: 'Copia de Entrenador Pro' }); hecha(); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
    const u = URL.createObjectURL(a), l = document.createElement('a'); l.href = u; l.download = a.name; l.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); hecha();
  };
  return <div className="cols"><section className="pila"><h2>Guardar</h2><p>Tus datos viven solo en este dispositivo. Guarda una copia cada dos semanas o para pasarlos de la tablet al móvil. Las claves de la IA no se incluyen.</p>
    <div className="fila">{!enVista && <button className="b si" onClick={guarda}>Guardar copia</button>}<span onClick={hecha}><Copiar t={crearCopia()} r="Copiar como texto" c="b" /></span></div><p className="nota">{copia ? `Última copia: ${new Date(copia).toLocaleDateString('es-ES')}.` : 'Todavía no has hecho ninguna.'} Contiene datos de menores: guárdala en un sitio seguro.</p></section>
    <section className="pila"><h2>Recuperar</h2><p>Sustituye lo que hay ahora en este dispositivo.</p><input ref={f} type="file" accept="application/json,.json" hidden onChange={async (x) => { const a = x.target.files?.[0]; if (a) abre(await a.text()); x.target.value = ''; }} /><div><button className="b" onClick={() => f.current?.click()}>Elegir archivo</button></div><label className="c">O pega el texto<textarea value={t} onChange={(x) => pon(x.target.value)} /></label><div><button className="b" disabled={!t.trim()} onClick={() => abre(t)}>Recuperar del texto</button></div>{err && <p style={{ color: 'var(--rojo)', fontWeight: 600 }}>{err}</p>}</section></div>;
}

/** La idea de juego, con vuestras palabras. El asistente la usa al proponer. */
function Modelo() {
  const m = useEstado((x) => x.modelo), ks: [Momento, string][] = [['org_of', '¿Cómo queréis salir, progresar y llegar?'], ['tr_def', '¿Qué hacéis los cinco primeros segundos?'], ['org_def', '¿Dónde esperáis y qué camino cerráis?'], ['tr_of', '¿Corréis o conserváis? ¿Quién decide?'], ['finalizacion', '¿Quién ocupa cada zona del área?'], ['abp', '¿Qué señal y qué papeles tenéis?']];
  return <div className="pila g"><p className="suave" style={{ maxWidth: '68ch' }}>Una o dos frases por momento, con las palabras que usan tus jugadores. El asistente las tiene en cuenta cuando propone.</p><div className="dos" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,330px),1fr))', gap: 22 }}>{ks.map(([k, p]) => <label key={k} className="c">{MOMENTOS[k]}<span className="suave" style={{ fontWeight: 400 }}>{p}</span><textarea value={m[k] ?? ''} onChange={(x) => cambiar((e) => ({ ...e, modelo: { ...e.modelo, [k]: x.target.value } }))} /></label>)}</div></div>;
}
