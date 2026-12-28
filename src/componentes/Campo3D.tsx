import { useEffect, useRef, useState } from 'react';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { Jugada, Punto } from '../modelo';
import { CAMPO, espacios, lineasDePase, posEn, trazado } from '../tactica';
import { LINEA, tinte, type Ver } from './CampoTactico';

export type Camara = 'grada' | 'fondo' | 'arriba' | 'ojos';
export interface Mando { lienzo: HTMLCanvasElement; foto: () => Promise<Blob | null> }
const PIEL = ['#f0c8a4', '#c98f62', '#8a5a3a', '#e2ad84', '#5f3c28'], PELO = ['#2a1c14', '#4b2f1d', '#111', '#7a5230'];

function dibuja(w: number, h: number, f: (c: CanvasRenderingContext2D) => void) { const l = document.createElement('canvas'); l.width = w; l.height = h; f(l.getContext('2d')!); const t = new T.CanvasTexture(l); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const letra = (px: number) => `800 ${px}px "Archivo Variable", sans-serif`;

interface Muneco { g: T.Group; piernas: T.Object3D[]; brazos: T.Object3D[]; cartel: T.Sprite; cuerpo: T.Object3D }
/** Figura propia, de formas simples: camiseta con dorsal, pantalón, medias y sombra. */
function muneco(n: string, i: number, [col, sobre]: readonly [string, string], e: string): Muneco {
  const g = new T.Group(), cuerpo = new T.Group(), M = (c: string) => new T.MeshLambertMaterial({ color: c }), cam = M(col), piel = M(PIEL[(i * 7) % 5]), pan = M(e === 'propio' ? '#ffffff' : '#12211b'), med = cam;
  const tronco = new T.Mesh(new T.CapsuleGeometry(0.27, 0.42, 6, 14), cam); tronco.scale.set(0.72, 1, 1.12); tronco.position.y = 1.2;
  const cadera = new T.Mesh(new T.CylinderGeometry(0.25, 0.29, 0.3, 14), pan); cadera.scale.set(0.8, 1, 1.05); cadera.position.y = 0.86;
  const cab = new T.Mesh(new T.SphereGeometry(0.165, 18, 14), piel); cab.position.y = 1.78; cab.scale.y = 1.12;
  const pelo = new T.Mesh(new T.SphereGeometry(0.178, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.48), M(PELO[(i * 5) % 4])); pelo.position.set(-0.02, 1.81, 0); pelo.rotation.z = 0.25;
  const dorsal = dibuja(128, 128, (c) => { c.fillStyle = sobre; c.font = letra(98); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 64, 70); });
  const esp = new T.Mesh(new T.PlaneGeometry(0.42, 0.42), new T.MeshBasicMaterial({ map: dorsal, transparent: true })); esp.position.set(-0.215, 1.27, 0); esp.rotation.y = -Math.PI / 2;
  const pierna = (z: number) => { const p = new T.Group(); p.position.set(0, 0.8, z); const mus = new T.Mesh(new T.CapsuleGeometry(0.085, 0.24, 4, 8), piel), ba = new T.Mesh(new T.CapsuleGeometry(0.075, 0.28, 4, 8), med), bo = new T.Mesh(new T.BoxGeometry(0.27, 0.09, 0.12), M('#1a1a1a')); mus.position.y = -0.2; ba.position.y = -0.52; bo.position.set(0.05, -0.76, 0); p.add(mus, ba, bo); return p; };
  const brazo = (z: number) => { const p = new T.Group(); p.position.set(0, 1.47, z); const man = new T.Mesh(new T.CapsuleGeometry(0.085, 0.13, 4, 8), cam), an = new T.Mesh(new T.CapsuleGeometry(0.055, 0.32, 4, 8), piel); man.position.y = -0.1; an.position.y = -0.36; p.add(man, an); p.rotation.x = z > 0 ? -0.18 : 0.18; return p; };
  const piernas = [pierna(-0.13), pierna(0.13)], brazos = [brazo(-0.35), brazo(0.35)]; cuerpo.add(tronco, cadera, cab, pelo, esp, ...piernas, ...brazos); g.add(cuerpo);
  const aro = new T.Mesh(new T.RingGeometry(0.62, 0.8, 32), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95 })); aro.rotation.x = -Math.PI / 2; aro.position.y = 0.03;
  const som = new T.Mesh(new T.CircleGeometry(0.6, 24), new T.MeshBasicMaterial({ color: '#06281c', transparent: true, opacity: 0.35 })); som.rotation.x = -Math.PI / 2; som.position.set(0.12, 0.02, 0.12);
  const tx = dibuja(128, 128, (c) => { c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); c.arc(64, 64, 56, 0, 7); c.fill(); c.stroke(); c.fillStyle = sobre; c.font = letra(66); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 64, 69); });
  const cartel = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false })); cartel.position.y = 2.75; cartel.scale.setScalar(1.5); cartel.renderOrder = 5;
  const agarre = new T.Mesh(new T.CylinderGeometry(1.25, 1.25, 3.2, 8), new T.MeshBasicMaterial({ visible: false })); agarre.position.y = 1.5;
  g.add(aro, som, cartel, agarre); return { g, piernas, brazos, cartel, cuerpo };
}

