// Colores del club. Se corrigen solos para que el texto se lea.
import { useEffect } from 'react';
import { useEstado } from './almacen';
export const UNO = '#0e4d3a', DOS = '#ffc800';
export const TEMAS: [string, string, string][] = [['Césped', UNO, DOS], ['Marino y naranja', '#1b3f8f', '#ff7a1a'], ['Granate y cielo', '#7a1733', '#7cc4f0'], ['Rojo y blanco', '#b3121d', '#f3f3f3'], ['Morado y lima', '#4b2a86', '#c5e84a'], ['Negro y oro', '#1a1a1a', '#e0b13c']];
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (r: number[]) => '#' + r.map((x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, '0')).join('');
const luz = (h: string) => { const [r, g, b] = rgb(h).map((x) => { const v = x / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contraste = (a: string, b: string) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
export const mezcla = (a: string, b: string, k: number) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * k)); };
/** Oscurece lo justo hasta que el blanco se lea encima. */
export function oscurecer(h: string, min = 6): string { let c = /^#[\da-f]{6}$/i.test(h) ? h : UNO; for (let i = 0; i < 30 && contraste(c, '#ffffff') < min; i++) c = mezcla(c, '#000000', 0.08); return c; }
export const sobre = (h: string) => (contraste(h, '#12211b') >= contraste(h, '#ffffff') ? '#12211b' : '#ffffff');
export function usarTema() {
  const q = useEstado((e) => e.equipo), uno = oscurecer(q.vestir ? q.uno ?? UNO : UNO), dos = q.vestir && /^#[\da-f]{6}$/i.test(q.dos ?? '') ? q.dos! : DOS;
  useEffect(() => { const s = document.documentElement.style; s.setProperty('--uno', uno); s.setProperty('--uno2', mezcla(uno, '#000000', 0.28)); s.setProperty('--uno3', mezcla(uno, '#ffffff', 0.14)); s.setProperty('--dos', dos); s.setProperty('--sobre-dos', sobre(dos)); s.setProperty('--titulo', contraste(uno, '#ffffff') > 13 ? '#12211b' : uno); document.querySelector('meta[name=theme-color]')?.setAttribute('content', uno); }, [uno, dos]);
}
/** Dos colores representativos de una imagen: el más usado y el que más se separa de él. */
export async function coloresDe(url: string): Promise<[string, string] | null> {
  const im = new Image(); await new Promise<void>((ok, no) => { im.onload = () => ok(); im.onerror = () => no(); im.src = url; }); const l = document.createElement('canvas'); l.width = l.height = 48; const c = l.getContext('2d', { willReadFrequently: true })!; c.drawImage(im, 0, 0, 48, 48); const d = c.getImageData(0, 0, 48, 48).data, m = new Map<string, { n: number; r: number[] }>();
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 160) continue; const r = [d[i], d[i + 1], d[i + 2]], mx = Math.max(...r), mn = Math.min(...r); if (mx - mn < 40) continue; const k = r.map((x) => x >> 5).join(), q = m.get(k) ?? { n: 0, r: [0, 0, 0] }; q.n++; q.r = q.r.map((x, j) => x + r[j]); m.set(k, q); }
  const xs = [...m.values()].map((q) => ({ n: q.n, r: q.r.map((x) => x / q.n) })).sort((a, b) => b.n - a.n); if (!xs.length) return null; const a = xs[0], dist = (p: number[], q: number[]) => Math.hypot(...p.map((x, i) => x - q[i])), b = xs.slice(1).filter((x) => dist(x.r, a.r) > 90).sort((p, q) => q.n * dist(q.r, a.r) - p.n * dist(p.r, a.r))[0]; return [hex(a.r), b ? hex(b.r) : '#ffc800'];
}
/** Foto grande, comprimida para que quepa en los datos del equipo. */
export async function reducirFoto(f: Blob, lado = 1280): Promise<string> { const b = await createImageBitmap(f), k = Math.min(1, lado / Math.max(b.width, b.height)), l = document.createElement('canvas'); l.width = Math.round(b.width * k); l.height = Math.round(b.height * k); const g = l.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, l.width, l.height); g.drawImage(b, 0, 0, l.width, l.height); return l.toDataURL('image/jpeg', 0.74); }
export async function reducir(f: Blob, lado = 256): Promise<string> { const u = URL.createObjectURL(f), im = new Image(); try { await new Promise<void>((ok, no) => { im.onload = () => ok(); im.onerror = () => no(); im.src = u; }); const k = Math.min(1, lado / Math.max(im.width || lado, im.height || lado)), l = document.createElement('canvas'); l.width = Math.max(1, Math.round((im.width || lado) * k)); l.height = Math.max(1, Math.round((im.height || lado) * k)); l.getContext('2d')!.drawImage(im, 0, 0, l.width, l.height); return l.toDataURL('image/png'); } finally { URL.revokeObjectURL(u); } }
