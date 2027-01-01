"""Recorrido completo en navegador. Uso: npm run build && npx vite preview --port 4173, y después python3 pruebas/recorrido.py [carpeta_de_capturas]"""
import json, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = 'http://localhost:4173/'
CAP = Path(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1] != '--rapido' else None
fallos = []
def ok(c, t):
    print(('ok    ' if c else 'FALLO ') + t)
    if not c: fallos.append(t)

DISP = {
    'movil': dict(viewport=dict(width=390, height=844), device_scale_factor=2, has_touch=True, is_mobile=True),
    'ipad': dict(viewport=dict(width=1180, height=820), device_scale_factor=1, has_touch=True, is_mobile=True),
    'ipadv': dict(viewport=dict(width=820, height=1180), device_scale_factor=1, has_touch=True, is_mobile=True),
    'android': dict(viewport=dict(width=1280, height=800), device_scale_factor=1, has_touch=True, is_mobile=True),
    'chico': dict(viewport=dict(width=320, height=640), device_scale_factor=2, has_touch=True, is_mobile=True),
}
PANT = ['inicio', 'agenda', 'equipo', 'equipo-mio', 'equipo-modelo', 'equipos', 'copia', 'seguimiento', 'persona', 'comunicar', 'charlas', 'mensajes', 'semana', 'sesiones', 'sesion', 'creador', 'creadas', 'disenador', 'tareas-base', 'tarea', 'porteros', 'jugadas', 'jugada-j-contra', 'jugada3d', 'liga', 'chat', 'partidos', 'partidos-minutos', 'partido', 'planes', 'plan', 'lamina', 'video', 'analisis', 'informes', 'curso', 'biblioteca', 'biblioteca-fuentes', 'asistente', 'propuestas', 'avisos', 'motores', 'conexion', 'instalar', 'conocer', 'gestiones', 'revision', 'programa', 'material', 'campo']

