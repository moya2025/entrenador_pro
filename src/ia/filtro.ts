// Protege los datos personales antes de que un texto salga a un motor en la nube.
import type { Jugador } from '../modelo';

const SALUD = /\b(lesi[oó]n\w*|esguince\w*|rotura\w*|fractura\w*|operaci[oó]n|operad[oa]|ansiedad|depresi[oó]n|depresiv\w*|medicaci[oó]n|pastillas?|asma\w*|alergi\w*|epilep\w*|diab[eé]t\w*|tdah|autis\w*|psic[oó]log\w*|psiquiatr\w*|autolesi\w*|trastorno\w*|enfermedad\w*|tobillo|rodilla|diagn[oó]stic\w*)(?![\wáéíóúñ])/gi;
/** Partículas de apellidos: solas no identifican a nadie y taparían medio texto. */
const PARTICULAS = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'al', 'da', 'do', 'dos', 'das', 'di', 'san', 'santa', 'ben', 'bin', 'van', 'von', 'abd', 'y', 'e', 'i']);
const plano = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export interface Filtrado { texto: string; salud: string[]; cambios: number }
export function filtrar(texto: string, jugadores: Pick<Jugador, 'nombre' | 'dorsal' | 'mote'>[]): Filtrado {
  let t = texto, cambios = 0;
  const quita = (r: RegExp, por: string) => { t = t.replace(r, () => { cambios++; return por; }); };
  quita(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[correo]');
  quita(/(?:\+?\d[\s.-]?){9,}/g, '[teléfono] ');
  quita(/\b\d{8}[A-Z]\b/gi, '[documento]');
  // Nombres de la plantilla: primero el completo y luego cada parte, sin distinguir tildes ni mayúsculas.
  const partes = jugadores.flatMap((j) => { const n = j.nombre.trim(); const m = j.mote?.trim() ?? ''; return n || m ? [n, m, ...m.split(/\s+/), ...n.split(/\s+/).filter((p) => !PARTICULAS.has(plano(p)))].filter((p) => p.length > 1).map((p) => ({ p: plano(p), d: j.dorsal })) : []; }).sort((a, b) => b.p.length - a.p.length);
  for (const { p, d } of partes) {
    let desde = 0;
    for (;;) {
      const base = [...t].map((c) => plano(c)[0] ?? c).join('');
      const i = base.indexOf(p, desde); if (i < 0) break;
      const letra = (c?: string) => !!c && /[a-z0-9ñ]/i.test(c);
      if (letra(base[i - 1]) || letra(base[i + p.length])) { desde = i + 1; continue; }
      const cs = [...t]; const por = `el dorsal ${d}`; t = cs.slice(0, i).join('') + por + cs.slice(i + p.length).join(''); cambios++; desde = i + por.length;
    }
  }
  return { texto: t, cambios, salud: [...new Set((texto.match(SALUD) ?? []).map((x) => x.toLowerCase()))] };
}
