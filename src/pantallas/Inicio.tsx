import { cambiar } from '../almacen';
import { avisos, cuando } from '../avisos';
import { Escudo, Icono } from '../componentes/ui';
import { md } from '../creador';
import { totales } from '../curso';
import { todas } from '../evolucion';
import { conNombre, proponer } from '../frasesDia';
import { usarIA } from '../ia/conexion';
import { CATEGORIAS } from '../modelo';
import { proximo, semanaDe } from '../partidos';
import { DIAS, enTexto, iso, suma } from '../reglas';
import { senales } from '../seguimiento';
import { sesionDe } from '../semana';
import { enVista } from '../componentes/ui';

export function crearSesion(fecha: string) { cambiar((e) => ({ ...e, sesiones: [...e.sesiones.filter((s) => s.fecha !== fecha), sesionDe(e, fecha, e.semanas.find((w) => w.dias[fecha])?.dias[fecha])] }), true); }
export const alCampo = (id: string) => cambiar((x) => { const s = x.sesiones.find((y) => y.id === id)!; return x.campo?.sesionId === id ? x : { ...x, campo: { sesionId: id, bloque: 0, fin: null, resto: s.bloques[0].minutos * 60, total: s.bloques[0].minutos * 60 } }; });

export function Inicio() {
  const { e, listo, nombre } = usarIA(), hoy = iso(new Date()), sem = semanaDe(e, new Date()), dia = sem.find((d) => d.fecha === hoy)!, s = e.sesiones.find((x) => x.fecha === hoy), par = proximo(e, hoy), f = proponer(e, dia.tipo === 'partido' ? 'previa' : 'llegada'), q = e.equipo;
  const disp = e.jugadores.filter((j) => j.estado === 'disponible' || j.estado === 'tocado').length, prox = [...sem, ...semanaDe(e, new Date(Date.now() + 6048e5))].find((d) => d.fecha > hoy && d.tipo === 'entreno'), jug = e.partidos.filter((p) => p.estado === 'acabado').sort((a, b) => b.fecha.localeCompare(a.fecha))[0], prio = jug && Date.now() - Date.parse(jug.fecha) < 8 * 864e5 ? jug.prioridades.filter((x) => x.trim()) : [], cur = totales(e.curso), hablar = senales(e, hoy).filter((x) => x.peso >= 50).slice(0, 3);
  const pend: { t: string; d: string; h: string }[] = [], prop = e.propuestas.filter((p) => p.estado === 'pendiente').length, mirar = e.jugadores.filter((j) => e.ajustes.mirar.includes(j.id)), toc = e.jugadores.filter((j) => j.estado === 'tocado'), sin = e.jugadores.filter((j) => !j.imagen), abiertas = e.sesiones.filter((x) => x.fecha < hoy && !x.hecha);
  for (const x of avisos(e, hoy, 14).filter((y) => y.tipo === 'curso' || y.tipo === 'permiso')) pend.push({ t: `${cuando(x, hoy)}:`, d: `${x.t}.`, h: x.h });
  if (prop) pend.push({ t: prop === 1 ? 'El asistente propone un cambio.' : `El asistente propone ${prop} cambios.`, d: 'Tú decides.', h: '#propuestas' });
  if (mirar.length) pend.push({ t: `Fíjate hoy en ${mirar.map((j) => j.nombre || j.dorsal).join(' y ')}.`, d: 'Diles algo por su nombre.', h: '#seguimiento' });
  if (!e.jugadores.length) pend.push({ t: 'Añade tu plantilla.', d: 'Con ella calculo grupos, petos y minutos.', h: '#equipo' });
  if (!e.principios.length) pend.push({ t: 'Marca cómo queréis jugar.', d: 'Todo lo que propongo sale de ahí.', h: '#equipo-modelo' });
  if (toc.length) pend.push({ t: `${toc.map((j) => j.nombre || j.dorsal).join(', ')}: con molestias.`, d: 'Pregunta cómo está y evita duelos.', h: '#equipo' });
  if (sin.length) pend.push({ t: sin.length === 1 ? `${sin[0].nombre || 'Una ficha'} no tiene permiso de imagen.` : `${sin.length} sin permiso de imagen.`, d: 'No grabes a quien no lo tenga.', h: '#equipo' });
  if (abiertas.length) pend.push({ t: 'Tienes una sesión sin cerrar.', d: `La del ${enTexto(abiertas.at(-1)!.fecha)}.`, h: `#sesion-${abiertas.at(-1)!.fecha}` });
  if (e.jugadores.length && !e.ejemplo && (!e.copia || Date.now() - Date.parse(e.copia) > 14 * 864e5)) pend.push({ t: 'Haz una copia de seguridad.', d: 'Tus datos solo están en este dispositivo.', h: '#copia' });
  const cuenta: [number, string, string][] = [[e.jugadores.length, e.jugadores.length === 1 ? 'ficha' : 'en la plantilla', 'equipo'], [todas(e).length, 'tareas dibujadas', 'tareas-base'], [e.sesiones.length, e.sesiones.length === 1 ? 'sesión' : 'sesiones', 'sesiones'], [e.partidos.length, e.partidos.length === 1 ? 'partido' : 'partidos', 'partidos'], [e.videos.length, e.videos.length === 1 ? 'análisis de vídeo' : 'análisis de vídeo', 'video'], [e.planes.length, e.planes.length === 1 ? 'plan de partido' : 'planes de partido', 'planes']];
  return <div className="pila g"><section className="portada"><div className="pila"><p>{enTexto(hoy).replace(/^./, (x) => x.toUpperCase())}{md(e, hoy) ? `, ${md(e, hoy)}` : ''}. {q.nombre}</p>
      <h1>{s ? s.objetivo : dia.tipo === 'partido' ? `Hoy se juega${(par?.rival ?? q.rival) ? ` contra ${par?.rival ?? q.rival}` : ''}` : dia.tipo === 'entreno' ? `Hoy toca: ${dia.foco.toLowerCase()}` : 'Hoy no hay entrenamiento'}</h1>
      <p>{s ? `A las ${s.hora}. ${suma(s.bloques)} minutos y ${disp} disponibles.` : prox ? `El próximo es el ${enTexto(prox.fecha)}: ${(e.sesiones.find((x) => x.fecha === prox.fecha)?.objetivo ?? prox.foco).toLowerCase()}.` : 'Elige tus días de entreno en Mi equipo.'}</p>
      <div className="fila">{par?.fecha === hoy && <a className="b si" href={'#partido-' + par.id}>Ir al partido</a>}{s && !s.hecha && <a className="b si" href="#campo" onClick={() => alCampo(s.id)}>{e.campo?.sesionId === s.id ? 'Seguir la sesión' : 'Empezar la sesión'}</a>}{s ? <a className="b" href={`#sesion-${hoy}`}>Ver la sesión</a> : <a className={'b' + (par?.fecha === hoy ? '' : ' si')} href={`#sesion-${hoy}`} onClick={() => crearSesion(hoy)}>Montar la sesión de hoy</a>}</div></div>
      <Escudo t={120} /></section>
    <nav className="accesos" aria-label="Empezar por">{([['creador', 'Crear tareas', 'Pídelas con tus palabras y sal con ellas dibujadas'], ['semana', 'Preparar la semana', 'Qué toca cada día y por qué'], ['planes', 'Plan de partido', 'Objetivos, charla y presentación'], ['video', 'Analizar un vídeo', 'Tu equipo o el rival, con informe']] as const).map(([h, t, d]) => <a key={h} href={'#' + h} className="tarj"><Icono n={h} /><strong>{t}</strong><span className="suave">{d}</span></a>)}</nav>
    <section className="tarj"><div className="fila entre"><h2>Esta semana</h2><a href="#semana">Ver y preparar</a></div><div className="sem">{sem.map((d) => { const x = e.sesiones.find((y) => y.fecha === d.fecha), p = e.partidos.find((y) => y.fecha === d.fecha); return <a key={d.fecha} className={`dia ${d.tipo}${d.fecha === hoy ? ' hoy' : ''}`} href={p ? '#partido-' + p.id : d.tipo === 'partido' ? '#partidos' : d.tipo === 'entreno' ? '#sesion-' + d.fecha : '#semana'} aria-label={`${DIAS[d.dia]}: ${x?.objetivo ?? (p?.rival ? `partido contra ${p.rival}` : d.foco)}`}><b>{DIAS[d.dia].slice(0, 3)} {+d.fecha.slice(8)}</b><span>{x?.objetivo ?? (p?.rival ? `Contra ${p.rival}` : d.foco)}</span><i><u style={{ width: d.carga + '%' }} /></i></a>; })}</div></section>
    <div className="cols"><section className="pila g"><div className="tarj"><h2>Antes de salir al campo</h2>{pend.length ? pend.map((p) => <a key={p.t} className="lin enlin" href={p.h}><strong>{p.t}</strong> {p.d}</a>) : <p className="lin">Todo en orden.</p>}</div>
        {!!hablar.length && <div className="tarj"><div className="fila entre"><h2>Con quién hablar hoy</h2><a href="#seguimiento">Ver todos</a></div>{hablar.map((x) => <a key={x.j.id + x.tema} className="lin enlin" href={'#seguimiento-' + x.j.id}><strong>{x.j.nombre || `Dorsal ${x.j.dorsal}`}.</strong> {x.t}</a>)}</div>}
        {!!prio.length && <div className="tarj"><h2>Prioridades de la semana</h2><ol>{prio.map((x) => <li key={x}>{x}</li>)}</ol></div>}</section>
      <aside className="pila g">{f && <section className="caja osc pila"><p className="suave">{dia.tipo === 'partido' ? 'Para antes del partido' : 'Para cuando lleguen'}</p><p className="frase">{conNombre(f.t)}</p><div className="fila"><button className="b si p" onClick={() => cambiar((x) => ({ ...x, usadas: { ...x.usadas, [f.id]: new Date().toISOString() } }))}>Ya la he dicho</button><a className="b p" href="#comunicar">Más frases</a></div></section>}
        <section className="tarj"><h2>Tu trabajo</h2><div className="cuenta">{cuenta.map(([n, t, h]) => <a key={h} href={'#' + h}><strong>{n}</strong><span>{t}</span></a>)}</div></section>
        <section className="tarj pila"><h2>Equipo</h2><p>{q.nombre}{q.club ? `, ${q.club}` : ''}. {CATEGORIAS.find((c) => c.id === q.categoria)!.t}, {q.genero ?? 'jugadores'}. {q.modalidad ?? 'F11'}{q.sistema ? `, ${q.sistema}` : ''}.</p><p className="suave">{e.principios.length ? `${e.principios.length} principios de juego marcados.` : 'Sin principios de juego marcados.'}</p><div><a className="b p" href="#equipo-mio">Editar</a></div></section>
        <section className="tarj pila"><h2>Inteligencia artificial</h2><p>{listo ? <><span className="punto bien" />Conectada: {nombre}.</> : <><span className="punto" style={{ background: '#8a9a92' }} />Sin conectar. El banco, las comprobaciones y las propuestas por reglas funcionan igual.</>}</p><div><a className="b p" href="#motores">{listo ? 'Ver conexión' : 'Conectar IA'}</a></div></section>
        <section className="tarj pila"><h2>Mi curso</h2>{e.curso.empezado ? <><p>{String(cur.hechas).replace('.', ',')} de {cur.meta} horas.</p><div className="progreso"><i style={{ width: `${cur.meta ? Math.min(100, cur.hechas / cur.meta * 100) : 0}%` }} /></div></> : <p>Horas, prácticas, proyecto y repaso.</p>}<div><a className="b p" href="#curso">{e.curso.empezado ? 'Abrir' : 'Empezar'}</a></div></section>
        {!enVista && !matchMedia('(display-mode: standalone)').matches && !(navigator as any).standalone && <section className="tarj pila"><p><strong>Instálala en este dispositivo</strong> y funcionará sin cobertura.</p><div><a className="b p" href="#instalar">Cómo se instala</a></div></section>}
        {e.ejemplo && <section className="caja amar pila"><p><strong>Estás viendo un equipo de ejemplo.</strong></p><div><a className="b p" href="#equipo-mio">Poner mi equipo</a></div></section>}</aside></div></div>;
}
