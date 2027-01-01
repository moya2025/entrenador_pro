import { useEstado } from '../almacen';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { leerDato } from '../almacen';

/** Verdadero cuando la aplicación se ve dentro de otra página, donde imprimir, dictar o llamar a la IA está bloqueado. */
export const enVista = (() => { try { return window.self !== window.top; } catch { return true; } })();

export function Pestanas<T extends string>({ xs, v, pon }: { xs: Record<T, string>; v: T; pon: (t: T) => void }) {
  return <div className="pest noimp" role="group">{(Object.keys(xs) as T[]).map((k) => <button key={k} className={'b p' + (v === k ? ' on' : '')} aria-pressed={v === k} onClick={() => pon(k)}>{xs[k]}</button>)}</div>;
}

export function Hoja({ cierra, children, titulo, ancha }: { cierra: () => void; children: ReactNode; titulo: string; ancha?: boolean }) {
  const r = useRef<HTMLDialogElement>(null);
  useEffect(() => { r.current?.showModal(); }, []);
  return <dialog ref={r} className={ancha ? 'ancha' : undefined} aria-label={titulo} onClose={cierra} onClick={(e) => { if (e.target === r.current) r.current?.close(); }}>
    <div className="dlg"><div className="fila entre"><h2>{titulo}</h2><button className="b p" onClick={() => r.current?.close()}>Cerrar</button></div>{children}</div>
  </dialog>;
}

export async function copiar(t: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(t); return true; } catch {
    const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* sin permiso */ } a.remove(); return ok;
  }
}
export function Copiar({ t, r = 'Copiar', c = 'b p' }: { t: string; r?: string; c?: string }) {
  const [e, pon] = useState('');
  return <button className={c} onClick={async () => { pon((await copiar(t)) ? 'Copiado' : 'No se ha podido copiar'); setTimeout(() => pon(''), 1800); }}>{e || r}</button>;
}

/** Dictado del propio dispositivo, si existe. */
export function Dictar({ alOir, una, r: rot = 'Dictar', c = 'b' }: { alOir: (t: string) => void; una?: boolean; r?: string; c?: string }) {
  const [oye, pon] = useState(false); const r = useRef<any>(null);
  const cl = useRef<any>(null), [cta, hayCta] = useState(false), oir = useRef(alOir); oir.current = alOir; const sola = useRef(una); sola.current = una;
  useEffect(() => { if (!enVista) return; let vivo = true; (window as any).claude?.use('dictation').then((d: any) => { if (!d || !vivo) return; cl.current = d; d.onFinal(({ text }: { text: string }) => { if (!vivo || !text.trim()) return; if (sola.current) d.stop(); oir.current(text.trim()); }); d.onState(({ state }: { state: string }) => vivo && pon(state === 'listening')); hayCta(true); }).catch(() => { /* sin dictado */ }); return () => { vivo = false; }; }, []);
  if (cta) return <button type="button" className={c + (oye ? ' on' : '')} onClick={() => { if (oye) cl.current.stop(); else cl.current.start().catch(() => { /* sin permiso */ }); }}>{oye ? (una ? 'Te escucho…' : 'Parar') : rot}</button>;
  const R = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
  useEffect(() => () => r.current?.abort?.(), []);
  if (!R || enVista) return null;
  return <button type="button" className={c + (oye ? ' on' : '')} onClick={() => {
    if (oye) { r.current?.stop(); return; }
    const x = new R(); r.current = x; x.lang = 'es-ES'; x.continuous = !una;
    x.onresult = (e: any) => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) alOir(e.results[i][0].transcript.trim()); };
    x.onend = () => pon(false); x.onerror = () => pon(false); x.start(); pon(true);
  }}>{oye ? (una ? 'Te escucho…' : 'Parar') : rot}</button>;
}

