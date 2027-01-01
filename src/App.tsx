import { useEffect, useState, type ReactNode } from 'react';
import { abrirEquipo, cambiar, fallaGuardado, otrosEquipos, useEstado, ver, volverAtras } from './almacen';
import { avisos } from './avisos';
import { Escudo, Icono } from './componentes/ui';
import { estadoEjemplo } from './ejemplo';
import { usarIA } from './ia/conexion';
import { Agenda } from './pantallas/Agenda';
import { Asistente } from './pantallas/Asistente';
import { Avisos, Conexion } from './pantallas/Avisos';
import { Biblioteca } from './pantallas/Biblioteca';
import { Campo } from './pantallas/Campo';
import { Companero } from './pantallas/Companero';
import { Chat } from './pantallas/Chat';
import { Comunicar } from './pantallas/Comunicar';
import { Conocer } from './pantallas/Conocer';
import { Creador } from './pantallas/Creador';
import { Curso } from './pantallas/Curso';
import { Banco, EditarTarea, fechaValida, Sesiones, VerSesion } from './pantallas/Entrenar';
import { Equipo } from './pantallas/Equipo';
import { Gestiones, Revision } from './pantallas/Gestiones';
import { Informe } from './pantallas/Informe';
import { Informes } from './pantallas/Informes';
import { Inicio } from './pantallas/Inicio';
import { EditarJugada, Jugadas } from './pantallas/Jugadas';
import { PantallaLiga } from './pantallas/Liga';
import { Motores } from './pantallas/Motores';
import { Partidos, VerPartido } from './pantallas/Partidos';
import { Planes, VerPlan } from './pantallas/Planes';
import { Material, Programa } from './pantallas/Programa';
import { Seguimiento, VerPersona } from './pantallas/Seguimiento';
import { Semana } from './pantallas/Semana';
import { Videos, VerVideo } from './pantallas/Video';
import { equipoPreparado, ponerPreparado } from './preparado';
import { iso } from './reglas';
import { usarTema } from './tema';

const MENU: [string, [string, string][]][] = [['', [['inicio', 'Inicio'], ['agenda', 'Mi agenda']]], ['Tu gente', [['equipo', 'Mi equipo y modelo'], ['conocer', 'Conocer y alinear'], ['seguimiento', 'Seguimiento'], ['chat', 'Chat del equipo'], ['comunicar', 'Comunicar'], ['gestiones', 'Gestiones']]], ['Entrenar', [['semana', 'Semana'], ['sesiones', 'Sesiones'], ['programa', 'Programa de arranque'], ['material', 'Material e ideas'], ['creador', 'Creador de tareas'], ['disenador', 'Diseñador y pizarra'], ['tareas-base', 'Tareas base'], ['porteros', 'Porteros'], ['jugadas', 'Jugadas en 3D']]], ['Competir', [['partidos', 'Partidos y minutos'], ['liga', 'Liga'], ['planes', 'Plan de partido'], ['video', 'Análisis de vídeo'], ['informes', 'Informes'], ['revision', 'Revisión semanal']]], ['Aprender', [['curso', 'Mi curso UEFA'], ['biblioteca', 'Biblioteca'], ['asistente', 'Asistente']]], ['La aplicación', [['avisos', 'Avisos y calendario'], ['motores', 'Conectar IA'], ['conexion', 'Correo y dispositivos'], ['instalar', 'Instalar']]]];
const BARRA: [string, string][] = [['inicio', 'Inicio'], ['semana', 'Semana'], ['creador', 'Tareas'], ['partidos', 'Partidos']];
const lee = () => decodeURIComponent(location.hash.slice(1)) || 'inicio';
/** A qué apartado del menú pertenece cada dirección. */
function seccion(r: string): string { const p: [string, string][] = [['tarea-', 'disenador'], ['sesion-', 'sesiones'], ['liga', 'liga'], ['jugada', 'jugadas'], ['partido', 'partidos'], ['plan', 'planes'], ['video', 'video'], ['informe', 'informes'], ['equipo', 'equipo'], ['ficha-', 'equipo'], ['seguimiento', 'seguimiento'], ['biblioteca', 'biblioteca']]; if (r === 'tareas-base') return r; if (r === 'copia') return 'equipo'; if (r === 'mensajes' || r === 'charlas') return 'comunicar'; if (r === 'propuestas') return 'asistente'; return p.find(([k]) => r.startsWith(k))?.[1] ?? r; }
const R: Record<string, () => ReactNode> = { inicio: () => <Inicio />, agenda: () => <Agenda />, equipo: () => <Equipo key="g" />, 'equipo-mio': () => <Equipo key="m" v="mio" />, 'equipo-modelo': () => <Equipo key="mo" v="modelo" />, equipos: () => <Equipo key="e" v="equipos" />, copia: () => <Equipo key="c" v="copia" />, seguimiento: () => <Seguimiento />, comunicar: () => <Comunicar key="c" />, mensajes: () => <Comunicar key="m" v="mensajes" />, charlas: () => <Comunicar key="ch" v="charlas" />, semana: () => <Semana />, conocer: () => <Conocer />, gestiones: () => <Gestiones />, revision: () => <Revision />, programa: () => <Programa />, material: () => <Material />, 'biblioteca-juego': () => <Biblioteca key="j" v="jue" />, sesiones: () => <Sesiones />, entrenar: () => <Sesiones />, creador: () => <Creador />, disenador: () => <Banco key="d" modo="mias" />, 'tareas-base': () => <Banco key="b" modo="base" />, porteros: () => <Banco key="p" modo="porteros" />, jugadas: () => <Jugadas />, liga: () => <PantallaLiga key="l" />, 'liga-rival': () => <PantallaLiga key="r" v="rival" />, chat: () => <Chat />, partidos: () => <Partidos key="l" />, 'partidos-minutos': () => <Partidos key="m" v="minutos" />, planes: () => <Planes />, video: () => <Videos />, informes: () => <Informes />, curso: () => <Curso />, biblioteca: () => <Biblioteca key="b" />, 'biblioteca-fuentes': () => <Biblioteca key="f" v="apr" />, asistente: () => <Asistente key="a" />, propuestas: () => <Asistente key="p" v="propuestas" />, avisos: () => <Avisos />, motores: () => <Motores />, conexion: () => <Conexion />, instalar: () => <Instalar /> };
const CON: [string, (id: string) => ReactNode][] = [['tarea-', (i) => <EditarTarea key={i} id={i} />], ['sesion-', (i) => (fechaValida(i) ? <VerSesion key={i} fecha={i} /> : <Sesiones />)], ['jugada-', (i) => <EditarJugada key="j" id={i} />], ['partido-', (i) => <VerPartido key={i} id={i} />], ['plan-', (i) => <VerPlan key={i} id={i} />], ['informe-', (i) => <Informe key={i} id={i} />], ['ficha-', (i) => <Equipo key={i} ficha={i} />], ['seguimiento-', (i) => <VerPersona key={i} id={i} />], ['video-', (i) => <VerVideo key={i} id={i.split('/')[0]} v={i.endsWith('/informe') ? 'informe' : undefined} />]];

