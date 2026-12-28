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
PANT = ['hoy', 'entrenar', 'sesion', 'tarea', 'equipo', 'equipo-mio', 'copia', 'comunicar', 'biblioteca', 'biblioteca-fuentes', 'jugadas', 'jugada-j-contra', 'jugada3d', 'asistente', 'propuestas', 'mas', 'instalar', 'motores', 'campo']

with sync_playwright() as p:
    nav = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for nombre, d in ({} if '--rapido' in sys.argv else DISP).items():
        ctx = nav.new_context(**d, locale='es-ES'); pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto(URL)
        if CAP: pg.screenshot(path=str(CAP / f'{nombre}-inicio.png'))
        pg.get_by_role('button', name='Ver un equipo de ejemplo').click(); pg.wait_for_selector('.bloques')
        hoy = pg.evaluate("(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})()")
        for r in PANT:
            if r == 'campo': pg.goto(URL + '#hoy'); pg.get_by_role('link', name=re.compile('Empezar la sesión|Seguir')).click(); pg.wait_for_selector('.reloj')
            elif r == 'jugada3d': pg.get_by_role('button', name='3D', exact=True).click(); pg.wait_for_selector('.tres canvas'); pg.wait_for_timeout(500)
            elif r == 'sesion': pg.goto(URL + '#sesion-' + hoy)
            elif r == 'tarea': pg.goto(URL + '#entrenar'); pg.locator('.tar').first.click(); pg.get_by_role('button', name='Hacer mi versión').click();  pg.wait_for_timeout(100)
            else: pg.goto(URL + '#' + r)
            pg.wait_for_timeout(120)
            m = pg.evaluate("""()=>{const w=innerWidth,sale=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>w+1&&!e.closest('.pest')&&!e.closest('svg')}).slice(0,3).map(e=>e.className||e.tagName);
              const peq=[...document.querySelectorAll('button,select,summary,nav a,input:not([type=checkbox]):not([type=range])')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.height<43.5||r.width<30)}).slice(0,4).map(e=>(e.textContent||e.type).slice(0,20)+Math.round(e.getBoundingClientRect().height));
              return {sale,peq,ancho:document.documentElement.scrollWidth-w}}""")
            ok(m['ancho'] <= 0 and not m['sale'], f'{nombre} {r}: nada se sale ({m["sale"]})')
            ok(not m['peq'], f'{nombre} {r}: botones con tamaño de dedo {m["peq"]}')
            if CAP: pg.screenshot(path=str(CAP / f'{nombre}-{r}.png'), full_page=nombre != 'ipad' and r != 'comunicar' and r != 'entrenar')
        for v in ['A quién', 'Cambio de plan']:
            pg.get_by_role('button', name=v).click(); ok(pg.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0, f'{nombre} {v}: cabe')
        pg.goto(URL + '#asistente'); pg.get_by_role('button', name='Letra más grande').click(); pg.get_by_role('button', name='Aprobar').first.click(); pg.goto(URL + '#hoy'); pg.wait_for_timeout(200)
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
    ok(pg.locator('.jug').count() == 4, 'pegar una lista crea cuatro jugadores')
    ds = pg.locator('.jug .dor').all_inner_texts(); ok(len(set(ds)) == 4, f'sin dorsales repetidos {ds}')
    pg.goto(URL + '#hoy'); pg.get_by_role('button', name='Montar una sesión para hoy').click(); pg.wait_for_selector('.bloques')
    mins = sum(int(x.strip("'")) for x in pg.locator('.bloques b').all_inner_texts()); ok(mins == 75 or mins == 90, f'la sesión montada suma {mins}')

    # Pizarra: añadir, dibujar, mover, borrar
    pg.goto(URL + '#entrenar'); pg.get_by_role('button', name='Dibujar una tarea').click(); pg.wait_for_selector('.piz:not(.mini)'); pg.locator('.piz').evaluate('e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-160)')
    n0 = pg.locator('.piz g[tabindex]').count(); b = pg.locator('.piz').bounding_box(); pt = lambda x, y: (b['x'] + b['width'] * x, b['y'] + b['height'] * y)
    pg.get_by_role('button', name='Jugador', exact=True).click(); b = pg.locator('.piz').bounding_box(); pg.mouse.click(*pt(.3, .3)); pg.mouse.click(*pt(.6, .4))
    ok(pg.locator('.piz g[tabindex]').count() == n0 + 2, 'tocar el campo coloca jugadores')
    pg.get_by_role('button', name='Pase', exact=True).click(); b = pg.locator('.piz').bounding_box(); pg.mouse.move(*pt(.3, .3)); pg.mouse.down(); pg.mouse.move(*pt(.6, .4), steps=5); pg.mouse.up()
    ok(pg.locator('.piz > g:not([tabindex])').count() >= 1, 'arrastrar dibuja un pase')
    pg.get_by_role('button', name='Mover', exact=True).click(); b = pg.locator('.piz').bounding_box(); a = pg.locator('.piz g[tabindex]').last.bounding_box()
    pg.mouse.move(a['x'] + a['width'] / 2, a['y'] + a['height'] / 2); pg.mouse.down(); pg.mouse.move(*pt(.8, .8), steps=6); pg.mouse.up(); z = pg.locator('.piz g[tabindex]').last.bounding_box()
    ok(abs(z['x'] + z['width'] / 2 - pt(.8, .8)[0]) < 12, 'arrastrar mueve la ficha hasta el dedo')
    tarea = pg.url

    # Campo: reloj que sobrevive a recargar, asistencia, grupos, nota, cierre
    pg.goto(URL + '#hoy'); pg.get_by_role('link', name='Empezar la sesión').click(); r0 = pg.locator('.reloj').inner_text()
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
    p2.locator('main textarea').fill(copia); p2.get_by_role('button', name='Recuperar del texto').click(); p2.goto(URL + '#equipo'); ok(p2.locator('.jug').count() == 4, 'la copia se recupera en otro dispositivo'); c2.close()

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
    pg.get_by_role('button', name='Historial').click(); pg.get_by_role('button', name='Deshacer', exact=True).click(); pg.get_by_label('PIN').fill('4821'); pg.get_by_role('button', name='Firmar').click(); pg.wait_for_timeout(500); ok(dur() == antes, 'y se puede deshacer')
    pg.goto(URL + '#biblioteca-fuentes'); pg.get_by_role('button', name='Escribir un apunte').click(); pg.get_by_label('Título').fill('Saque de puerta en nuestro club'); pg.locator('dialog textarea').fill('Siempre en corto al central izquierdo.'); pg.get_by_label('De dónde sale').fill('Reunión del club'); pg.get_by_role('button', name='Guardar apunte').click()
    pg.goto(URL + '#asistente'); pg.get_by_label('Tu mensaje').fill('¿Cómo hacemos el saque de puerta en el club?'); pg.get_by_role('button', name='Enviar').click(); pg.wait_for_timeout(300); ok('Reunión del club' in pg.inner_text('.charla'), 'responde con tus apuntes y los cita')

    # Sin conexión
    pg.evaluate('navigator.serviceWorker.ready.then(()=>1)'); pg.reload(); pg.wait_for_timeout(600); ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(500)
    ok(pg.locator('header.cab').count() == 1, 'abre sin conexión'); pg.goto(tarea); pg.wait_for_timeout(400); pg.wait_for_selector('.piz', timeout=4000); ok(pg.locator('.piz').count() == 1, 'mis tareas están sin conexión')
    ok(pg.evaluate("document.fonts.load('700 16px \"Archivo Variable\"', 'año').then(f=>f.length>0&&f.every(x=>x.status==='loaded'))"), 'la letra también está sin conexión'); ctx.set_offline(False)
    ctx.set_offline(True); pg.goto(URL + '#jugada-j-contra'); pg.reload(); pg.get_by_role('button', name='3D', exact=True).click(); pg.wait_for_selector('.tres canvas'); ok(True, 'el campo en 3D abre sin conexión'); ctx.set_offline(False)
    ok(not fuera, f'ninguna petición a otros sitios {fuera[:2]}'); ok(not errs, f'sin errores {errs[:2]}')

    # IA local simulada: Ollama en la misma máquina
    pg.route('http://localhost:11434/**', lambda r: r.fulfill(status=200, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}, content_type='application/json', body=json.dumps({'data': [{'id': 'modelo-a'}]} if 'models' in r.request.url else {'choices': [{'message': {'content': json.dumps({'titulo': 'Tarea de la IA', 'reglas': 'Regla', 'momento': 'org_of', 'largo': 30, 'ancho': 20, 'series': 3, 'minutos': 4, 'pausa': 1, 'fichas': [{'e': 'propio', 'n': '5', 'x': 20, 'y': 50}]})}}]})))
    pg.goto(URL + '#motores'); pg.locator('main .cols select').first.select_option('ollama'); pg.get_by_role('button', name='Probar conexión').click(); pg.wait_for_selector('text=1 modelos disponibles'); pg.get_by_role('button', name='Usar este motor').click()
    pg.goto(URL + '#entrenar'); pg.get_by_role('button', name='Pedir a la IA').click(); pg.locator('dialog textarea').fill('Salida de balón'); pg.get_by_role('button', name='Pedir la tarea').click(); pg.wait_for_selector('text=Tarea de la IA'); pg.get_by_role('button', name='Guardar y editar').click(); pg.wait_for_timeout(200)
    ok('tarea-' in pg.url and pg.get_by_label('Nombre').input_value() == 'Tarea de la IA', 'la IA local crea una tarea editable')
    # Conversación con IA local simulada
    pg.unroute('http://localhost:11434/**'); vistos = []
    pg.route('http://localhost:11434/**', lambda r: (vistos.append(r.request.post_data), r.fulfill(status=200, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}, content_type='application/json', body=json.dumps({'choices': [{'message': {'content': json.dumps({'respuesta': 'Prueba esta pared.', 'propuestas': [{'titulo': 'Pared por dentro', 'porque': 'Su central salta siempre', 'cambio': {'tipo': 'jugada', 'jugada': {'titulo': 'Pared', 'momento': 'org_of', 'sistema': '1-4-3-3', 'rival': '1-4-4-2', 'pasos': [{'t': 'Pase', 'm': {'B': [57, 48], 'P9': [56, 48]}}, {'t': 'Devuelve', 'm': {'B': [70, 40], 'P10': [69, 40]}}]}}}]})}}]})))[1])
    pg.goto(URL + '#asistente'); pg.get_by_label('Tu mensaje').fill('Dame una idea para atacar por dentro a su doble pivote'); pg.get_by_role('button', name='Enviar').click(); pg.wait_for_selector('text=Prueba esta pared.'); ok(pg.locator('.charla .propuesta .tactico').count() == 1, 'la IA propone una jugada y se ve dibujada'); ok(vistos and 'Marcos' not in (vistos[-1] or ''), 'el motor no recibe nombres de jugadores')
    nav.close()
print('\nFALLOS:', len(fallos)); [print(' -', f) for f in fallos]; sys.exit(bool(fallos))