export function Marca({ ok }: { ok: boolean }) {
  return <svg viewBox="0 0 24 24" width="24" height="24" role="img" aria-label={ok ? 'Correcto' : 'Revisar'}><circle cx="12" cy="12" r="11" fill={ok ? '#0e6b4a' : '#c2410c'} /><path d={ok ? 'M7 12.5l3.4 3.4L17 9' : 'M12 6.5v7M12 17.3v.2'} fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
export const Enlaces = ({ xs }: { xs: { t: string; u: string }[] }) => xs.length ? <p className="nota">Fuente: {xs.map((f, i) => <span key={f.u}>{i ? ' · ' : ''}<a href={f.u} target="_blank" rel="noreferrer">{f.t}</a></span>)}</p> : null;

/** Comparte o descarga un archivo, según lo que permita el dispositivo. */
export async function guardarArchivo(b: Blob, nombre: string): Promise<boolean> {
  const f = new File([b], nombre.replace(/[^\p{L}\d ._-]/gu, '').trim() || 'archivo', { type: b.type });
  if (enVista) { const no = () => { dispatchEvent(new CustomEvent('aviso', { detail: 'No se ha guardado el archivo' })); return false; }; try { const d = await (window as any).claude?.use('downloads'); if (!d) return no(); await d.save({ filename: f.name, data: b }); return true; } catch { return no(); } }
  // En el ordenador se descarga; en móvil y tablet, el menú de compartir es la única forma cómoda.
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f] }); return true; } catch (x) { if ((x as Error).name === 'AbortError') return false; }
  const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 8000); return true;
}
/** Mantiene la pantalla encendida mientras haga falta. */
export function usarDespierta(on: boolean) {
  useEffect(() => { if (!on) return; let w: any, vivo = true; const pide = async () => { try { w = await (navigator as any).wakeLock?.request('screen'); if (!vivo) w?.release(); } catch { /* no disponible */ } }; pide(); const v = () => { if (document.visibilityState === 'visible') pide(); }; document.addEventListener('visibilitychange', v); return () => { vivo = false; w?.release?.(); document.removeEventListener('visibilitychange', v); }; }, [on]);
}
/** Imagen guardada en el dispositivo. */
export function Imagen({ id, alt }: { id: string; alt: string }) {
  const [u, pon] = useState(''); useEffect(() => { let v = '', vivo = true; leerDato<Blob>('imagenes', id).then((b) => { if (b && vivo) { v = URL.createObjectURL(b); pon(v); } else if (vivo) pon('no'); }).catch(() => pon('no')); return () => { vivo = false; if (v) URL.revokeObjectURL(v); }; }, [id]);
  return u === 'no' ? <p className="nota caja">Esta imagen está en otro dispositivo.</p> : u ? <img src={u} alt={alt} style={{ width: '100%', borderRadius: 10, display: 'block' }} /> : <div className="caja" style={{ aspectRatio: '16/9' }} />;
}

/** Imprime o guarda en PDF. Dentro de Claude, donde no se puede imprimir, guarda la hoja como página. */
export function Imprimir({ r = 'Imprimir o PDF', c = 'b p', nombre = 'hoja', sel = '.hoja-imp' }: { r?: string; c?: string; nombre?: string; sel?: string }) {
  return <button className={c} onClick={() => { if (!enVista) { print(); return; } const m = (document.querySelector(sel) ?? document.querySelector('main'))!.cloneNode(true) as HTMLElement; m.querySelectorAll('.noimp,button,select').forEach((x) => x.remove()); m.querySelectorAll('.solo-imp').forEach((x) => x.classList.remove('solo-imp')); const css = [...document.styleSheets].map((h) => { try { return [...h.cssRules].filter((x) => !(x instanceof CSSFontFaceRule)).map((x) => x.cssText).join(''); } catch { return ''; } }).join(''), v = document.documentElement.getAttribute('style') ?? ''; guardarArchivo(new Blob([`<!doctype html><html lang="es" style="${v}"><meta charset="utf-8"><title>${nombre.replace(/[<&]/g, '')}</title><style>${css} body{padding:24px;font-family:Arial,sans-serif}</style>${m.outerHTML}</html>`], { type: 'text/html' }), `${nombre}.html`); }}>{r}</button>;
}

