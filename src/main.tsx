import '@fontsource-variable/archivo/wdth.css';
import './estilos.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { arrancar } from './almacen';
import { App } from './App';
import { arrancarNube } from './nube';
import { arrancarIA } from './ia/conexion';
import { arrancarPuente } from './puente';
import { enVista } from './componentes/ui';

arrancar().then(() => { createRoot(document.getElementById('raiz')!).render(<StrictMode><App /></StrictMode>); if (enVista) arrancarNube(); else arrancarPuente(); arrancarIA(); });
if (import.meta.env.PROD && !enVista && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => { /* sin https no hay modo sin conexión */ });