export default function Campo3D({ j, t, ver, camara, ojos, sel, elige, pon, listo, falla }: { j: Jugada; t: number; ver: Ver; camara: Camara; ojos: string; sel?: string; elige: (id: string) => void; pon?: (id: string, p: Punto, primero: boolean) => void; listo?: (m: Mando | null) => void; falla: () => void }) {
  const caja = useRef<HTMLDivElement>(null), S = useRef<any>(null), P = useRef({ j, t, ver, camara, ojos, sel, pon, elige }), [cargado, carga] = useState(false); P.current = { j, t, ver, camara, ojos, sel, pon, elige };
  const plantilla = j.tam + j.fichas.map((f) => f.id + f.n).join();
  useEffect(() => {
    const el = caja.current!, { L, W, meta } = CAMPO[j.tam]; let r: T.WebGLRenderer;
    try { r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch { falla(); return; }
    r.setPixelRatio(Math.min(2, devicePixelRatio)); r.outputColorSpace = T.SRGBColorSpace; el.append(r.domElement); r.domElement.setAttribute('role', 'img'); r.domElement.style.touchAction = 'none';
    const e = new T.Scene(); e.background = new T.Color('#cfe3ee'); e.fog = new T.Fog('#cfe3ee', 150, 330); e.add(new T.HemisphereLight('#ffffff', '#4d8a6c', 2.1)); const sol = new T.DirectionalLight('#fff4dc', 2.2); sol.position.set(-40, 70, 45); e.add(sol);
    const v = (p: Punto) => new T.Vector3(p[0] / 100 * L - L / 2, 0, p[1] / 100 * W - W / 2);
    // Césped con franjas y líneas del mismo trazado que la pizarra.
    const m = 4, esc = 2048 / (L + 2 * m), ces = dibuja(2048, Math.round((W + 2 * m) * esc), (c) => { c.fillStyle = '#23875f'; c.fillRect(0, 0, 4096, 4096); c.scale(esc, esc); c.translate(m, m); for (let i = 0; i < 20; i += 2) { c.fillStyle = '#2b946a'; c.fillRect(i * L / 20, 0, L / 20, W); } c.strokeStyle = '#fff'; c.lineWidth = 0.16; c.stroke(new Path2D(trazado(j.tam))); });
    const suelo = new T.Mesh(new T.PlaneGeometry(L + 2 * m, W + 2 * m), new T.MeshLambertMaterial({ map: ces })); suelo.rotation.x = -Math.PI / 2; e.add(suelo);
    const fuera = new T.Mesh(new T.PlaneGeometry(700, 700), new T.MeshLambertMaterial({ color: '#2a7d5a' })); fuera.rotation.x = -Math.PI / 2; fuera.position.y = -0.06; e.add(fuera);
    // Porterías
    const blanco = new T.MeshLambertMaterial({ color: '#fff' }), red = dibuja(64, 64, (c) => { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.strokeRect(0, 0, 64, 64); }); red.wrapS = red.wrapT = T.RepeatWrapping;
    const alto = j.tam === 11 ? 2.44 : 2; for (const s of [-1, 1]) { const g = new T.Group(), tubo = (l: number) => new T.CylinderGeometry(0.07, 0.07, l, 10); for (const z of [-meta / 2, meta / 2]) { const p = new T.Mesh(tubo(alto), blanco); p.position.set(0, alto / 2, z); g.add(p); } const la = new T.Mesh(tubo(meta), blanco); la.rotation.x = Math.PI / 2; la.position.y = alto; g.add(la);
      const panel = (w: number, h: number) => { const tx = red.clone(); tx.needsUpdate = true; tx.repeat.set(w * 3, h * 3); return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, transparent: true, side: T.DoubleSide, opacity: 0.7, depthWrite: false })); }; const f = 1.8, at = panel(meta, Math.hypot(alto, 0.8)); at.rotation.y = Math.PI / 2; at.rotation.order = 'YXZ'; at.rotation.x = s > 0 ? Math.atan(0.8 / alto) : -Math.atan(0.8 / alto); at.position.set(s * (f - 0.4), alto / 2, 0); g.add(at); for (const z of [-1, 1]) { const l = panel(f - 0.4, alto); l.position.set(s * (f - 0.4) / 2, alto / 2, z * meta / 2); g.add(l); } g.position.x = s * L / 2; e.add(g); }
    const ms: Record<string, Muneco> = {}; let i = 0; for (const f of j.fichas) if (f.e !== 'balon') { const q = muneco(f.n, i++, tinte(f), f.e); q.g.userData.id = f.id; e.add(q.g); ms[f.id] = q; }
    const bal = new T.Group(), bola = new T.Mesh(new T.IcosahedronGeometry(0.24, 3), new T.MeshLambertMaterial({ color: '#fff', emissive: '#555' })), bs = new T.Mesh(new T.CircleGeometry(0.3, 20), new T.MeshBasicMaterial({ color: '#06281c', transparent: true, opacity: 0.4 })); bs.rotation.x = -Math.PI / 2; bs.position.y = 0.025; const ba = new T.Mesh(new T.SphereGeometry(0.95, 8, 6), new T.MeshBasicMaterial({ visible: false })); bal.add(bola, bs, ba); bal.userData.id = 'B'; e.add(bal);
    const marca = new T.Mesh(new T.RingGeometry(0.95, 1.12, 40), new T.MeshBasicMaterial({ color: '#fff' })); marca.rotation.x = -Math.PI / 2; marca.position.y = 0.05; e.add(marca);
    const capa = new T.Group(); e.add(capa); const nx = 42, ny = 27, dat = new Uint8Array(nx * ny * 4), tex = new T.DataTexture(dat, nx, ny); tex.magFilter = T.LinearFilter; tex.colorSpace = T.SRGBColorSpace; const zona = new T.Mesh(new T.PlaneGeometry(L, W), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); zona.rotation.x = -Math.PI / 2; zona.position.y = 0.012; e.add(zona);
    const c = new T.PerspectiveCamera(42, 1, 0.1, 500), o = new OrbitControls(c, r.domElement); o.enableDamping = false; o.maxPolarAngle = Math.PI * 0.485; o.minDistance = 6; o.maxDistance = 170; o.enablePan = true;
    const cinta = (a: T.Vector3, b: T.Vector3, col: string, w: number, op = 1, trozos = false) => { const l = a.distanceTo(b); if (l < 1) return; const n = trozos ? Math.max(1, Math.round(l / 2)) : 1, mat = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op }); for (let q = 0; q < n; q++) { const s = new T.Mesh(new T.PlaneGeometry(l / n * (trozos ? 0.55 : 1), w), mat); s.position.lerpVectors(a, b, (q + (trozos ? 0.3 : 0.5)) / n); s.position.y = 0.04; s.rotation.set(-Math.PI / 2, 0, -Math.atan2(b.z - a.z, b.x - a.x)); capa.add(s); } };
    const punta = (a: T.Vector3, b: T.Vector3, col: string, w: number) => { if (a.distanceTo(b) < 1.6) return; const s = new T.Mesh(new T.CircleGeometry(w, 3), new T.MeshBasicMaterial({ color: col })); s.position.copy(b).lerp(a, Math.min(0.5, 0.9 / a.distanceTo(b))); s.position.y = 0.045; s.rotation.set(-Math.PI / 2, 0, -Math.atan2(b.z - a.z, b.x - a.x)); capa.add(s); };
    const limpia = (g: T.Group) => { for (const x of [...g.children] as T.Mesh[]) { x.geometry.dispose(); (x.material as T.Material).dispose(); g.remove(x); } };
    let ult: Record<string, Punto> = {};
    const pinta = () => {
      const { j, t, ver, camara, ojos, sel } = P.current, pos = posEn(j, t), paso = Math.floor(t), quieto = t === paso, balon = v(pos.B ?? [50, 50]);
      for (const f of j.fichas) { const q = ms[f.id]; if (!q || !pos[f.id]) continue; const p = v(pos[f.id]), a = ult[f.id] ? v(ult[f.id]) : p, d = p.clone().sub(a); q.g.position.copy(p); const corre = !quieto && d.length() > 0.004 && d.length() < 3; const mira = corre ? d : balon.clone().sub(p); if (mira.lengthSq() > 0.01) q.cuerpo.rotation.y = -Math.atan2(mira.z, mira.x);
        const fase = corre ? Math.sin(t * 22 + f.n.length + q.g.id) * Math.min(0.9, 0.35 + d.length() * 2.5) : 0; q.piernas[0].rotation.z = fase; q.piernas[1].rotation.z = -fase; q.brazos[0].rotation.z = -fase * 0.8; q.brazos[1].rotation.z = fase * 0.8; q.cuerpo.rotation.z = corre ? -0.08 : 0; const mio = camara === 'ojos' && f.id === ojos, esc = camara === 'ojos' ? 1 : j.tam === 11 ? 2.1 : 1.35; q.g.scale.setScalar(esc); q.g.visible = !mio; q.cartel.visible = true; q.cartel.scale.setScalar(camara === 'ojos' ? 0.7 : camara === 'arriba' ? 1.7 : 1.05); q.cartel.position.y = camara === 'ojos' ? 2.35 : 2.55; }
      const jump = !quieto && j.pasos[paso + 1] ? (() => { const a = v(j.pasos[paso].pos.B), b = v(j.pasos[paso + 1].pos.B), l = a.distanceTo(b), k = Math.min(1, (t - paso) * 1.25); return l > 28 || (j.momento === 'abp' && l > 14) ? Math.sin(k * Math.PI) * Math.min(5, l * 0.14) : 0; })() : 0; bal.position.copy(balon); bal.scale.setScalar(camara === 'ojos' ? 1 : j.tam === 11 ? 2.4 : 1.6); bola.position.y = 0.24 + jump; bola.rotation.set(t * 9, 0, -t * 9); ult = pos;
      marca.visible = !!sel && !!pos[sel]; if (marca.visible) marca.position.set(v(pos[sel!]).x, 0.05, v(pos[sel!]).z);
      limpia(capa); if (quieto && paso > 0) { const an = j.pasos[paso - 1].pos, de = lineasDePase(j, an)?.de.id, a = lineasDePase(j, pos)?.de.id; for (const f of j.fichas) if (f.e !== 'balon') { const x = v(an[f.id]), y = v(pos[f.id]), col = f.e === 'propio' ? '#dfe8ff' : '#ffe27a'; cinta(x, y, col, 0.16, 0.9, !(f.id === a && a === de)); punta(x, y, col, 0.5); } if (a !== de) { cinta(v(an.B), balon, '#ffffff', 0.32); punta(v(an.B), balon, '#ffffff', 0.7); } }
      if (ver.pases) for (const l of (lineasDePase(j, pos)?.xs ?? []).filter((l) => camara !== 'ojos' || l.a !== ojos)) cinta(balon, v(pos[l.a]), LINEA[l.estado], l.estado === 'libre' ? 0.34 : 0.2, l.estado === 'cortada' ? 0.75 : 0.95, l.estado !== 'libre');
      zona.visible = ver.espacios; if (ver.espacios) { const s = espacios(j, pos, nx, ny); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const k = ((ny - 1 - y) * nx + x) * 4, a = s.g[y * nx + x] === 'propio'; dat[k] = a ? 31 : 255; dat[k + 1] = a ? 79 : 200; dat[k + 2] = a ? 224 : 0; dat[k + 3] = 105; } tex.needsUpdate = true; }
      if (camara === 'ojos' && pos[ojos]) { const p = v(pos[ojos]), f = j.fichas.find((x) => x.id === ojos)!, con = p.distanceTo(balon) < 2.5, mira = con ? new T.Vector3(f.e === 'propio' ? L / 2 : -L / 2, 0, p.z * 0.4) : balon.clone(); const d = mira.clone().sub(p).setY(0).normalize(); c.position.set(p.x - d.x * 0.1, 1.78, p.z - d.z * 0.1); c.fov = 74; c.lookAt(p.x + d.x * 12, 1.05, p.z + d.z * 12); o.enabled = false; } else { c.fov = 42; o.enabled = true; }
      c.updateProjectionMatrix(); r.render(e, c);
    };
    const coloca = () => { const cam = P.current.camara, w = r.domElement.clientWidth / Math.max(1, r.domElement.clientHeight), lejos = Math.max(1, 1.62 / w); if (cam === 'ojos') return; o.target.set(0, 0, 0); if (cam === 'grada') { c.position.set(0, L * 0.4 * lejos, L * 0.72 * lejos); o.target.set(0, 0, L * 0.03); } else if (cam === 'fondo') { c.position.set(-L * 0.8 * Math.max(1, 0.75 * lejos), L * 0.27 * lejos, 0); o.target.set(-L * 0.1, 0, 0); } else { const alto = Math.max(W * 1.42, L * 1.42 / Math.max(w, 0.2)); if (w < 0.95) { c.position.set(-0.1, Math.max(L * 1.42, W * 1.42 / w), 0); } else c.position.set(0, alto, 0.1); } o.update(); };
    const mide = () => { const w = el.clientWidth, h = Math.max(300, Math.min(innerHeight * 0.62, w * (w < 560 ? 1.15 : 0.6))); r.setSize(w, h); c.aspect = w / h; c.updateProjectionMatrix(); coloca(); pinta(); };
    // Dedo sobre una ficha: la mueve. Dedo sobre el campo: gira la vista.
    const rayo = new T.Raycaster(), plano = new T.Plane(new T.Vector3(0, 1, 0), 0), xy = new T.Vector2(), aqui = (ev: PointerEvent) => { const b = r.domElement.getBoundingClientRect(); xy.set((ev.clientX - b.left) / b.width * 2 - 1, -((ev.clientY - b.top) / b.height) * 2 + 1); rayo.setFromCamera(xy, c); }; let cog: string | null = null, primero = true;
    const baja = (ev: PointerEvent) => { aqui(ev); const h = rayo.intersectObjects([bal, ...Object.values(ms).map((q) => q.g)], true).find((x) => (x.object as T.Mesh).isMesh); let g: T.Object3D | null = h?.object ?? null; while (g && !g.userData.id) g = g.parent; if (!g) return; P.current.elige(g.userData.id); if (!P.current.pon || P.current.camara === 'ojos') return; cog = g.userData.id; primero = true; o.enabled = false; ev.stopImmediatePropagation(); r.domElement.setPointerCapture(ev.pointerId); };
    const mueve = (ev: PointerEvent) => { if (!cog) return; aqui(ev); const p = rayo.ray.intersectPlane(plano, new T.Vector3()); if (!p) return; const l = (n: number) => Math.round(Math.min(100, Math.max(0, n)) * 10) / 10; P.current.pon?.(cog, [l((p.x + L / 2) / L * 100), l((p.z + W / 2) / W * 100)], primero); primero = false; };
    const sube = () => { if (cog) { cog = null; o.enabled = true; } };
    r.domElement.addEventListener('pointerdown', baja, true); r.domElement.addEventListener('pointermove', mueve); r.domElement.addEventListener('pointerup', sube); r.domElement.addEventListener('pointercancel', sube); o.addEventListener('change', pinta);
    const ob = new ResizeObserver(mide); ob.observe(el); S.current = { pinta, coloca, r }; mide(); document.fonts?.load?.(letra(60), '10').then(() => S.current?.r === r && pinta()); carga(true);
    listo?.({ lienzo: r.domElement, foto: () => { pinta(); return new Promise((k) => r.domElement.toBlob(k, 'image/png')); } });
    return () => { S.current = null; listo?.(null); ob.disconnect(); o.dispose(); e.traverse((x) => { const q = x as T.Mesh; q.geometry?.dispose?.(); for (const a of [q.material].flat() as any[]) { a?.map?.dispose?.(); a?.dispose?.(); } }); r.dispose(); r.forceContextLoss(); r.domElement.remove(); };
    // eslint-disable-next-line
  }, [plantilla]);
  useEffect(() => { S.current?.coloca(); S.current?.pinta(); }, [camara]);
  useEffect(() => { S.current?.pinta(); });
  return <div ref={caja} className="tres" aria-busy={!cargado} />;
}
