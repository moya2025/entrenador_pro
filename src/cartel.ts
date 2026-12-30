// Carteles para el grupo: se dibujan en el dispositivo con el escudo y los colores del equipo.
import { filaL, equipoL, nombreL } from './liga';
import { llama, type Estado, type Partido } from './modelo';
import { marcador, quedada } from './partidos';
import { ropaDe } from './componentes/Camiseta';
import { enTexto } from './reglas';
import { DOS, oscurecer, sobre, UNO } from './tema';

export type Cartel = 'convocatoria' | 'partido' | 'resultado';
const carga = (u: string) => new Promise<HTMLImageElement | null>((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
const F = (n: number, p = 800) => `${p} ${n}px 'Archivo Variable', Archivo, system-ui, sans-serif`;
export async function dibujaCartel(e: Estado, p: Partido, que: Cartel): Promise<Blob> {
  const W = 1080, H = 1350, l = document.createElement('canvas'); l.width = W; l.height = H; const g = l.getContext('2d')!, q = e.equipo, uno = oscurecer(q.vestir ? q.uno ?? UNO : UNO), dos = q.vestir ? q.dos ?? DOS : DOS, tinta = sobre(dos); await document.fonts?.load(F(60)).catch(() => []); await document.fonts?.load(F(30, 600)).catch(() => []);
  const T = (t: string, x: number, y: number, n: number, c: string, o: { p?: number; a?: CanvasTextAlign; m?: number } = {}) => { g.textAlign = o.a ?? 'left'; g.fillStyle = c; let k = n; g.font = F(k, o.p ?? 800); while (o.m && k > 16 && g.measureText(t).width > o.m) g.font = F(--k, o.p ?? 800); g.fillText(t, x, y); return k; };
  g.fillStyle = uno; g.fillRect(0, 0, W, H);
  // La franja de la camiseta cruza el cartel.
  g.save(); g.globalAlpha = 0.16; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(520, 0); g.lineTo(860, 0); g.lineTo(W, 200); g.lineTo(W, 560); g.closePath(); g.fill(); g.restore();
  const esc = q.escudo ? await carga(q.escudo) : null; if (esc) { const k = Math.min(210 / esc.width, 230 / esc.height); g.drawImage(esc, 70, 62, esc.width * k, esc.height * k); }
  const x0 = esc ? 310 : 70; T({ convocatoria: 'Convocatoria', partido: 'Día de partido', resultado: 'Final' }[que], x0, 168, 92, '#fff', { m: W - x0 - 60 }); T(q.nombre, x0, 226, 38, '#fff', { p: 600, m: W - x0 - 60 });
  const r = equipoL(e.liga, p.rivalId), camiseta = (cx: number, cy: number, s: number) => { const { a, b, d } = ropaDe(r?.uno ?? '', '#8a9a92', '#ffffff'), f = new Path2D('M17 5 6 11 1.5 22l8 4 3-3.5V45h23V22.5l3 3.5 8-4L42 11 31 5c-2 4.5-12 4.5-14 0z'); g.save(); g.translate(cx - 24 * s, cy - 24 * s); g.scale(s, s); g.save(); g.clip(f); g.fillStyle = a; g.fillRect(0, 0, 48, 48); g.fillStyle = b; if (d === 'rayas') [14, 22, 30].forEach((x) => g.fillRect(x, 0, 4, 48)); else if (d === 'franja') { g.beginPath(); g.moveTo(12, 12); g.lineTo(36, 36); g.lineTo(36, 48); g.lineTo(12, 24); g.fill(); } g.restore(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.stroke(f); g.restore(); };
  g.fillStyle = dos; g.fillRect(0, 320, W, 250); const fecha = enTexto(p.fecha).replace(/^./, (c) => c.toUpperCase());
  if (que === 'resultado') { const m = marcador(p), a = p.casa ? [q.nombre, p.rival] : [p.rival, q.nombre], n = p.casa ? [m.gf, m.gc] : [m.gc, m.gf]; T(a[0], 60, 420, 40, tinta, { m: 330 }); T(a[1], W - 60, 420, 40, tinta, { a: 'right', m: 330 }); T(`${n[0]} - ${n[1]}`, W / 2, 500, 170, tinta, { a: 'center' }); }
  else { T(p.casa ? 'Contra' : 'En el campo de', 70, 392, 34, tinta, { p: 600 }); T(p.rival || 'Rival por decidir', 70, 470, 78, tinta, { m: 760 }); T(`${fecha}${p.hora ? `, ${p.hora}` : ''}`, 70, 532, 40, tinta, { p: 700, m: 760 }); camiseta(W - 145, 445, 4.4); }
  let y = 650; const dato = (a: string, b: string) => { if (!b) return; T(a, 70, y, 30, '#ffffff', { p: 600 }); T(b, 270, y, 36, '#fff', { p: 700, m: W - 330 }); y += 58; };
  if (que !== 'resultado') { dato('Llegada', quedada(p)); dato('Campo', p.lugar); dato('Ropa', p.equipacion); } else { dato('Fecha', fecha); dato('Campo', p.lugar); }
  if (que === 'convocatoria') {
    const xs = e.jugadores.filter((j) => p.convocados.includes(j.id)).sort((a, b) => a.dorsal - b.dorsal), filas = Math.ceil(xs.length / 2), alto = Math.min(62, (H - y - 100) / Math.max(1, filas)); y += 26;
    xs.forEach((j, i) => { const x = i < filas ? 70 : 560, yy = y + (i % filas) * alto; g.fillStyle = dos; g.beginPath(); g.roundRect(x, yy - alto * 0.62, 66, alto * 0.82, 8); g.fill(); T(String(j.dorsal), x + 33, yy, Math.min(34, alto * 0.6), tinta, { a: 'center' }); T(llama(j) || `Dorsal ${j.dorsal}`, x + 86, yy, Math.min(38, alto * 0.64), '#fff', { p: 700, m: 380 }); });
  } else if (que === 'partido') { const a = filaL(e.liga, e.liga?.propio), b = filaL(e.liga, p.rivalId); if (a && b) { T(nombreL(e.liga, a.eq), 270, 850, 40, dos, { a: 'center', m: 420 }); T(p.rival, 810, 850, 40, dos, { a: 'center', m: 420 }); T(`${a.pos}.º`, 270, 1000, 150, '#fff', { a: 'center' }); T(`${a.pts} puntos`, 270, 1060, 38, '#fff', { a: 'center', p: 600 }); T(`${b.pos}.º`, 810, 1000, 150, '#fff', { a: 'center' }); T(`${b.pts} puntos`, 810, 1060, 38, '#fff', { a: 'center', p: 600 }); } T('Vamos juntos', W / 2, 1210, 74, dos, { a: 'center' }); }
  else { const gs = p.eventos.filter((v) => v.tipo === 'gol').map((v) => e.jugadores.find((j) => j.id === v.jug)).filter((j) => !!j), c = new Map<string, number>(); gs.forEach((j) => c.set(llama(j!), (c.get(llama(j!)) ?? 0) + 1)); if (c.size) { y += 40; T('Goles', 70, y, 44, dos); [...c].slice(0, 7).forEach(([n, k]) => { y += 62; T(k > 1 ? `${n} (${k})` : n, 70, y, 44, '#fff', { p: 700, m: 900 }); }); } }
  T(q.competicion ?? '', 70, H - 46, 28, '#fff', { p: 600, m: W - 140 });
  return new Promise((ok, no) => l.toBlob((b) => (b ? ok(b) : no(new Error('No he podido crear el cartel.'))), 'image/png'));
}
