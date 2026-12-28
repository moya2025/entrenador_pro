// Cálculos del análisis de vídeo. Sin IA y con pruebas.
import { MOMENTOS, nuevoId, type Etiqueta, type MarcaV, type Momento, type VideoP } from './modelo';
import { ErrorIA } from './ia/motores';

export const videoNuevo = (t: string, fecha: string): VideoP => ({ id: nuevoId(), t, fecha, de: 'propio', archivo: '', desfase: 0, marcas: [], imagenes: [], hace: '', sufre: '', haremos: '' });
export const tiempo = (s: number) => { const n = Math.max(0, Math.floor(s)), h = Math.floor(n / 3600); return `${h ? h + ':' : ''}${String(Math.floor(n / 60) % 60).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`; };
export const nuevaMarca = (tag: string, s: number, antes = 6, despues = 4): MarcaV => ({ id: nuevoId(), ini: Math.max(0, Math.round((s - antes) * 10) / 10), fin: Math.round((s + despues) * 10) / 10, tag, nota: '', origen: 'tu', ok: true });
export interface Recuento { e: Etiqueta; n: number; ids: string[]; zona: string; peso: 'indicio' | 'se repite' }
const donde = (p: [number, number]) => `${p[0] < 33 ? 'cerca de nuestra área' : p[0] < 67 ? 'en el centro' : 'cerca de la suya'}, ${p[1] < 33 ? 'por la izquierda' : p[1] < 67 ? 'por dentro' : 'por la derecha'}`;
/** Con menos de cinco jugadas es un indicio, no una costumbre. */
export function contar(v: VideoP, es: Etiqueta[]): Recuento[] {
  return es.map((e): Recuento => { const xs = v.marcas.filter((m) => m.ok && m.tag === e.id), z = new Map<string, number>(); for (const m of xs) if (m.zona) z.set(donde(m.zona), (z.get(donde(m.zona)) ?? 0) + 1); const top = [...z].sort((a, b) => b[1] - a[1])[0]; return { e, n: xs.length, ids: xs.map((m) => m.id), zona: top && top[1] >= 3 && top[1] >= xs.length / 2 ? `${top[1]} de ${xs.length} ${top[0]}` : '', peso: xs.length < 5 ? 'indicio' : 'se repite' }; }).filter((r) => r.n).sort((a, b) => b.n - a.n);
}
export const porFase = (rs: Recuento[]): [Momento, Recuento[]][] => (Object.keys(MOMENTOS) as Momento[]).map((m): [Momento, Recuento[]] => [m, rs.filter((r) => r.e.fase === m)]).filter(([, x]) => x.length);

export const sistemaVideo = (es: Etiqueta[], ss: number[], de: string) => `Eres analista de fútbol. Recibes ${ss.length} fotogramas de un partido, en orden, tomados en estos segundos: ${ss.map((s) => Math.round(s)).join(', ')}. Analizas a: ${de === 'rival' ? 'el rival' : 'nuestro equipo'}.
Propón solo jugadas que se vean de verdad. Si no se distingue, no la propongas: una lista vacía es una respuesta correcta. No identifiques a personas ni describas su aspecto.
Etiquetas permitidas: ${es.map((e) => `${e.id} (${e.t})`).join(', ')}.
Responde SOLO con JSON: {"jugadas":[{"segundo":0,"etiqueta":"id","porque":"qué se ve, en una frase","seguridad":0.0}]}`;
/** Lo que propone la IA entra sin confirmar: no cuenta hasta que lo aceptas. */
export function leerJugadas(bruto: string, es: Etiqueta[], ss: number[]): MarcaV[] {
  const i = bruto.indexOf('{'), f = bruto.lastIndexOf('}'); let j: any; try { j = JSON.parse(bruto.slice(i, f + 1)); } catch { throw new ErrorIA('La IA no ha devuelto jugadas que se puedan leer. ¿El modelo admite imágenes?'); }
  const a = Math.min(...ss) - 5, b = Math.max(...ss) + 5;
  return (Array.isArray(j?.jugadas) ? j.jugadas : []).filter((x: any) => es.some((e) => e.id === x?.etiqueta) && Number.isFinite(+x.segundo) && +x.segundo >= a && +x.segundo <= b).slice(0, 20).map((x: any) => ({ ...nuevaMarca(x.etiqueta, +x.segundo), nota: String(x.porque ?? '').slice(0, 200), origen: 'ia' as const, ok: false, seguridad: Math.min(1, Math.max(0, +x.seguridad || 0)) }));
}
