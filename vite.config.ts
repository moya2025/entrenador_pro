import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// Escribe sw.js con la lista exacta de archivos, para que la aplicación abra sin conexión.
function sinConexion(): Plugin {
  return {
    name: 'sin-conexion',
    apply: 'build',
    generateBundle(_o, paquete) {
      const archivos = ['./', './manifest.webmanifest', './icono-192.png', './icono-512.png', './apple-touch-icon.png',
        ...Object.keys(paquete).filter((f) => !f.endsWith('.html')).map((f) => './' + f)];
      const lee = (r: string) => readFileSync(new URL(r, import.meta.url));
      const plantilla = lee('./src/sw.plantilla.js').toString();
      const huella = createHash('sha256').update(archivos.join()).update(plantilla).update(lee('./index.html'));
      for (const f of ['manifest.webmanifest', 'icono-192.png', 'icono-512.png', 'apple-touch-icon.png']) huella.update(lee('./public/' + f));
      const version = huella.digest('hex').slice(0, 12);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: plantilla.replace('__VERSION__', version).replace('__ARCHIVOS__', JSON.stringify(archivos)) });
    },
  };
}

export default defineConfig({ base: './', plugins: [react(), sinConexion()], build: { target: 'es2022' } });
