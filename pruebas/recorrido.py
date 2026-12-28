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
PANT = ['hoy', 'entrenar', 'sesion', 'tarea', 'equipo', 'equipo-mio', 'copia', 'comunicar', 'biblioteca', 'motores', 'campo']

with sync_playwright() as p:
    nav = p.chromium.launch()
    for nombre, d in ({} if '--rapido' in sys.argv else DISP).items():
        ctx = nav.new_context(**d, locale='es-ES'); pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto(URL)
        if CAP: pg.screenshot(path=str(CAP / f'{nombre}-inicio.png'))
        pg.get_by_role('button', name='Ver un equipo de ejemplo').click(); pg.wait_for_selector('.bloques')
        hoy = pg.evaluate("(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})()")
        for r in PANT:
            if r == 'campo': pg.goto(URL + '#hoy'); pg.get_by_role('link', name=re.compile('Empezar la sesión|Seguir')).click(); pg.wait_for_selector('.reloj')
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

    # Sin conexión
    pg.evaluate('navigator.serviceWorker.ready.then(()=>1)'); pg.reload(); pg.wait_for_timeout(600); ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(500)
    ok(pg.locator('header.cab').count() == 1, 'abre sin conexión'); pg.goto(tarea); pg.wait_for_timeout(400); pg.wait_for_selector('.piz', timeout=4000); ok(pg.locator('.piz').count() == 1, 'mis tareas están sin conexión')
    ok(pg.evaluate("document.fonts.load('700 16px \"Archivo Variable\"', 'año').then(f=>f.length>0&&f.every(x=>x.status==='loaded'))"), 'la letra también está sin conexión'); ctx.set_offline(False)
    ok(not fuera, f'ninguna petición a otros sitios {fuera[:2]}'); ok(not errs, f'sin errores {errs[:2]}')

    # IA local simulada: Ollama en la misma máquina
    pg.route('http://localhost:11434/**', lambda r: r.fulfill(status=200, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}, content_type='application/json', body=json.dumps({'data': [{'id': 'modelo-a'}]} if 'models' in r.request.url else {'choices': [{'message': {'content': json.dumps({'titulo': 'Tarea de la IA', 'reglas': 'Regla', 'momento': 'org_of', 'largo': 30, 'ancho': 20, 'series': 3, 'minutos': 4, 'pausa': 1, 'fichas': [{'e': 'propio', 'n': '5', 'x': 20, 'y': 50}]})}}]})))
    pg.goto(URL + '#motores'); pg.locator('main .cols select').first.select_option('ollama'); pg.get_by_role('button', name='Probar conexión').click(); pg.wait_for_selector('text=1 modelos disponibles'); pg.get_by_role('button', name='Usar este motor').click()
    pg.goto(URL + '#entrenar'); pg.get_by_role('button', name='Pedir a la IA').click(); pg.locator('dialog textarea').fill('Salida de balón'); pg.get_by_role('button', name='Pedir la tarea').click(); pg.wait_for_selector('text=Tarea de la IA'); pg.get_by_role('button', name='Guardar y editar').click(); pg.wait_for_timeout(200)
    ok('tarea-' in pg.url and pg.get_by_label('Nombre').input_value() == 'Tarea de la IA', 'la IA local crea una tarea editable')
    nav.close()
print('\nFALLOS:', len(fallos)); [print(' -', f) for f in fallos]; sys.exit(bool(fallos))
