import { useId } from 'react';
import { sobre } from '../tema';

const TINTES: [RegExp, string][] = [[/rojiblanc/, '#c8102e'], [/azul marino/, '#1b2a5c'], [/celeste/, '#7cc4f0'], [/blanc/, '#ffffff'], [/negr/, '#1c1c1c'], [/roj/, '#c8102e'], [/azul/, '#1f4fa8'], [/verde/, '#1d7a46'], [/amarill/, '#ffd61f'], [/naranja/, '#f07818'], [/morad/, '#5b2a86'], [/gris/, '#99a3ab'], [/rosa/, '#f29cc0']];
const colores = (t: string) => { let r = t.toLowerCase(); const xs: { i: number; c: string }[] = []; for (const [e, c] of TINTES) { const m = r.match(e); if (m) { xs.push({ i: m.index!, c }); r = r.replace(e, (z) => '·'.repeat(z.length)); } } return xs.sort((a, b) => a.i - b.i).map((x) => x.c); };
/** Lee «Camiseta verde de rayas, pantalón negro» y saca con qué se dibuja. */
export function ropaDe(t: string, uno = '#0e4d3a', dos = '#ffc800') {
  const [c0 = '', ...resto] = t.split(','), cs = colores(c0), rayas = /raya|rojiblanc/i.test(c0) || cs.length > 1 && !/franja/i.test(c0), franja = /franja/i.test(c0), otro = colores(resto.join(','))[0];
  if (!cs.length) return { a: uno, b: dos, d: 'franja' as const };
  const a = cs[0], b = /rojiblanc/i.test(c0) ? '#ffffff' : cs[1] ?? (otro && otro !== a ? otro : a === '#ffffff' ? '#1c1c1c' : '#ffffff'); return { a, b, d: franja ? 'franja' as const : rayas ? 'rayas' as const : 'lisa' as const };
}
/** Camiseta dibujada con los colores del equipo. No copia el escudo de nadie. */
export function Camiseta({ ropa = '', t = 48, n, uno, dos }: { ropa?: string; t?: number; n?: number; uno?: string; dos?: string }) {
  const id = useId().replace(/[^\w]/g, ''), { a, b, d } = ropaDe(ropa, uno, dos), forma = 'M17 5 6 11 1.5 22l8 4 3-3.5V45h23V22.5l3 3.5 8-4L42 11 31 5c-2 4.5-12 4.5-14 0z';
  return <svg viewBox="0 0 48 48" width={t} height={t} aria-hidden="true" style={{ flex: 'none' }}><clipPath id={'k' + id}><path d={forma} /></clipPath><g clipPath={`url(#k${id})`}><rect width="48" height="48" fill={a} />{d === 'rayas' ? [14, 22, 30].map((x) => <rect key={x} x={x} width="4" height="48" fill={b} />) : d === 'franja' ? <path d="M12 12 36 36v12L12 24z" fill={b} /> : null}</g><path d={forma} fill="none" stroke="#12211b" strokeOpacity=".45" strokeWidth="1.2" strokeLinejoin="round" />{n !== undefined && <text x="24" y="33" textAnchor="middle" fontSize="17" fontWeight="800" fill={d === 'franja' ? '#fff' : sobre(a)} stroke={d === 'franja' ? '#12211b' : a} strokeWidth="3" paintOrder="stroke">{n}</text>}</svg>;
}
