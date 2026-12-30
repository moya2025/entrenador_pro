import '@fontsource-variable/archivo/wdth.css';
import './estilos.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { arrancar } from './almacen';
import { App } from './App';
import { arrancarNube } from './nube';
import { arrancarLiga } from './auto';
import { alDia, equipoPreparado } from './preparado';
import { arrancarIA } from './ia/conexion';
import { arrancarPuente } from './puente';
import { enVista } from './componentes/ui';

arrancar().then(() => { const n = alDia(); createRoot(document.getElementById('raiz')!).render(<StrictMode><App /></StrictMode>); if (n) setTimeout(() => dispatchEvent(new CustomEvent('aviso', { detail: { t: equipoPreparado()?.sustituye ?? 'He puesto al día tu equipo: escudo, fotos, liga y plantilla', deshacer: true } })), 600); if (enVista) { arrancarNube().finally(alDia); arrancarLiga(); } else arrancarPuente(); arrancarIA(); });
if (import.meta.env.PROD && !enVista && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => { /* sin https no hay modo sin conexión */ });
