// Leer en voz alta. Dentro de Claude usa su voz; en la web, la del dispositivo.
import { useEffect, useState } from 'react';
import { enVista } from './componentes/ui';

type Tts = { speak: (t: string) => Promise<unknown>; stop: () => void; onState: (f: (s: { state: string }) => void) => void };
let cta: Tts | null = null, habla = false; const oyen = new Set<() => void>();
const pon = (h: boolean) => { habla = h; oyen.forEach((o) => o()); };
const propia = () => !enVista && typeof speechSynthesis !== 'undefined';
if (enVista) (globalThis as any).claude?.use('tts')?.then((t: Tts | null) => { if (!t) return; cta = t; t.onState(({ state }) => pon(state === 'speaking')); pon(false); }).catch(() => { /* sin voz */ });
/** Quita lo que no se lee bien y corta en una frase completa. */
export const paraLeer = (t: string) => { const x = t.replace(/^[-•]\s*/gm, '').replace(/^(\d+)\.\s/gm, '$1: ').replace(/[«»*_#`]/g, '').replace(/https?:\S+/g, '').replace(/\n+/g, '. ').replace(/([.:;!?])\s*\./g, '$1').trim(); if (x.length <= 900) return x; const c = x.slice(0, 900); return c.slice(0, Math.max(c.lastIndexOf('. '), 300) + 1); };
export const hayVoz = () => !!cta || propia();
export function callar() { try { if (cta) cta.stop(); else if (propia()) speechSynthesis.cancel(); } catch { /* nada que parar */ } pon(false); }
export async function decir(t: string): Promise<void> {
  const x = paraLeer(t); if (!x) return;
  if (cta) { try { await cta.speak(x); } catch { pon(false); } return; }
  if (!propia()) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(x), v = speechSynthesis.getVoices(); u.lang = 'es-ES'; u.voice = v.find((y) => y.lang === 'es-ES') ?? v.find((y) => y.lang.startsWith('es')) ?? null; u.onend = u.onerror = () => pon(false); pon(true); speechSynthesis.speak(u);
}
export function usarVoz() { const [, p] = useState(0); useEffect(() => { const f = () => p((n) => n + 1); oyen.add(f); return () => { oyen.delete(f); }; }, []); return { hay: hayVoz(), habla }; }
