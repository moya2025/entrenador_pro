import { useEffect, useState } from 'react';
import { cambiar, fallaGuardado, useEstado, ver, volverAtras } from './almacen';

import { estadoEjemplo } from './ejemplo';
import { Biblioteca } from './pantallas/Biblioteca';
import { Campo } from './pantallas/Campo';
import { Comunicar } from './pantallas/Comunicar';
import { EditarTarea, Entrenar, fechaValida } from './pantallas/Entrenar';
import { Equipo } from './pantallas/Equipo';
import { Hoy } from './pantallas/Hoy';
import { Motores } from './pantallas/Motores';
import { Asistente } from './pantallas/Asistente';
import { EditarJugada, Jugadas } from './pantallas/Jugadas';
import { DIAS, iso } from './reglas';
import { semanaDe } from './partidos';
import { Avisos, Conexion } from './pantallas/Avisos';
import { Curso } from './pantallas/Curso';
import { Informe } from './pantallas/Informe';
import { Partidos, VerPartido } from './pantallas/Partidos';
import { Videos, VerVideo } from './pantallas/Video';
import { avisos } from './avisos';

const I = { hoy: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', entrenar: 'M5 20L12 4l7 16zM8.5 12h7M6.8 16h10.4', jugadas: 'M3 5h18v14H3zM12 5v14M3 9h3v6H3M21 9h-3v6h3', comunicar: 'M4 5h16v11H10l-5 4v-4H4z', partidos: 'M7 4h10v5a5 5 0 0 1-10 0zM7 5H4c0 4 1 5 3 5M17 5h3c0 4-1 5-3 5M12 14v4M8 20h8', equipo: 'M8 4L3 7l2 4 2-1v10h10V10l2 1 2-4-5-3c-1 2-7 2-8 0z', mas: 'M4 7h16M4 12h16M4 17h16' };
const RUTAS: [keyof typeof I, string][] = [['hoy', 'Hoy'], ['entrenar', 'Entrenar'], ['jugadas', 'Jugadas'], ['partidos', 'Partidos'], ['equipo', 'Equipo'], ['comunicar', 'Comunicar'], ['mas', 'Más']];
const ASIS = ['asistente', 'propuestas', 'motores'], MAS = ['equipo', 'comunicar', 'biblioteca', 'asistente', 'mas', 'instalar', 'curso', 'video', 'avisos', 'conexion'], MAS_ANCHO = MAS.filter((x) => !['equipo', 'comunicar', 'asistente'].includes(x));
const lee = () => decodeURIComponent(location.hash.slice(1)) || 'hoy';

export function App() {
  const [r, ir] = useState(lee()), listo = useEstado((e) => e.listo), equipo = useEstado((e) => e.equipo), sesiones = useEstado((e) => e.sesiones), campo = useEstado((e) => e.campo), partidos = useEstado((e) => e.partidos), letra = useEstado((e) => e.ajustes.texto), prop = useEstado((e) => e.propuestas).filter((p) => p.estado === 'pendiente').length;
  const [av, avisa] = useState<{ t: string; deshacer?: boolean } | null>(null), [, pinta] = useState(0);
  useEffect(() => { const h = () => { ir(lee()); scrollTo(0, 0); }; addEventListener('hashchange', h); return () => removeEventListener('hashchange', h); }, []);
  useEffect(() => { const t = setInterval(() => pinta((n) => n + 1), 60000); return () => clearInterval(t); }, []);
  useEffect(() => { let t = 0; const a = (e: Event) => { const d = (e as CustomEvent).detail; avisa(typeof d === 'string' ? { t: d } : d); clearTimeout(t); t = window.setTimeout(() => avisa(null), 7000); }; addEventListener('aviso', a); return () => removeEventListener('aviso', a); }, []);
  // Con la aplicación abierta, avisa una hora antes de cada cita.
  useEffect(() => { const dichos = new Set<string>(), va = () => { if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return; const d = new Date(), h = iso(d); for (const x of avisos(ver(), h, 0)) { if (!x.hora || dichos.has(x.id)) continue; const [a, b] = x.hora.split(':').map(Number), falta = a * 60 + b - d.getHours() * 60 - d.getMinutes(); if (falta > 0 && falta <= 60) { dichos.add(x.id); navigator.serviceWorker?.ready.then((q) => q.showNotification(x.t, { body: `A las ${x.hora}`, icon: './icono-192.png', tag: x.id })).catch(() => { /* sin notificaciones */ }); } } }; va(); const t = setInterval(va, 60000); return () => clearInterval(t); }, []);
  useEffect(() => { document.documentElement.classList.toggle('grande', letra === 'grande'); }, [letra]);
  if (!listo) return <Bienvenida />;
  if (r === 'campo') return <Campo />;
  const hoy = iso(new Date()), sem = semanaDe({ equipo, partidos }, new Date()), sec = r.startsWith('tarea-') || r.startsWith('sesion-') ? 'entrenar' : r.startsWith('jugada') ? 'jugadas' : r.startsWith('partido') ? 'partidos' : r.startsWith('video') ? 'video' : r.startsWith('mensajes') ? 'comunicar' : r.startsWith('informe-') || r.startsWith('equipo') || r === 'copia' ? 'equipo' : r.startsWith('biblioteca') ? 'biblioteca' : ASIS.includes(r) ? 'asistente' : r;
  const vivo = partidos.find((x) => x.estado === 'juego' || x.estado === 'pausa');
  const f = r.startsWith('sesion-') ? r.slice(7) : '';
  return <>
    <header className="cab"><div className="fila"><a className="marca" href="#hoy">Entrenador Pro</a><nav aria-label="Principal">{RUTAS.map(([h, t]) => <a key={h} href={'#' + h} aria-current={(h === 'mas' ? MAS_ANCHO.includes(sec) : sec === h) ? 'page' : undefined}>{t}</a>)}</nav>
      <a className={'asistente' + (sec === 'asistente' ? ' on' : '')} href="#asistente" aria-current={sec === 'asistente' ? 'page' : undefined}>Asistente{prop ? <b aria-label={`${prop} propuestas pendientes`}>{prop}</b> : null}</a></div>
      <div className="sem">{sem.map((d) => { const s = sesiones.find((x) => x.fecha === d.fecha); return <button key={d.fecha} className={'dia' + (d.fecha === hoy ? ' hoy' : '') + (d.tipo === 'partido' ? ' par' : '')} aria-label={`${DIAS[d.dia]}: ${s?.objetivo ?? d.foco}`} onClick={() => { const q = partidos.find((x) => x.fecha === d.fecha); location.hash = q ? 'partido-' + q.id : d.tipo === 'partido' ? 'partidos' : 'sesion-' + d.fecha; }}><b>{DIAS[d.dia].slice(0, 3)} <span>{+d.fecha.slice(8)}</span></b><span className="foco">{s?.objetivo ?? d.foco}</span><i><u style={{ width: d.carga + '%' }} /></i></button>; })}</div></header>
    {campo && <div className="franja"><div className="fila entre"><strong>Tienes una sesión en marcha.</strong><a className="b p" href="#campo">Volver al campo</a></div></div>}
    {vivo && r !== 'partido-' + vivo.id && <div className="franja"><div className="fila entre"><strong>Hay un partido en marcha.</strong><a className="b p" href={'#partido-' + vivo.id}>Volver al partido</a></div></div>}
    {fallaGuardado && <div className="franja"><div><strong>No se están guardando los cambios en este dispositivo.</strong> Haz una copia en Equipo antes de cerrar.</div></div>}
    <main>{r.startsWith('tarea-') ? <EditarTarea id={r.slice(6)} /> : f && fechaValida(f) ? <Entrenar key={f} fecha={f} /> : r === 'entrenar' ? <Entrenar key="t" /> : r === 'equipo' ? <Equipo key="g" /> : r === 'equipo-mio' ? <Equipo key="m" v="mio" /> : r === 'copia' ? <Equipo key="c" v="copia" /> : r === 'comunicar' ? <Comunicar key="c" /> : r === 'mensajes' ? <Comunicar key="m" v="mensajes" /> : r === 'partidos' ? <Partidos /> : r.startsWith('partido-') ? <VerPartido key={r} id={r.slice(8)} /> : r.startsWith('informe-') ? <Informe key={r} id={r.slice(8)} /> : r === 'curso' ? <Curso /> : r === 'video' ? <Videos /> : r.startsWith('video-') ? <VerVideo key={r} id={r.slice(6)} /> : r === 'avisos' ? <Avisos /> : r === 'conexion' ? <Conexion /> : r === 'equipo-modelo' ? <Equipo key="mo" v="modelo" /> : r === 'jugadas' ? <Jugadas /> : r.startsWith('jugada-') ? <EditarJugada key="j" id={r.slice(7)} /> : r === 'asistente' ? <Asistente key="a" /> : r === 'propuestas' ? <Asistente key="p" v="propuestas" /> : r === 'mas' ? <Mas prop={prop} /> : r === 'instalar' ? <Instalar /> : r === 'biblioteca' ? <Biblioteca key="b" /> : r === 'biblioteca-fuentes' ? <Biblioteca key="f" v="apr" /> : r === 'motores' ? <Motores /> : <Hoy />}</main>
    <nav className="barra" aria-label="Principal">{([...RUTAS.slice(0, 4), ['mas', 'Más']] as [keyof typeof I, string][]).map(([h, t]) => { const on = h === 'mas' ? MAS.includes(sec) : sec === h; return <a key={h} href={'#' + h} aria-current={on ? 'page' : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={I[h]} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" /></svg>{t}</a>; })}</nav>
    {av && <div className="tostada" role="status"><span>{av.t}</span>{av.deshacer && <button onClick={() => { volverAtras(); avisa(null); }}>Deshacer</button>}</div>}
  </>;
}

function Bienvenida() {
  return <><header className="cab" style={{ paddingBottom: 40 }}><div><span className="marca">Entrenador Pro</span></div></header><main className="pila g" style={{ maxWidth: 760 }}><h1>Tu cuerpo técnico, en la tablet</h1><p style={{ fontSize: 19 }}>Prepara la sesión, dirígela en el campo y encuentra las palabras para cada momento. Funciona sin conexión y tus datos no salen del dispositivo.</p>
    <div className="fila"><button className="b si" onClick={() => { cambiar((e) => ({ ...e, listo: true })); location.hash = 'equipo-mio'; }}>Empezar con mi equipo</button><button className="b" onClick={() => { cambiar(() => estadoEjemplo()); location.hash = 'hoy'; }}>Ver un equipo de ejemplo</button></div><p className="nota">¿Vienes de otro dispositivo? Empieza con tu equipo y recupera la copia en Equipo.</p></main></>;
}

const Instalar = () => <div className="pila" style={{ maxWidth: 720 }}><h1>Instalar en tu dispositivo</h1><p><strong>iPhone o iPad:</strong> en Safari, pulsa Compartir y «Añadir a pantalla de inicio».</p><p><strong>Android:</strong> en Chrome, abre el menú y pulsa «Instalar aplicación» o «Añadir a pantalla de inicio».</p><p><strong>Ordenador:</strong> en Chrome o Edge, pulsa el icono de instalar de la barra de direcciones.</p><p>Ábrela una vez con conexión. Después funciona sin ella.</p></div>;
function Mas({ prop }: { prop: number }) {
  const g: [string, [string, string, string][]][] = [['Tu trabajo', [['curso', 'Mi curso', 'Horas, prácticas, proyecto y repaso'], ['video', 'Vídeo', 'Graba, marca jugadas, dibuja y crea clips'], ['asistente', 'Asistente', prop ? `${prop === 1 ? 'Una propuesta espera' : `${prop} propuestas esperan`} tu decisión` : 'Pregunta o pide un cambio'], ['biblioteca', 'Biblioteca', 'Licencias, físico, psicología, juego y entrevistas'], ['biblioteca-fuentes', 'De dónde aprende', 'Fuentes del asistente y tus apuntes']]],
    ['Tu gente', [['equipo', 'Equipo', 'Jugadores, familias y días de entreno'], ['equipo-modelo', 'Nuestro modelo', 'Cómo queréis jugar'], ['comunicar', 'Comunicar', 'Frases, conversaciones y mensajes'], ['avisos', 'Avisos y calendario', 'Que no se te pase nada']]],
    ['La aplicación', [['conexion', 'Correo y dispositivos', 'Enviar correos y tener lo mismo en tablet y móvil'], ['motores', 'Elegir IA', 'Ollama, ChatGPT, Claude, Gemini, Grok y otros'], ['copia', 'Copia de seguridad', 'Guarda o recupera todo'], ['instalar', 'Instalar', 'Para usarla sin cobertura']]]];
  return <><h1>Más</h1><nav aria-label="Más" className="mas">{g.map(([t, xs]) => <section key={t}><h2>{t}</h2>{xs.map(([h, n, d]) => <a key={h} href={'#' + h} className="lin"><strong>{n}</strong><br /><span className="suave">{d}</span></a>)}</section>)}</nav></>;
}