export function Escudo({ t = 44 }: { t?: number }) { const q = useEstado((e) => e.equipo), st = t ? { width: t, height: t } : undefined; return q.escudo ? <img className="escudo" src={q.escudo} alt={`Escudo de ${q.club || q.nombre}`} style={st} /> : <svg className="escudo" viewBox="0 0 48 54" style={st} aria-hidden="true"><path d="M4 4h40v24c0 12-9 19-20 23C13 47 4 40 4 28z" fill="var(--dos)" /><path d="M24 4v47C13 47 4 40 4 28V4z" fill="var(--sobre-dos)" opacity=".13" /><text x="24" y="33" textAnchor="middle" fontSize="19" fontWeight="800" fill="var(--sobre-dos)">{(q.club || q.nombre).split(/\s+/).filter((x) => x.length > 2 || /^[A-Z]{2}$/.test(x)).slice(0, 2).map((x) => x[0]).join('').toUpperCase() || 'EP'}</text></svg>; }
const TRAZOS: Record<string, string> = { agenda: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8.5 15l2.2 2.2 4.8-4.8', liga: 'M7 4h10v5a5 5 0 0 1-10 0zM7 5H4c0 3 1 5 3.5 5.5M17 5h3c0 3-1 5-3.5 5.5M12 14v4M8 20h8', chat: 'M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5', conocer: 'M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 21c0-5 3-7 7-7M14 17l2.5 2.5L21 14', gestiones: 'M5 4h14v17H5zM8 9l1.5 1.5L12 8M14 9h3M8 15l1.5 1.5L12 14M14 15h3', programa: 'M4 20V14h4v6M10 20V9h4v11M16 20V4h4v16', material: 'M12 3l5 15H7zM5 21h14M9 12h6', revision: 'M20 12a8 8 0 1 1-3-6.2M20 3v4h-4M8.5 12l2.5 2.5 4.5-5', inicio: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', equipo: 'M8 4L3 7l2 4 2-1v10h10V10l2 1 2-4-5-3c-1 2-7 2-8 0z', seguimiento: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-4 2.5-6 6-6s6 2 6 6M16 8h5M16 12h5M18 16h3', comunicar: 'M4 5h16v11H10l-5 4v-4H4z', semana: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h3M13 14h3M8 17h3', sesiones: 'M6 4h12v17H6zM9 3h6v3H9zM9 11h6M9 15h6', creador: 'M4 5h16v10H9l-5 4zM12 7.5v5M9.5 10h5', disenador: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', 'tareas-base': 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', porteros: 'M3 19V6h18v13M7 19v-9h10v9M10 10v9M14 10v9', jugadas: 'M3 5h18v14H3zM12 5v14M3 9h3v6H3M21 9h-3v6h3', partidos: 'M7 4h10v5a5 5 0 0 1-10 0zM7 5H4c0 4 1 5 3 5M17 5h3c0 4-1 5-3 5M12 14v4M8 20h8', planes: 'M5 3h14v18H5zM9 8a1.5 1.5 0 1 0 0 .1M15 16l-3-5 3-2M9 17h2', video: 'M3 6h12v12H3zM15 10l6-3v10l-6-3', informes: 'M5 20V9M10 20V4M15 20v-8M20 20V7', curso: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5', biblioteca: 'M4 4h6v16H4zM10 4h5v16h-5zM16 5l4-1 1 15-4 1z', asistente: 'M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z', avisos: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4', motores: 'M8 8h8v8H8zM10 4v4M14 4v4M10 16v4M14 16v4M4 10h4M4 14h4M16 10h4M16 14h4', conexion: 'M4 8h13l-3-3M20 16H7l3 3', copia: 'M12 3v11M8 10l4 4 4-4M4 17v3h16v-3', instalar: 'M7 3h10v18H7zM11 18h2', menu: 'M4 7h16M4 12h16M4 17h16' };
export const Icono = ({ n }: { n: string }) => <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d={TRAZOS[n] ?? TRAZOS.menu} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" /></svg>;