with sync_playwright() as p:
    nav = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for nombre, d in ({} if '--rapido' in sys.argv else DISP).items():
        ctx = nav.new_context(**d, locale='es-ES'); pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto(URL)
        if CAP: pg.screenshot(path=str(CAP / f'{nombre}-inicio.png'))
        pg.get_by_role('button', name='Ver un equipo de ejemplo').click(); pg.wait_for_selector('.portada')
        hoy = pg.evaluate("(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})()")
        for r in PANT:
            if r == 'campo': pg.goto(URL + '#inicio'); pg.get_by_role('link', name=re.compile('Empezar la sesión|Seguir')).click(); pg.wait_for_selector('.reloj')
            elif r == 'jugada3d': pg.get_by_role('button', name='3D', exact=True).click(); pg.wait_for_selector('.tres canvas'); pg.wait_for_timeout(500)
            elif r == 'sesion': pg.goto(URL + '#sesion-' + hoy)
            elif r == 'tarea': pg.goto(URL + '#tareas-base'); pg.locator('.tar').first.click(); pg.get_by_role('button', name='Hacer mi versión').click();  pg.wait_for_timeout(100)
            elif r == 'persona': pg.goto(URL + '#seguimiento'); pg.locator('a.persona').first.click()
            elif r == 'creadas': pg.goto(URL + '#creador'); pg.get_by_role('button', name='4 tareas para trabajar la presión tras pérdida').click()
            elif r == 'partido': pg.goto(URL + '#partidos'); pg.locator('a[href^="#partido-"]').first.click()
            elif r == 'plan': pg.goto(URL + '#planes'); pg.locator('a[href^="#plan-"]').first.click()
            elif r == 'lamina': pg.get_by_role('button', name='Presentar').click(); pg.get_by_role('button', name='Siguiente').click()
            elif r == 'analisis': pg.goto(URL + '#video'); pg.locator('a[href^="#video-"]').first.click()
            else: pg.goto(URL + '#' + r)
            pg.wait_for_timeout(120)
            m = pg.evaluate("""()=>{const w=innerWidth,sale=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>w+1&&!e.closest('.tabla,.lado,.oculto')&&!e.closest('svg')}).slice(0,3).map(e=>e.className||e.tagName);
              const peq=[...document.querySelectorAll('button,select,summary,nav a,input:not([type=checkbox]):not([type=range]):not([type=radio])')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&!e.closest('.oculto')&&getComputedStyle(e).visibility!=='hidden'&&(r.height<43.5||r.width<30)}).slice(0,4).map(e=>(e.textContent||e.type).slice(0,20)+Math.round(e.getBoundingClientRect().height));
              return {sale,peq,ancho:document.documentElement.scrollWidth-w}}""")
            ok(m['ancho'] <= 0 and not m['sale'], f'{nombre} {r}: nada se sale ({m["sale"]})')
            ok(not m['peq'], f'{nombre} {r}: botones con tamaño de dedo {m["peq"]}')
            if CAP: pg.screenshot(path=str(CAP / f'{nombre}-{r}.png'), full_page=nombre != 'ipad' and r not in ('comunicar', 'tareas-base', 'lamina'))
            if r == 'lamina': pg.get_by_role('button', name='Cerrar').click()
        for v in ['A quién', 'Cambio de plan']:
            pg.get_by_role('button', name=v).click(); ok(pg.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0, f'{nombre} {v}: cabe')
        pg.goto(URL + '#asistente'); pg.get_by_role('button', name='Letra más grande').click(); pg.get_by_role('button', name='Aprobar').first.click(); pg.goto(URL + '#inicio'); pg.wait_for_timeout(200)
        ok(pg.evaluate("document.documentElement.classList.contains('grande')&&document.documentElement.scrollWidth-innerWidth<=0"), f'{nombre}: la letra grande cabe')
        if CAP: pg.screenshot(path=str(CAP / f'{nombre}-grande.png'))
        ok(not errs, f'{nombre}: sin errores {errs[:2]}')
        ctx.close()

    # Funcionamiento, en un iPad
    ctx = nav.new_context(**DISP['ipad'], locale='es-ES', accept_downloads=True); pg = ctx.new_page(); errs = []; fuera = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('request', lambda r: fuera.append(r.url) if not r.url.startswith((URL, 'data:', 'blob:')) else None)
    pg.goto(URL); pg.get_by_role('button', name='Empezar con mi equipo').click()
    pg.get_by_label('Nombre del equipo').fill('Cadete de prueba'); pg.goto(URL + '#equipo')
    pg.get_by_role('button', name='Pegar una lista').click(); pg.locator('dialog textarea').fill('1 Álex, Portero\n4 Marcos, Central\nPau\n4 Repetido'); pg.get_by_role('button', name='Añadir a la plantilla').click()
    ok(pg.locator('.cromo').count() == 4, 'pegar una lista crea cuatro jugadores')
    ds = pg.locator('.cromo svg text').all_text_contents(); pg.locator('.cromo').first.click(); pg.get_by_label('Mote o sobrenombre').fill('Rayo'); pg.keyboard.press('Escape'); ok(pg.locator('.cromo:has-text("Rayo")').count() == 1, 'el mote se ve en la plantilla'); pg.get_by_role('button', name='Añadir jugador').click(); pg.keyboard.press('Escape'); pg.locator('.caja').get_by_role('button', name='Quitar').click(); ok(pg.locator('.cromo').count() == 4, 'quita las fichas vacías'); ok(len(set(ds)) == 4, f'sin dorsales repetidos {ds}')
    pg.goto(URL + '#inicio'); pg.get_by_role('link', name='Montar la sesión de hoy').click(); pg.wait_for_selector('article .tanteo')
    mins = sum(int(x.strip("'")) for x in pg.locator('article .tanteo').all_inner_texts()); ok(mins == 75, f'la sesión montada suma {mins}')

    # Programa, material, conocer, gestiones, convocatoria y compañero
    pg.goto(URL + '#equipo-mio'); pg.get_by_label('Categoría').select_option('juvenil'); pg.goto(URL + '#programa'); pg.get_by_role('button', name='Preparar las ocho sesiones').click(); ok(pg.get_by_role('link', name='Abrir la sesión').count() == 8, 'el programa reparte ocho sesiones')
    pg.get_by_role('link', name='Abrir la sesión').nth(1).click(); pg.wait_for_selector('.guion'); t = pg.inner_text('main'); ok('En qué fijarte' in t and 'Organización:' in t and 'Qué llevar' in t, 'la sesión trae charla, qué mirar, organización y material')
    pg.goto(URL + '#material'); pg.get_by_label('Miniporterías').fill('1'); ok('Te falta' in pg.inner_text('main'), 'avisa del material que falta')
    pg.goto(URL + '#conocer'); pg.get_by_role('button', name='Destaca').first.click(); ok(pg.get_by_role('button', name='Destaca').first.get_attribute('aria-pressed') == 'true', 'se valora con un toque')
    pg.goto(URL + '#gestiones'); pg.get_by_role('button', name='Añadir la lista de llegada').click(); ok(pg.locator('.gest').count() >= 15, 'carga la lista de llegada'); pg.locator('.gest input[type=checkbox]').first.click(); ok('Ver las 1 hechas' in pg.inner_text('main'), 'marca una gestión')
    pg.goto(URL + '#partidos'); pg.get_by_role('button', name='Preparar un partido').click(); pg.wait_for_selector('.conf'); pg.locator('.conf button').first.click(); ok('1 de 4 vienen' in pg.inner_text('main'), 'apunta quién viene'); pg.get_by_role('button', name='Crear cartel').click(); pg.wait_for_selector('img.cartel'); ok(True, 'dibuja el cartel'); pg.keyboard.press('Escape'); ok('wa.me' in pg.get_by_role('link', name='Abrir en WhatsApp').get_attribute('href'), 'el aviso sale para WhatsApp')
    pg.goto(URL + '#inicio'); pg.get_by_role('button', name='Pregúntame').click(); pg.get_by_role('button', name='¿Qué material necesito?').click(); pg.wait_for_selector('dialog .agente'); ok('balones' in pg.inner_text('dialog .agente'), 'el compañero contesta desde cualquier pantalla')
    pg.locator('dialog textarea').fill('Recuérdame pedir los petos el jueves'); pg.get_by_role('button', name='Enviar', exact=True).click(); pg.locator('dialog').get_by_role('button', name='Aprobar').click(); pg.wait_for_timeout(200); pg.get_by_role('button', name='Cerrar').first.click(); pg.goto(URL + '#gestiones'); ok('Pedir los petos' in pg.inner_text('main'), 'lo que apruebas se apunta')

    # Liga copiada de una web y chat del equipo (todo inventado)
    pg.goto(URL + '#liga'); pg.get_by_label('Lo que has copiado').fill("1\tRibera A\t9\t3\t3\t0\t0\t9\t1\t8\tG G G\n2\tLagos B\t6\t3\t2\t0\t1\t5\t3\t2\tP G G\n3\tMolino\t3\t3\t1\t0\t2\t3\t5\t-2\tG P P\n4\tPuerto Alto\t0\t3\t0\t0\t3\t1\t9\t-8\tP P P")
    pg.get_by_role('button', name='Leer', exact=True).click(); ok('Clasificación de 4 equipos' in pg.inner_text('main'), 'reconoce una clasificación copiada'); pg.get_by_role('button', name='Guardar', exact=True).click(); pg.get_by_role('button', name='Lagos B').click(); ok('Vais 2.º de 4, con 6 puntos' in pg.inner_text('main'), 'dice cómo vais en la liga')
    pg.goto(URL + '#chat'); ok(pg.get_by_role('link', name='Enviar al grupo').first.get_attribute('href').startswith('https://wa.me/?text='), 'el mensaje sale para WhatsApp'); pg.get_by_role('button', name='Leer respuestas').click()
    pg.get_by_label('Mensajes copiados').fill('[12/1, 19:05] Mamá del nuevo: Voy\n[12/1, 19:07] Uno más: No puedo'); pg.get_by_role('button', name='Leer mensajes').click(); ok('¿Quién es?' in pg.inner_text('main'), 'pregunta por los contactos que no conoce')
    q = pg.get_by_label('Quién es Mamá del nuevo'); q.select_option(index=1); ok(pg.get_by_label('Quién es Mamá del nuevo').count() == 0 and 'Mamá del nuevo' in pg.inner_text('main'), 'recuerda de quién es cada contacto')

    # Pizarra: añadir, dibujar, mover, borrar
    pg.goto(URL + '#disenador'); pg.get_by_role('button', name='Dibujar una tarea').click(); pg.wait_for_selector('.piz:not(.mini)'); pg.locator('.piz:not(.mini)').evaluate('e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-240)')
    n0 = pg.locator('.piz:not(.mini) g[tabindex]').count(); b = pg.locator('.piz:not(.mini)').bounding_box(); pt = lambda x, y: (b['x'] + b['width'] * x, b['y'] + b['height'] * y)
    pg.get_by_role('button', name='Jugador', exact=True).click(); b = pg.locator('.piz:not(.mini)').bounding_box(); pg.mouse.click(*pt(.3, .3)); pg.mouse.click(*pt(.6, .4))
    ok(pg.locator('.piz:not(.mini) g[tabindex]').count() == n0 + 2, 'tocar el campo coloca jugadores')
    pg.get_by_role('button', name='Acciones', exact=True).click(); pg.get_by_role('button', name='Pase', exact=True).click(); b = pg.locator('.piz:not(.mini)').bounding_box(); pg.mouse.move(*pt(.3, .3)); pg.mouse.down(); pg.mouse.move(*pt(.6, .4), steps=5); pg.mouse.up()
    ok(pg.locator('.piz:not(.mini) > g:not([tabindex])').count() >= 1, 'arrastrar dibuja un pase')
    pg.get_by_role('button', name='Mover', exact=True).click(); b = pg.locator('.piz:not(.mini)').bounding_box(); a = pg.locator('.piz:not(.mini) g[tabindex]').last.bounding_box()
    pg.mouse.move(a['x'] + a['width'] / 2, a['y'] + a['height'] / 2); pg.mouse.down(); pg.mouse.move(*pt(.8, .8), steps=6); pg.mouse.up(); z = pg.locator('.piz:not(.mini) g[tabindex]').last.bounding_box()
    ok(abs(z['x'] + z['width'] / 2 - pt(.8, .8)[0]) < 12, 'arrastrar mueve la ficha hasta el dedo')
    tarea = pg.url

    # Campo: reloj que sobrevive a recargar, asistencia, grupos, nota, cierre
    pg.goto(URL + '#inicio'); pg.get_by_role('link', name='Empezar la sesión').click(); r0 = pg.locator('.reloj').inner_text()
    pg.get_by_role('button', name='Empezar').click(); pg.wait_for_timeout(2300); r1 = pg.locator('.reloj').inner_text(); pg.reload(); pg.wait_for_selector('.reloj'); r2 = pg.locator('.reloj').inner_text()
    ok(r1 < r0 and r2 <= r1, f'el reloj sigue tras recargar ({r0}, {r1}, {r2})')
    pg.get_by_role('button', name='Pausa').click(); a = pg.locator('.reloj').inner_text(); pg.wait_for_timeout(1300); ok(a == pg.locator('.reloj').inner_text(), 'la pausa detiene el reloj')
    pg.evaluate("""()=>new Promise(k=>{const r=indexedDB.open('entrenador-pro');r.onsuccess=()=>{const t=r.result.transaction('estado','readwrite'),s=t.objectStore('estado'),g=s.get('actual');g.onsuccess=()=>{const e=g.result;e.campo.fin=Date.now()+1500;s.put(e,'actual')};t.oncomplete=()=>k()}})"""); pg.reload(); pg.wait_for_timeout(2600)
    ok(pg.locator('.reloj').inner_text() == '00:00' and pg.get_by_role('button', name='Repetir').is_visible(), 'al llegar a cero avisa y para')
    pg.get_by_role('button', name=re.compile('Lista')).click(); pg.locator('.asis button').first.click(); ok('Han venido 3 de 4' in pg.inner_text('.cuerpo'), 'pasa lista')
    pg.get_by_role('button', name='Repartir').click(); ok(pg.locator('.cuerpo .caja').count() == 2, 'reparte dos grupos')
    pg.get_by_role('button', name='Notas').click(); pg.locator('.cuerpo textarea').fill('Les cuesta girarse'); pg.get_by_role('button', name='Guardar nota').click(); ok('Les cuesta girarse' in pg.inner_text('.cuerpo'), 'guarda una nota')
    pg.get_by_role('button', name='Qué decir').click(); f1 = pg.locator('.osc .frase').inner_text(); pg.get_by_role('button', name='Otra', exact=True).click(); ok(f1 != pg.locator('.osc .frase').inner_text(), 'cambia de frase sin repetir')
    while pg.get_by_role('button', name='Siguiente').count(): pg.get_by_role('button', name='Siguiente').click()
    pg.get_by_role('button', name='Terminar').click(); pg.get_by_role('button', name='Funcionó', exact=True).first.click(); pg.locator('.asis.peq button').nth(6).click()
    ok('Respondidos: 1 de 3' in pg.inner_text('main'), 'guarda el esfuerzo'); pg.get_by_role('button', name='Guardar y cerrar la sesión').click(); pg.wait_for_selector('text=Sesión guardada')
    if CAP: pg.screenshot(path=str(CAP / 'cierre.png'))

    # Copia: la clave de IA no sale, y se recupera en otro dispositivo
    pg.goto(URL + '#motores'); pg.locator('main .cols select').first.select_option('openai'); pg.get_by_label('Clave').fill('CLAVE-SECRETA'); ok(pg.get_by_role('button', name='Probar conexión').is_disabled(), '«solo local» bloquea la nube')
    pg.goto(URL + '#copia')
    with pg.expect_download() as dl: pg.get_by_role('button', name='Guardar copia').click()
    copia = Path(dl.value.path()).read_text(); ok('CLAVE-SECRETA' not in copia and 'Marcos' in copia, 'la copia lleva los datos y no la clave')
    c2 = nav.new_context(**DISP['movil'], locale='es-ES'); p2 = c2.new_page(); p2.goto(URL); p2.get_by_role('button', name='Empezar con mi equipo').click(); p2.goto(URL + '#copia'); p2.locator('main textarea').fill('basura'); p2.get_by_role('button', name='Recuperar del texto').click(); ok('no es una copia válida' in p2.inner_text('main'), 'rechaza un texto que no es copia')
    p2.locator('main textarea').fill(copia); p2.get_by_role('button', name='Recuperar del texto').click(); p2.goto(URL + '#equipo'); ok(p2.locator('.cromo').count() == 4, 'la copia se recupera en otro dispositivo'); c2.close()

    # Jugadas: mover en pizarra y en 3D, pasos, animación
    pg.goto(URL + '#jugada-j-salida3'); pg.wait_for_selector('.tactico svg'); pg.wait_for_timeout(200)
    cen = lambda n: (lambda b: (b['x'] + b['width'] / 2, b['y'] + b['height'] / 2))(pg.get_by_role('button', name=n, exact=True).locator('.cuerpo-f').bounding_box())
    a = cen('Jugador 8'); pg.mouse.move(*a); pg.mouse.down(); pg.mouse.move(a[0] + 60, a[1] - 40, steps=8); pg.mouse.up(); z = cen('Jugador 8')
    ok(abs(z[0] - a[0] - 60) < 4 and abs(z[1] - a[1] + 40) < 4, 'la ficha sigue al dedo en el campo'); ok('mi versión' in pg.get_by_label('Nombre de la jugada').input_value() and 'j-salida3' not in pg.url, 'tocar una jugada de la biblioteca crea tu versión')
    pg.get_by_role('button', name='Deshacer').first.click(); y = cen('Jugador 8'); ok(abs(y[0] - a[0]) < 2, 'deshacer devuelve la ficha')
    np_ = pg.locator('.pasos button[aria-label^=Paso]').count(); pg.get_by_role('button', name='Añadir paso').click(); ok(pg.locator('.pasos button[aria-label^=Paso]').count() == np_ + 1, 'añade un paso')
    pg.get_by_role('button', name='Paso 1').click(); pg.get_by_role('button', name='Ver la jugada').click(); pg.wait_for_timeout(1200); ok(pg.get_by_role('button', name='Parar').count() == 1, 'la jugada se anima'); pg.get_by_role('button', name='Parar').click()
    pg.get_by_role('button', name='Paso 1').click(); pg.get_by_role('button', name='3D', exact=True).click(); pg.wait_for_selector('.tres canvas'); pg.get_by_role('button', name='Desde arriba').click(); pg.wait_for_timeout(900)
    b = pg.locator('.tres canvas').bounding_box(); leer = "()=>new Promise(k=>{const r=indexedDB.open('entrenador-pro');r.onsuccess=()=>{const g=r.result.transaction('estado').objectStore('estado').get('actual');g.onsuccess=()=>{r.result.close();k(g.result.jugadas[0].pasos[0].pos)}}})"
    p0 = pg.evaluate(leer); cx, cy = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2; pg.wait_for_timeout(100)
    # El rival 6 está casi en el centro; se busca su posición con la escala del campo visto desde arriba.
    alto = 2 * __import__('math').tan(__import__('math').radians(21)) * max(68 * 1.42, 105 * 1.42 / (b['width'] / b['height'])); esc = b['height'] / alto; px = lambda q: (cx + (q[0] - 50) / 100 * 105 * esc, cy + (q[1] - 50) / 100 * 68 * esc)
    o1 = px(p0['P9']); pg.mouse.move(*o1); pg.mouse.down(); pg.mouse.move(o1[0] - 70, o1[1] + 50, steps=6); pg.mouse.up(); pg.wait_for_timeout(300); p1 = pg.evaluate(leer); ok(abs(p1['P9'][0] - p0['P9'][0]) > 4, f'en 3D también se arrastra ({p0["P9"]} a {p1["P9"]})')
    with pg.expect_download() as dl: pg.get_by_role('button', name='Guardar foto').click()
    ok(Path(dl.value.path()).stat().st_size > 20000, 'guarda una foto de la jugada')
    with pg.expect_download(timeout=60000) as dl: pg.get_by_role('button', name='Guardar vídeo').click()
    ok(Path(dl.value.path()).stat().st_size > 50000, f'guarda un vídeo ({dl.value.suggested_filename})')

    # Asistente: nada cambia sin aprobar; PIN; deshacer
    pg.goto(URL + '#asistente'); pg.get_by_label('Tu mensaje').fill('Pon las sesiones de 80 minutos'); pg.get_by_role('button', name='Enviar').click(); pg.wait_for_selector('.propuesta'); dur = lambda: pg.evaluate(leer.replace('.jugadas[0].pasos[0].pos', '.equipo.duracion')); antes = dur(); ok(antes != 80, 'pedir no cambia nada')
    pg.get_by_role('button', name='Quién decide').click(); pg.get_by_label('PIN de 4 a 8 cifras').fill('4821'); pg.get_by_role('button', name='Activar el PIN').click(); pg.wait_for_selector('text=PIN activado.')
    pg.get_by_role('button', name=re.compile('^Propuestas')).click(); pg.get_by_role('button', name='Aprobar').first.click(); pg.get_by_label('PIN').fill('1111'); pg.get_by_role('button', name='Firmar').click(); pg.wait_for_selector('text=El PIN no es correcto'); ok(dur() == antes, 'un PIN equivocado no aprueba')
    pg.wait_for_timeout(2100); pg.get_by_label('PIN').fill('4821'); pg.get_by_role('button', name='Firmar').click(); pg.wait_for_timeout(500); ok(dur() == 80, 'con el PIN, se aplica')
    pg.get_by_role('button', name='Historial').click(); pg.get_by_role('button', name='Deshacer', exact=True).first.click(); pg.get_by_label('PIN').fill('4821'); pg.get_by_role('button', name='Firmar').click(); pg.wait_for_timeout(500); ok(dur() == antes, 'y se puede deshacer')
    pg.goto(URL + '#biblioteca-fuentes'); pg.get_by_role('button', name='Escribir un apunte').click(); pg.get_by_label('Título').fill('Saque de puerta en nuestro club'); pg.locator('dialog textarea').fill('Siempre en corto al central izquierdo.'); pg.get_by_label('De dónde sale').fill('Reunión del club'); pg.get_by_role('button', name='Guardar apunte').click()
    pg.goto(URL + '#asistente'); pg.get_by_label('Tu mensaje').fill('¿Cómo hacemos el saque de puerta en el club?'); pg.get_by_role('button', name='Enviar').click(); pg.wait_for_timeout(300); ok('Reunión del club' in pg.inner_text('.charla'), 'responde con tus apuntes y los cita')

    # Sin conexión
    pg.evaluate('navigator.serviceWorker.ready.then(()=>1)'); pg.reload(); pg.wait_for_timeout(600); ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(500)
    ok(pg.locator('.lado').count() == 1, 'abre sin conexión'); pg.goto(tarea); pg.wait_for_timeout(400); pg.wait_for_selector('.piz:not(.mini)', timeout=4000); ok(pg.locator('.piz:not(.mini)').count() == 1, 'mis tareas están sin conexión')
    ok(pg.evaluate("document.fonts.load('700 16px \"Archivo Variable\"', 'año').then(f=>f.length>0&&f.every(x=>x.status==='loaded'))"), 'la letra también está sin conexión'); ctx.set_offline(False)
    ctx.set_offline(True); pg.goto(URL + '#jugada-j-contra'); pg.reload(); pg.get_by_role('button', name='3D', exact=True).click(); pg.wait_for_selector('.tres canvas'); ok(True, 'el campo en 3D abre sin conexión'); ctx.set_offline(False)
    ok(not fuera, f'ninguna petición a otros sitios {fuera[:2]}'); ok(not errs, f'sin errores {errs[:2]}')

    # IA local simulada: Ollama en la misma máquina. Contesta según lo que se le pide.
    T = {'titulo': 'Tarea de la IA', 'reglas': 'Conservan y salen por fuera', 'momento': 'org_of', 'largo': 30, 'ancho': 20, 'series': 3, 'minutos': 4, 'pausa': 1, 'fichas': [{'e': 'propio', 'n': '5', 'x': 20, 'y': 50}, {'e': 'rival', 'n': '9', 'x': 60, 'y': 50}], 'normas': ['Dos toques'], 'contenidos': ['progresar']}
    vistos = []
    def ia(r):
        q = r.request.post_data or ''; vistos.append(q); f = re.findall(r'(\d{4}-\d\d-\d\d) \S* ?entreno', q)
        x = {'respuesta': 'Hecho', 'crear': [T, {**T, 'titulo': 'Otra de la IA'}]} if 'Eres el creador' in q else {'respuesta': 'Cambiada', 'tarea': {**T, 'titulo': 'Cambiada por la IA'}} if 'Eres el diseñador' in q else {'prioridades': [{'t': 'Salir por fuera', 'porque': 'Costó', 'de': 'propio'}], 'dias': {d: {'objetivo': 'Objetivo de la IA', 'contenidos': ['progresar'], 'rpe': 6, 'porque': 'Toca'} for d in f}} if 'Planificas la semana' in q else {'titulo': 'Plan de la IA', 'objetivos': ['Uno'], 'conBalon': ['Por fuera'], 'sinBalon': ['Juntos'], 'charla': ['Vamos']} if 'Preparas el plan' in q else {'abrir': 'Hola de la IA', 'preguntas': ['¿Qué tal?'], 'decir': ['Confío en ti'], 'evitar': ['Comparar'], 'acuerdo': 'Uno', 'siguiente': 'El lunes'} if 'preparar una conversación' in q else {'resumen': 'Resumen de la IA', 'fases': [{'t': 'Sin balón', 'hace': 'Espera', 'sufre': 'La espalda', 'haria': 'Correr'}], 'ideas': ['Ir por fuera']} if 'Eres analista' in q else 'Charla de la IA'
        t = x if isinstance(x, str) else json.dumps(x)
        r.fulfill(status=200, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}, content_type='application/json', body=json.dumps({'data': [{'id': 'modelo-a'}]} if 'models' in r.request.url else {'choices': [{'message': {'content': t}}]}))
    pg.route('http://localhost:11434/**', ia)
    pg.goto(URL + '#motores'); pg.locator('main .cols select').first.select_option('ollama'); pg.get_by_role('button', name='Probar conexión').click(); pg.wait_for_selector('text=1 modelos disponibles'); pg.get_by_role('button', name='Usar este motor').click()
    def con_ia(g):
        g.goto(URL + '#creador'); g.get_by_label('Qué tareas quieres').fill('Salida de balón para Marcos'); g.get_by_role('button', name='Pedir', exact=True).click(); g.wait_for_selector('text=Otra de la IA'); ok(g.locator('.creador article').count() == 2, 'la IA crea dos tareas numeradas')
        g.get_by_role('button', name='Abrir en la pizarra').first.click(); g.wait_for_selector('.disenador'); ok(g.get_by_label('Nombre', exact=True).input_value() == 'Tarea de la IA', 'se abre en el diseñador'); g.get_by_label('Pide cambios').fill('Para 12'); g.get_by_role('button', name='Aplicar cambios').click(); g.wait_for_function("document.querySelector('.nombre-g').value==='Cambiada por la IA'"); g.get_by_role('button', name='Deshacer').first.click(); ok(g.get_by_label('Nombre', exact=True).input_value() == 'Tarea de la IA', 'el cambio de la IA se puede deshacer')
        g.goto(URL + '#semana'); g.get_by_role('button', name='Siguiente').click(); g.get_by_role('button', name='Proponer con IA').click(); g.wait_for_selector('text=Objetivo de la IA'); ok(True, 'la IA propone la semana')
        g.goto(URL + '#planes'); g.get_by_role('button', name='Generar con IA').click(); g.wait_for_selector('h1:has-text("Plan de la IA")'); ok(True, 'la IA escribe el plan')
        g.goto(URL + '#seguimiento'); g.locator('a.persona').first.click(); g.get_by_role('button', name='Preparar con IA').click(); g.wait_for_selector('text=Hola de la IA'); ok(True, 'la IA prepara una conversación')
        g.goto(URL + '#charlas'); g.get_by_role('button', name='Escribir con IA').click(); g.wait_for_function("[...document.querySelectorAll('textarea')].some(x=>x.value.includes('Charla de la IA'))"); ok(True, 'la IA escribe la charla')
    con_ia(pg)
    # Conversación con IA local simulada
    pg.unroute('http://localhost:11434/**'); vistos.clear()
    pg.route('http://localhost:11434/**', lambda r: (vistos.append(r.request.post_data), r.fulfill(status=200, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}, content_type='application/json', body=json.dumps({'choices': [{'message': {'content': json.dumps({'respuesta': 'Prueba esta pared.', 'propuestas': [{'titulo': 'Pared por dentro', 'porque': 'Su central salta siempre', 'cambio': {'tipo': 'jugada', 'jugada': {'titulo': 'Pared', 'momento': 'org_of', 'sistema': '1-4-3-3', 'rival': '1-4-4-2', 'pasos': [{'t': 'Pase', 'm': {'B': [57, 48], 'P9': [56, 48]}}, {'t': 'Devuelve', 'm': {'B': [70, 40], 'P10': [69, 40]}}]}}}]})}}]})))[1])
    pg.goto(URL + '#asistente'); pg.get_by_label('Tu mensaje').fill('Dame una idea para atacar por dentro a su doble pivote'); pg.get_by_role('button', name='Enviar').click(); pg.wait_for_selector('text=Prueba esta pared.'); ok(pg.locator('.charla .propuesta .tactico').count() == 1, 'la IA propone una jugada y se ve dibujada'); ok(vistos and 'Marcos' not in (vistos[-1] or ''), 'el motor no recibe nombres de jugadores')

    # Todo lo demás, con el equipo de ejemplo
    ctx = nav.new_context(**DISP['android'], locale='es-ES', accept_downloads=True); g = ctx.new_page(); errs = []; g.on('pageerror', lambda e: errs.append(str(e))); g.goto(URL); g.get_by_role('button', name='Ver un equipo de ejemplo').click()
    dato = lambda c: g.evaluate("c=>new Promise(k=>{const r=indexedDB.open('entrenador-pro');r.onsuccess=()=>{const g=r.result.transaction('estado').objectStore('estado').get('actual');g.onsuccess=()=>{r.result.close();k(new Function('e','return '+c)(g.result))}}})", c)
    g.goto(URL + '#semana'); g.get_by_role('button', name='Siguiente').click(); g.get_by_role('button', name='Proponer la semana').click(); g.get_by_role('button', name=re.compile('^Preparar l')).click(); g.wait_for_timeout(300); ok(dato('e.semanas.length') == 2 and dato('e.sesiones.length') >= 7, 'propone la semana y prepara sus sesiones')
    g.goto(URL + '#creador'); g.get_by_label('Qué tareas quieres').fill('3 tareas de finalización'); g.keyboard.press('Enter'); g.wait_for_selector('.creador article'); g.get_by_role('button', name='Crear sesión con ellas').click(); g.locator('dialog .op').first.click(); g.wait_for_selector('article .tanteo'); ok(g.locator('article.hoja').count() >= 3, 'del creador sale una sesión')
    g.get_by_label('Cambiar por').first.select_option(index=5); ok(True, 'se cambia una tarea por otra')
    # Partido en directo
    g.goto(URL + '#partidos'); g.locator('a:has-text("CF Ribera")').first.click(); g.get_by_role('button', name='Once', exact=True).click(); ok(g.locator('.piz text').count() >= 22, 'el once está dibujado')
    g.get_by_role('button', name='En directo').click(); g.get_by_role('button', name='Empezar el partido').click(); g.wait_for_timeout(1300); g.get_by_role('button', name='Gol nuestro').click(); g.locator('dialog .asis button').nth(8).click(); g.locator('dialog .asis button').nth(3).click(); ok(g.locator('.grande-t').first.inner_text() == '1 - 0', 'apunta un gol con su pase')
    g.get_by_role('button', name='Cambio', exact=True).click(); g.locator('dialog .asis button').nth(2).click(); g.locator('dialog .asis button').first.click(); ok('Entra' in g.inner_text('main'), 'hace un cambio')
    g.reload(); g.wait_for_selector('.reloj'); ok(g.locator('.grande-t').first.inner_text() == '1 - 0', 'el partido sigue tras recargar')
    g.get_by_role('button', name='Acabar la parte 1').click(); g.get_by_role('button', name='Empezar la parte 2').click(); g.wait_for_timeout(1200); g.get_by_role('button', name='Terminar el partido').click(); g.wait_for_selector('text=Tres prioridades'); g.get_by_label('Prioridad 1').fill('Apretar antes'); g.goto(URL + '#inicio'); ok('Apretar antes' in g.inner_text('main'), 'las prioridades llegan al inicio')
    # Plan, presentación y PDF
    g.goto(URL + '#planes'); g.get_by_role('button', name='Montar con mis datos').click(); g.wait_for_selector('h2:has-text("Objetivos")'); g.get_by_role('button', name='Presentar').click(); n = int(re.search(r'de (\d+)', g.locator('.mandos strong').inner_text())[1]); g.keyboard.press('ArrowRight'); ok(n >= 6 and g.locator('.mandos strong').inner_text().startswith('2'), f'la presentación tiene {n} láminas y pasa con el teclado')
    pdf = g.pdf(width='1280px', height='720px', print_background=True); hojas = pdf.count(b'/Type /Page') - pdf.count(b'/Type /Pages'); ok(n <= hojas <= n + 1, f'el PDF sale con {hojas} hojas'); Path('/tmp/plan.pdf').write_bytes(pdf); g.get_by_role('button', name='Cerrar').click()
    # Seguimiento
    g.goto(URL + '#seguimiento'); g.locator('a.persona:has-text("Saúl")').click(); g.get_by_role('button', name='Preparar', exact=True).first.click(); ok(g.locator('main .di').count() == 1, 'prepara un guion'); g.get_by_label('Qué se dijo').fill('Está más contento'); g.get_by_label('Qué habéis acordado').fill('Encarar cuatro veces'); g.get_by_role('button', name='Guardar', exact=True).click(); ok('Encarar cuatro veces' in g.inner_text('aside'), 'guarda la charla y su acuerdo')
    g.goto(URL + '#charlas'); g.get_by_role('button', name='Antes del partido').click(); g.get_by_role('button', name='Montar una charla').click(); ok(len(g.get_by_label('Charla', exact=True).input_value()) > 60, 'monta una charla')
    # Curso
    g.goto(URL + '#curso'); g.get_by_role('button', name=re.compile('Empezar|Crear')).first.click(); g.wait_for_timeout(200); ok(dato('e.curso.empezado') is True, 'empieza el registro del curso')
    if CAP: g.screenshot(path=str(CAP / 'curso-empezado.png'), full_page=True)
    # Vídeo de verdad: se genera uno, se marca, se dibuja y se corta
    v = g.evaluate("""async()=>{const l=document.createElement('canvas');l.width=640;l.height=360;const c=l.getContext('2d'),r=new MediaRecorder(l.captureStream(25),{mimeType:'video/webm'}),b=[];r.ondataavailable=e=>b.push(e.data);const f=new Promise(k=>r.onstop=k);r.start(200);for(let i=0;i<75;i++){c.fillStyle='#1b7a55';c.fillRect(0,0,640,360);c.fillStyle='#fff';c.beginPath();c.arc(40+i*7,180,14,0,7);c.fill();await new Promise(k=>setTimeout(k,40))}r.stop();await f;return [...new Uint8Array(await new Blob(b).arrayBuffer())]}"""); Path('/tmp/partido.webm').write_bytes(bytes(v))
    g.goto(URL + '#video'); g.locator('input[type=file]').set_input_files('/tmp/partido.webm'); g.get_by_label('Equipo que analizas').fill('CD Prueba'); g.get_by_role('button', name='Empezar el análisis').click(); g.wait_for_selector('video'); g.wait_for_function("document.querySelector('video').videoWidth>0"); g.get_by_role('button', name='Contraataque').click(); g.get_by_role('button', name='Ocasión').click(); ok('Lista (2)' in g.inner_text('.pest'), 'marca jugadas sobre el vídeo')
    g.get_by_role('button', name='Dibujar y capturar').click(); b = g.locator('canvas').bounding_box(); g.mouse.move(b['x'] + 60, b['y'] + 60); g.mouse.down(); g.mouse.move(b['x'] + 200, b['y'] + 120, steps=4); g.mouse.up(); g.get_by_role('button', name='Guardar captura').click(); g.wait_for_selector('figure img'); ok(True, 'dibuja y guarda una captura')
    g.get_by_role('button', name=re.compile('^Lista')).click()
    with g.expect_download(timeout=60000) as dl: g.get_by_role('button', name='Unir en un vídeo').click()
    ok(Path(dl.value.path()).stat().st_size > 5000, f'une las jugadas en un vídeo ({dl.value.suggested_filename})')
    g.get_by_role('button', name='Informe', exact=True).click(); g.get_by_role('button', name='Ver como presentación').click(); ok(g.locator('.presenta').count() == 1, 'el análisis se presenta en láminas'); g.get_by_role('button', name='Cerrar').click()
    # Colores, varios equipos y PNG de la pizarra
    g.goto(URL + '#equipo-mio'); g.get_by_role('button', name='Granate y cielo').click(); g.wait_for_timeout(150); ok(g.evaluate("getComputedStyle(document.querySelector('.marco')).getPropertyValue('--uno').trim()") == '#7a1733', 'la aplicación toma los colores del club')
    g.goto(URL + '#equipos'); g.get_by_label('Nombre').fill('Alevín femenino'); g.get_by_role('button', name='Crear y abrir').click(); g.wait_for_timeout(400); ok(dato('e.equipo.nombre+e.jugadores.length+e.equipo.categoria') == 'Alevín femenino0alevin', 'crea otro equipo, vacío y con su categoría'); g.goto(URL + '#equipos'); g.get_by_role('button', name='Abrir', exact=True).click(); g.wait_for_timeout(400); ok(dato('e.jugadores.length') == 18, 'y vuelve al primero con todo'); g.reload(); g.goto(URL + '#equipos'); ok('Alevín femenino' in g.inner_text('main'), 'los dos equipos siguen tras recargar')
    g.goto(URL + '#disenador'); g.locator('.tar').first.click()
    with g.expect_download() as dl: g.get_by_role('button', name='Imagen').click()
    ok(Path(dl.value.path()).stat().st_size > 8000, 'la pizarra se guarda como imagen'); g.get_by_role('button', name='Animar').click(); g.wait_for_timeout(300); ok(g.get_by_role('button', name='Parar').count() + g.get_by_role('button', name='Animar').count() == 1, 'la pizarra se anima')
    ok(not errs, f'sin errores en el recorrido completo {errs[:2]}'); ctx.close()

    # Dentro de Claude: la IA es la cuenta de quien la abre, sin claves
    ctx = nav.new_context(**DISP['ipad'], locale='es-ES'); m = ctx.new_page(); ctx.add_init_script("""if(self!==top){const T={titulo:'Tarea de Claude',reglas:'Conservan y salen por fuera',momento:'org_of',largo:30,ancho:20,series:3,minutos:4,pausa:1,fichas:[{e:'propio',n:'5',x:20,y:50}]};window.pedido=[];const f=async(x,o)=>{window.pedido.push(JSON.stringify(x));return{text:JSON.stringify({respuesta:'Hecho con tu cuenta',crear:[T]}),truncated:false}};f.limits=async()=>({images:{maxCount:8}});const K='nube-prueba',lee=()=>JSON.parse(localStorage.getItem(K)||'{}'),pon=x=>localStorage.setItem(K,JSON.stringify(x));const doc=i=>({get:async()=>{const d=lee()[i];return{exists:!!d,data:()=>d,metadata:{fromCache:false}}},set:async v=>{const x=lee();x[i]=v;pon(x)},delete:async()=>{const x=lee();delete x[i];pon(x)}});window.claude={use:async n=>n==='sample'?f:n==='db'?{collection:c=>({doc:i=>doc(c+'/'+i)})}:n==='user'?{id:async()=>'yo'}:n==='downloads'?{save:async x=>{window.guardado=x.filename}}:null}}"""); m.route('**/marco.html', lambda r: r.fulfill(content_type='text/html', body=f'<iframe src="{URL}" style="width:1160px;height:800px;border:0"></iframe>')); m.goto(URL + 'marco.html'); f = m.frame_locator('iframe'); f.get_by_role('button', name='Ver un equipo de ejemplo').click()
    f.locator('.pie-l:has-text("Claude, con tu cuenta")').wait_for(state='attached'); f.locator('.lado a[href="#creador"]').click(); f.get_by_label('Qué tareas quieres').fill('Rondo para Marcos y Saúl'); f.get_by_role('button', name='Pedir', exact=True).click(); f.locator('text=Hecho con tu cuenta').wait_for(); fr = m.frames[1]; ped = fr.evaluate('window.pedido.join()'); ok('Tarea de Claude' in f.locator('main').inner_text(), 'dentro de Claude crea tareas con tu cuenta'); ok(not re.search('Marcos|Saúl', ped), 'y no recibe nombres'); f.get_by_role('button', name='Ver ficha').click(); f.locator('dialog').get_by_role('button', name='Imprimir o PDF').click(); m.wait_for_timeout(300); ok((fr.evaluate('window.guardado') or '').endswith('.html'), 'dentro de Claude guarda la ficha como archivo')
    # La copia en la cuenta: se activa, viaja a otro dispositivo, avisa del conflicto y se borra
    va = lambda q, h: (q.evaluate(f"location.hash='{h}'"), m.wait_for_timeout(250)); f.locator('dialog').get_by_role('button', name='Cerrar').click(); va(fr, 'equipo-mio'); f.get_by_role('button', name='Empezar con mi equipo').click(); f.get_by_label('Nombre del equipo').fill('Mi alevín'); va(fr, 'equipo'); f.get_by_role('button', name='Añadir jugador').click(); f.locator('dialog').get_by_label('Nombre', exact=True).first.fill('Nora'); f.locator('dialog').get_by_role('button', name='Cerrar').click()
    ok(m.evaluate("localStorage.getItem('nube-prueba')") is None, 'nada sale del dispositivo hasta que lo activas'); va(fr, 'conexion'); f.get_by_role('button', name='Guardar en mi cuenta').click(); f.locator('text=Todo guardado').wait_for()
    borra_local = "()=>new Promise(k=>{const r=indexedDB.open('entrenador-pro');r.onsuccess=()=>{const t=r.result.transaction('estado','readwrite');t.objectStore('estado').clear();t.oncomplete=()=>{r.result.close();k()}}})"; fr.evaluate(borra_local); m.reload(); f = m.frame_locator('iframe'); f.locator('.portada').wait_for(); fr = m.frames[1]; va(fr, 'equipo'); ok((f.get_by_role('button', name='Editar en tabla').click(), f.locator('.plantilla input').first.input_value())[1] == 'Nora', 'en otro dispositivo aparece todo')
    m.evaluate("()=>{const x=JSON.parse(localStorage.getItem('nube-prueba'));const k=Object.keys(x).find(y=>y.endsWith('portada'));x[k].rev+=5;localStorage.setItem('nube-prueba',JSON.stringify(x))}"); f.locator('.plantilla input').first.fill('Nora B'); va(fr, 'conexion'); f.get_by_role('button', name='Guardar ahora').click(); f.locator('text=dos dispositivos a la vez').wait_for(); ok(True, 'si cambias en dos sitios, pregunta'); f.get_by_role('button', name='Lo de este dispositivo').click(); f.locator('text=Todo guardado').wait_for()
    f.get_by_role('button', name='Dejar de guardar').click(); f.get_by_role('button', name='Sí, borrarla').click(); f.get_by_role('button', name='Guardar en mi cuenta').wait_for(); ok(m.evaluate("localStorage.getItem('nube-prueba')") == '{}', 'y se borra de la cuenta')
    nav.close()
print('\nFALLOS:', len(fallos)); [print(' -', f) for f in fallos]; sys.exit(bool(fallos))
