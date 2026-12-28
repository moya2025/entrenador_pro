import { useEffect, useRef, useState, type ReactNode } from 'react';
import { leerDato } from '../almacen';

/** Verdadero cuando la aplicación se ve dentro de otra página, donde imprimir, dictar o llamar a la IA está bloqueado. */
export const enVista = (() => { try { return window.self !== window.top; } catch { return true; } })();

export function Pestanas<T extends string>({ xs, v, pon }: { xs: Record<T, string>; v: T; pon: (t: T) => void }) {
  return <div className="pest noimp" role="group">{(Object.keys(xs) as T[]).map((k) => <button key={k} className={'b p' + (v === k ? ' on' : '')} aria-pressed={v === k} onClick={() => pon(k)}>{xs[k]}</button>)}</div>;
}

export function Hoja({ cierra, children, titulo }: { cierra: () => void; children: ReactNode; titulo: string }) {
  const r = useRef<HTMLDialogElement>(null);
  useEffect(() => { r.current?.showModal(); }, []);
  return <dialog ref={r} aria-label={titulo} onClose={cierra} onClick={(e) => { if (e.target === r.current) r.current?.close(); }}>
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
export function Dictar({ alOir }: { alOir: (t: string) => void }) {
  const [oye, pon] = useState(false); const r = useRef<any>(null);
  const R = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
  useEffect(() => () => r.current?.abort?.(), []);
  if (!R || enVista) return null;
  return <button className={'b' + (oye ? ' on' : '')} onClick={() => {
    if (oye) { r.current?.stop(); return; }
    const x = new R(); r.current = x; x.lang = 'es-ES'; x.continuous = true;
    x.onresult = (e: any) => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) alOir(e.results[i][0].transcript.trim()); };
    x.onend = () => pon(false); x.onerror = () => pon(false); x.start(); pon(true);
  }}>{oye ? 'Parar' : 'Dictar'}</button>;
}

export function Marca({ ok }: { ok: boolean }) {
  return <svg viewBox="0 0 24 24" width="24" height="24" role="img" aria-label={ok ? 'Correcto' : 'Revisar'}><circle cx="12" cy="12" r="11" fill={ok ? '#0e6b4a' : '#c2410c'} /><path d={ok ? 'M7 12.5l3.4 3.4L17 9' : 'M12 6.5v7M12 17.3v.2'} fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
export const Enlaces = ({ xs }: { xs: { t: string; u: string }[] }) => xs.length ? <p className="nota">Fuente: {xs.map((f, i) => <span key={f.u}>{i ? ' · ' : ''}<a href={f.u} target="_blank" rel="noreferrer">{f.t}</a></span>)}</p> : null;

/** Comparte o descarga un archivo, según lo que permita el dispositivo. */
export async function guardarArchivo(b: Blob, nombre: string): Promise<boolean> {
  const f = new File([b], nombre.replace(/[^\p{L}\d ._-]/gu, '').trim() || 'archivo', { type: b.type });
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