export function App() {
  const [r, ir] = useState(lee()), { listo: ia, nombre } = usarIA(), listo = useEstado((e) => e.listo), equipo = useEstado((e) => e.equipo), campo = useEstado((e) => e.campo), partidos = useEstado((e) => e.partidos), letra = useEstado((e) => e.ajustes.texto), idEq = useEstado((e) => e.id), prop = useEstado((e) => e.propuestas).filter((p) => p.estado === 'pendiente').length;
  const [av, avisa] = useState<{ t: string; deshacer?: boolean } | null>(null), [ab, abre] = useState(false), [, pinta] = useState(0); usarTema();
  useEffect(() => { const h = () => { ir(lee()); abre(false); scrollTo(0, 0); }; addEventListener('hashchange', h); return () => removeEventListener('hashchange', h); }, []);
  useEffect(() => { const t = setInterval(() => pinta((n) => n + 1), 60000); return () => clearInterval(t); }, []);
  useEffect(() => { let t = 0; const a = (e: Event) => { const d = (e as CustomEvent).detail; avisa(typeof d === 'string' ? { t: d } : d); clearTimeout(t); t = window.setTimeout(() => avisa(null), 7000); }; addEventListener('aviso', a); return () => removeEventListener('aviso', a); }, []);
  // Con la aplicación abierta, avisa una hora antes de cada cita.
  useEffect(() => { const dichos = new Set<string>(), va = () => { if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return; const d = new Date(), h = iso(d); for (const x of avisos(ver(), h, 0)) { if (!x.hora || dichos.has(x.id)) continue; const [a, b] = x.hora.split(':').map(Number), falta = a * 60 + b - d.getHours() * 60 - d.getMinutes(); if (falta > 0 && falta <= 60) { dichos.add(x.id); navigator.serviceWorker?.ready.then((q) => q.showNotification(x.t, { body: `A las ${x.hora}`, icon: './icono-192.png', tag: x.id })).catch(() => { /* sin notificaciones */ }); } } }; va(); const t = setInterval(va, 60000); return () => clearInterval(t); }, []);
  useEffect(() => { document.documentElement.classList.toggle('grande', letra === 'grande'); }, [letra]);
  useEffect(() => { if (!ab) return; const t = (e: KeyboardEvent) => { if (e.key === 'Escape') abre(false); }; addEventListener('keydown', t); return () => removeEventListener('keydown', t); }, [ab]);
  if (!listo) return <Bienvenida />;
  if (r === 'campo') return <><Campo /><Companero r={r} /></>;
  const sec = seccion(r), vivo = partidos.find((x) => x.estado === 'juego' || x.estado === 'pausa'), otros = otrosEquipos(), c = CON.find(([k]) => r.startsWith(k));
  return <div className="marco">
    {ab && <div className="velo" onClick={() => abre(false)} />}
    <nav id="menu" className={'lado' + (ab ? ' abierto' : '')} aria-label="Principal"><a className="casa" href="#inicio"><Escudo t={46} /><span><strong>Entrenador Pro</strong><small>{equipo.nombre}</small></span></a>
      {!!otros.length && <label className="cual"><span className="oculto">Cambiar de equipo</span><select value={idEq} onChange={async (x) => { if (await abrirEquipo(x.target.value)) { location.hash = 'inicio'; abre(false); } }}><option value={idEq}>{equipo.nombre}</option>{otros.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}</select></label>}
      {MENU.map(([g, xs]) => <div key={g} className="grupo">{g && <h2>{g}</h2>}{xs.map(([h, t]) => <a key={h} href={'#' + h} aria-current={sec === h ? 'page' : undefined} onClick={() => abre(false)}><Icono n={h} />{t}{h === 'asistente' && prop ? <b aria-label={`${prop} propuestas pendientes`}>{prop}</b> : null}</a>)}</div>)}
      <p className="pie-l"><span className={'punto ' + (ia ? 'bien' : '')} style={ia ? undefined : { background: '#8a9a92' }} />{ia ? nombre : 'Sin IA: funciona con reglas'}</p></nav>
    <div className="lienzo"><header className="tira-m"><button className="b p" aria-expanded={ab} aria-controls="menu" onClick={() => abre(!ab)}><Icono n="menu" /><span className="oculto">Menú</span></button><a href="#inicio">{equipo.nombre}</a><a className="b p asis-b" href="#asistente">Asistente{prop ? <b>{prop}</b> : null}</a></header>
      {campo && <div className="franja"><div className="fila entre"><strong>Tienes una sesión en marcha.</strong><a className="b p" href="#campo">Volver al campo</a></div></div>}
      {vivo && r !== 'partido-' + vivo.id && <div className="franja"><div className="fila entre"><strong>Hay un partido en marcha.</strong><a className="b p" href={'#partido-' + vivo.id}>Volver al partido</a></div></div>}
      {fallaGuardado && <div className="franja"><div><strong>No se están guardando los cambios en este dispositivo.</strong> Haz una copia en Mi equipo antes de cerrar.</div></div>}
      <main>{R[r]?.() ?? (c ? c[1](r.slice(c[0].length)) : <Inicio />)}</main></div>
    <nav className="barra" aria-label="Accesos">{BARRA.map(([h, t]) => <a key={h} href={'#' + h} aria-current={sec === h ? 'page' : undefined}><Icono n={h} />{t}</a>)}<button aria-expanded={ab} aria-controls="menu" onClick={() => abre(!ab)}><Icono n="menu" />Menú</button></nav>
    {r !== 'asistente' && <Companero r={r} />}
    {av && <div className="tostada" role="status"><span>{av.t}</span>{av.deshacer && <button onClick={() => { volverAtras(); avisa(null); }}>Deshacer</button>}</div>}
  </div>;
}

