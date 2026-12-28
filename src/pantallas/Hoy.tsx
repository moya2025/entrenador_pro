import { cambiar, useEstado } from '../almacen';
import { conNombre, proponer } from '../frasesDia';
import { Pizarra } from '../componentes/Pizarra';
import { edadDe } from '../modelo';
import { deIso, DIAS, enTexto, iso, montarSesion, suma } from '../reglas';
import { nuevoId } from '../modelo';
import { todas, visibles } from '../evolucion';
import { enVista } from '../componentes/ui';
import { useState } from 'react';
import { avisos, cuando } from '../avisos';
import { proximo, semanaDe } from '../partidos';
import { totales } from '../curso';
import { crearPartido } from './Partidos';

export function crearSesion(fecha: string) {
  cambiar((e) => {
    const d = semanaDe(e, deIso(fecha)).find((x) => x.fecha === fecha)!;
    const ms = d.momentos.length && d.tipo === 'entreno' ? d.momentos : (['org_of', 'tr_of'] as const).slice();
    return { ...e, sesiones: [...e.sesiones.filter((s) => s.fecha !== fecha), { id: nuevoId(), fecha, hora: e.equipo.hora, objetivo: d.tipo === 'entreno' ? d.foco : 'Sesión libre', bloques: montarSesion(e.equipo.duracion, ms, visibles(e), edadDe(e.equipo.categoria), Math.random, e.ajustes), hecha: false, faltan: [], notas: [], valor: {}, rpe: {} }] };
  }, true);
}