function Bienvenida() {
  const pre = equipoPreparado(); if (pre) return <main className="bienvenida con-foto" style={{ background: pre.equipo.uno }}>{pre.equipo.fotos?.aficion && <img className="fondo-p" src={pre.equipo.fotos.aficion} alt="" />}<div className="pila g"><img src={pre.equipo.escudo} alt="" width={120} height={120} style={{ objectFit: 'contain' }} /><h1>{pre.equipo.nombre}, preparado</h1><p>{pre.sesiones.length} sesiones montadas, el calendario, el material y tus primeras gestiones. Todo se puede cambiar.</p><div className="fila"><button className="b si" onClick={() => { ponerPreparado(); location.hash = 'inicio'; }}>Abrir mi equipo</button></div></div></main>;
  return <main className="bienvenida"><div className="pila g"><Escudo t={76} /><h1>Tu cuerpo técnico, en la tablet</h1><p>Prepara la semana, dirige la sesión en el campo, sigue a cada jugador y encuentra las palabras para cada momento. Funciona sin conexión y tus datos no salen del dispositivo.</p>
    <div className="fila"><button className="b si" onClick={() => { cambiar((e) => ({ ...e, listo: true })); location.hash = 'equipo-mio'; }}>Empezar con mi equipo</button><button className="b" onClick={() => { cambiar((e) => ({ ...estadoEjemplo(), ia: e.ia })); location.hash = 'inicio'; }}>Ver un equipo de ejemplo</button></div><p className="nota">¿Vienes de otro dispositivo? Empieza con tu equipo y recupera la copia en Mi equipo.</p></div></main>;
}
const Instalar = () => <><header className="titulo"><div><h1>Instalar en tu dispositivo</h1><p>No hace falta tienda ni archivo. Se abre desde un icono y funciona sin cobertura.</p></div></header><div className="rej ancha"><div className="tarj pila"><h2>iPhone o iPad</h2><p>En Safari, pulsa Compartir y «Añadir a pantalla de inicio».</p></div><div className="tarj pila"><h2>Android</h2><p>En Chrome, abre el menú y pulsa «Instalar aplicación» o «Añadir a pantalla de inicio».</p></div><div className="tarj pila"><h2>Ordenador</h2><p>En Chrome o Edge, pulsa el icono de instalar de la barra de direcciones.</p></div></div><p style={{ marginTop: 18 }}>Ábrela una vez con conexión. Después funciona sin ella.</p></>;