export function Hoy() {
  const e = useEstado((x) => x); const [sel, pon] = useState(1);
  const hoy = iso(new Date()), sem = semanaDe(e, new Date()), dia = sem.find((d) => d.fecha === hoy)!;
  const s = e.sesiones.find((x) => x.fecha === hoy), ts = todas(e);
  const prox = sem.find((d) => d.fecha > hoy && d.tipo === 'entreno');
  const blo = s?.bloques[Math.min(sel, s.bloques.length - 1)], tar = blo?.tareaId ? ts.find((t) => t.id === blo.tareaId) : undefined;
  const f = proponer(e, dia.tipo === 'partido' ? 'previa' : 'llegada');
  const disp = e.jugadores.filter((j) => j.estado === 'disponible' || j.estado === 'tocado');
  const pend: { t: string; d: string; h: string }[] = [];
  const toc = e.jugadores.filter((j) => j.estado === 'tocado'), sin = e.jugadores.filter((j) => !j.imagen);
  const abiertas = e.sesiones.filter((x) => x.fecha < hoy && !x.hecha);
  const par = proximo(e, hoy), jug = e.partidos.filter((p) => p.estado === 'acabado').sort((a, b) => b.fecha.localeCompare(a.fecha))[0], prio = jug && Date.now() - Date.parse(jug.fecha) < 8 * 864e5 ? jug.prioridades.filter((x) => x.trim()) : [], plazos = avisos(e, hoy, 14).filter((x) => x.tipo === 'curso' || x.tipo === 'permiso'), cur = totales(e.curso);
  for (const x of plazos) pend.push({ t: `${cuando(x, hoy)}:`, d: `${x.t}.`, h: x.h });
  const prop = e.propuestas.filter((p) => p.estado === 'pendiente').length, mirar = e.jugadores.filter((j) => e.ajustes.mirar.includes(j.id));
  if (prop) pend.push({ t: prop === 1 ? 'El asistente propone un cambio.' : `El asistente propone ${prop} cambios.`, d: 'Tú decides.', h: '#propuestas' });
  if (mirar.length) pend.push({ t: `Fíjate hoy en ${mirar.map((j) => j.nombre || j.dorsal).join(' y ')}.`, d: 'Diles algo por su nombre.', h: '#equipo' });
  if (!e.jugadores.length) pend.push({ t: 'Añade tu plantilla.', d: 'Con ella calculo grupos y espacios.', h: '#equipo' });
  if (toc.length) pend.push({ t: `${toc.map((j) => j.nombre || j.dorsal).join(', ')}: con molestias.`, d: 'Pregunta cómo está y evita duelos.', h: '#equipo' });
  if (sin.length) pend.push({ t: sin.length === 1 ? `${sin[0].nombre || 'Un jugador'} no tiene permiso de imagen.` : `${sin.length} jugadores sin permiso de imagen.`, d: sin.length === 1 ? 'No lo grabes.' : 'No los grabes.', h: '#equipo' });
  if (abiertas.length) pend.push({ t: 'Tienes una sesión sin cerrar.', d: `La del ${enTexto(abiertas.at(-1)!.fecha)}.`, h: `#sesion-${abiertas.at(-1)!.fecha}` });
  if (e.jugadores.length && !e.ejemplo && (!e.copia || Date.now() - Date.parse(e.copia) > 14 * 864e5)) pend.push({ t: 'Haz una copia de seguridad.', d: 'Tus datos solo están en este dispositivo.', h: '#copia' });

  return <div className="cols">
    <section className="pila">
      <div className="pila" style={{ gap: 8 }}>
        <h1>{s ? s.objetivo : dia.tipo === 'partido' ? `Hoy se juega${(par?.rival ?? e.equipo.rival) ? ` contra ${par?.rival ?? e.equipo.rival}` : ''}` : dia.tipo === 'entreno' ? `Hoy toca: ${dia.foco.toLowerCase()}` : 'Hoy no hay entrenamiento'}</h1>
        <p className="suave">{s ? `Hoy a las ${s.hora}. ${suma(s.bloques)} minutos y ${disp.length} jugadores disponibles.` : prox ? `El próximo es el ${enTexto(prox.fecha)}: ${prox.foco.toLowerCase()}.` : 'Elige tus días de entreno en Equipo.'}</p>
      </div>
      <div className="fila">
        {par?.fecha === hoy && <a className="b si" href={'#partido-' + par.id}>Ir al partido</a>}{dia.tipo === 'partido' && !e.partidos.some((p) => p.fecha === hoy) && <button className="b si" onClick={crearPartido}>Preparar el partido</button>}
        {s && !s.hecha && <a className="b si" href="#campo" onClick={() => { if (e.campo?.sesionId !== s.id) cambiar((x) => ({ ...x, campo: { sesionId: s.id, bloque: 0, fin: null, resto: s.bloques[0].minutos * 60 } })); }}>{e.campo?.sesionId === s.id ? 'Seguir la sesión' : 'Empezar la sesión'}</a>}
        {s ? <a className="b" href={`#sesion-${hoy}`}>{s.hecha ? 'Ver la sesión' : 'Cambiar la sesión'}</a> : <button className={'b' + (dia.tipo === 'partido' ? '' : ' si')} onClick={() => crearSesion(hoy)}>Montar una sesión para hoy</button>}
        {!s && prox && <a className="b" href={`#sesion-${prox.fecha}`}>Preparar la próxima</a>}
      </div>
      {s && <>
        {tar ? <Pizarra t={tar} mini /> : null}
        <div className="bloques">{s.bloques.map((b, i) => <button key={b.id} style={{ flex: `${b.minutos} 1 0` }} className={blo?.id === b.id ? 'on' : ''} aria-pressed={blo?.id === b.id} onClick={() => pon(i)}><b>{b.minutos}'</b><span>{b.titulo}</span></button>)}</div>
        <p>{tar ? tar.reglas : blo?.detalle}</p>
        {tar && <p><strong>Con balón:</strong> {tar.conBalon} <strong>Sin balón:</strong> {tar.sinBalon}</p>}
      </>}
    </section>
    <aside className="pila g">
      {f && <section className="caja osc pila"><p className="suave">{dia.tipo === 'partido' ? 'Para antes del partido' : 'Para cuando lleguen'}</p><p className="frase">{conNombre(f.t)}</p>
        <div className="fila"><button className="b si p" onClick={() => cambiar((x) => ({ ...x, usadas: { ...x.usadas, [f.id]: new Date().toISOString() } }))}>Ya la he dicho</button><a className="b p" href="#comunicar">Más frases</a></div></section>}
      <section><h2>Antes de salir al campo</h2>{pend.length ? pend.map((p) => <a key={p.t} className="lin" style={{ display: 'block', color: 'inherit', textDecoration: 'none' }} href={p.h}><strong>{p.t}</strong> {p.d}</a>) : <p className="lin">Todo en orden.</p>}</section>
      {!!prio.length && <section><h2>Prioridades de la semana</h2><ol>{prio.map((x) => <li key={x}>{x}</li>)}</ol></section>}
      <section><h2>Tu semana</h2>{sem.filter((d) => d.tipo !== 'descanso').map((d) => { const x = e.sesiones.find((y) => y.fecha === d.fecha); return <a key={d.fecha} className="lin fila entre" style={{ color: 'inherit', textDecoration: 'none' }} href={d.tipo === 'partido' ? (e.partidos.find((p) => p.fecha === d.fecha) ? '#partido-' + e.partidos.find((p) => p.fecha === d.fecha)!.id : '#partidos') : `#sesion-${d.fecha}`}><span style={{ flex: 1 }}><strong>{DIAS[d.dia]}</strong><br />{x?.objetivo ?? d.foco}</span><span className="nota">{d.tipo === 'partido' ? 'Partido' : x ? (x.hecha ? 'Hecha' : 'Preparada') : 'Sin preparar'}</span></a>; })}</section>
      <section><h2>Mi curso</h2>{e.curso.empezado ? <><p style={{ marginTop: 8 }}>{String(cur.hechas).replace('.', ',')} de {cur.meta} horas.</p><div className="progreso"><i style={{ width: `${cur.meta ? Math.min(100, cur.hechas / cur.meta * 100) : 0}%` }} /></div></> : <p style={{ marginTop: 8 }}>Lleva tus horas, prácticas y proyecto.</p>}<div style={{ marginTop: 10 }}><a className="b p" href="#curso">{e.curso.empezado ? 'Abrir mi curso' : 'Empezar mi curso'}</a></div></section>
      {!enVista && !matchMedia('(display-mode: standalone)').matches && !(navigator as any).standalone && <section className="caja pila"><p><strong>Instálala en este dispositivo</strong> y funcionará sin cobertura.</p><a className="b" href="#instalar">Cómo se instala</a></section>}
      {e.ejemplo && <section className="caja pila"><p><strong>Estás viendo un equipo de ejemplo.</strong> Cuando quieras, empieza con el tuyo.</p><a className="b" href="#equipo-mio">Poner mi equipo</a></section>}
    </aside>
  </div>;
}
