"""Pruebas en navegador del sitio armado. Se corren antes de publicar un cambio de código o de diseño.

  npm run build
  python3 tools/pruebas/pruebas.py                  funcionamiento, sin JavaScript, anchos, accesibilidad, saltos y velocidad
  python3 tools/pruebas/pruebas.py --contra main    además compara cada página con otra versión, en texto y en imagen

Requiere tools/requirements.txt. No prueba enlaces a otros sitios, ni teléfonos reales, ni el sitio publicado."""
import argparse, asyncio, brotli, functools, http.server, io, json, os, pathlib, re, shutil, subprocess, sys, tempfile, threading
from PIL import Image, ImageChops
from playwright.async_api import async_playwright

R = pathlib.Path(__file__).resolve().parent.parent.parent
V = json.loads((R / 'vercel.json').read_text())
fallas, avisos = [], []
def exige(ok, que):
    print(('  ✓ ' if ok else '  ✗ ') + que)
    if not ok: fallas.append(que)

@functools.lru_cache(None)
def comprimido(q, _): return brotli.compress(pathlib.Path(q).read_bytes(), quality=3)  # el mismo peso que entrega Vercel
def servidor(raiz, vercel):
    """Sirve una carpeta como lo hace Vercel: sin .html, comprimida, con redirecciones y encabezados de vercel.json."""
    class S(http.server.SimpleHTTPRequestHandler):
        def do_GET(s):
            c = s.path.split('?')[0]
            for r in vercel.get('redirects', []):
                if 'has' not in r and r['source'] == c:
                    s.send_response(308); s.send_header('Location', r['destination']); s.end_headers(); return
            q = s.translate_path(s.path)
            if os.path.isdir(q): q = os.path.join(q, 'index.html')
            if os.path.isfile(q) and re.search(r'\.(html|css|js|json|svg|xml)$', q) and os.path.getsize(q) > 1024 and 'br' in s.headers.get('Accept-Encoding', ''):
                b = comprimido(q, os.path.getmtime(q)); s.send_response(200); s.send_header('Content-Type', s.guess_type(q)); s.send_header('Content-Encoding', 'br'); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b); return
            super().do_GET()
        def translate_path(s, c):
            q = super().translate_path(c)
            return q if os.path.isfile(q) or os.path.isfile(q + '/index.html') else q + '.html'
        def end_headers(s):
            for h in vercel.get('headers', []):
                if re.fullmatch(h['source'], s.path.split('?')[0]):
                    for x in h['headers']: s.send_header(x['key'], x['value'].replace('; upgrade-insecure-requests', ''))
            super().end_headers()
        def log_message(s, *a): pass
    h = http.server.ThreadingHTTPServer(('127.0.0.1', 0), lambda *a: S(*a, directory=str(raiz)))
    threading.Thread(target=h.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{h.server_port}'

def otra_version(ref, tmp):
    d = pathlib.Path(tmp) / 'otra'
    subprocess.run(['git', 'worktree', 'add', '-q', '--detach', str(d), ref], cwd=R, check=True)
    if (d / 'package-lock.json').read_bytes() == (R / 'package-lock.json').read_bytes(): os.symlink(R / 'node_modules', d / 'node_modules')
    else: subprocess.run(['npm', 'ci', '--silent'], cwd=d, check=True)
    subprocess.run(['npx', 'astro', 'build'], cwd=d, check=True, stdout=subprocess.DEVNULL)
    return d

PRINCIPALES = ['', 'autor', 'mapa', 'libros', 'cyber-naufrago', 'leer', 'novedades', 'prensa', 'notas', 'libros/hijos-de-algo', 'obras/ajo-blando', 'obras/trenza-torcida', '404']
ruido = lambda t: '_vercel' in t or '404' in t or 'insights' in t
errores = set()
async def abre(b, url, ancho=1280, js=True, quieto=True, ctx=None, corta=None):
    c = ctx or await b.new_context(viewport={'width': ancho, 'height': 900}, java_script_enabled=js, reduced_motion='reduce' if quieto else 'no-preference')
    g = await c.new_page()
    g.on('pageerror', lambda e: errores.add((url.split('/', 3)[3], str(e)[:160])))
    g.on('console', lambda m: m.type == 'error' and not ruido(m.text) and errores.add((url.split('/', 3)[3], m.text[:200])))
    g.on('response', lambda r: r.status >= 400 and '_vercel' not in r.url and errores.add((url.split('/', 3)[3], f'{r.status} {r.url}')))
    if corta: await g.route(corta, lambda x: x.abort())
    await g.goto(url); return g

async def comparar(b, vieja, nueva, paginas):
    print('\nComparación, página por página'); sem = asyncio.Semaphore(3); dif = []
    async def una(u):
        async with sem:
            r = []
            for base in (vieja, nueva):
                g = await abre(b, f"{base}/{'' if u == 'index' else u}"); await g.wait_for_timeout(1800 if u == 'mapa' else 300)
                s = [await g.inner_text('header') + await g.inner_text('#side') if u == 'mapa' else await g.inner_text('body')]
                for w in (1280, 390):
                    if u == 'mapa': break  # el globo se mueve: se comparan solo el encabezado y la lista
                    await g.set_viewport_size({'width': w, 'height': 900})
                    await g.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')"); await g.wait_for_load_state('networkidle'); await g.wait_for_timeout(150)
                    s.append(await g.screenshot(full_page=True))
                r.append(s); await g.context.close()
            if r[0][0] != r[1][0]: dif.append(f'{u}: cambió el texto')
            for w, x, y in zip((1280, 390), r[0][1:], r[1][1:]):
                x, y = [Image.open(io.BytesIO(i)).convert('RGB') for i in (x, y)]
                if x.size != y.size or ImageChops.difference(x, y).getbbox(): dif.append(f'{u}: cambió la imagen a {w} px')
    antes, ahora = paginas
    for u in sorted(antes - ahora): dif.append(f'{u}: ya no está')
    for u in sorted(ahora - antes): dif.append(f'{u}: página nueva')
    await asyncio.gather(*[una(u) for u in sorted(antes & ahora)])
    print(f'  {len(antes & ahora)} páginas comparadas, {len(dif)} diferencias' + (' (mirar si son las buscadas):' if dif else ''))
    for d in sorted(dif): print('    -', d)

async def funciones(b, S):
    print('\nFuncionamiento')
    for w in (1280, 390):
        g = await abre(b, S + '/mapa', w, quieto=False); await g.wait_for_timeout(2500)
        total = len(json.loads((R / 'src/obras.json').read_text()))
        exige((await g.inner_text('#cnt')).startswith(f'{total} de {total}'), f'Mapa a {w}: muestra las {total} obras')
        await g.fill('#fq', 'raiz')
        for _ in range(40):  # el globo puede demorar la respuesta mientras carga
            if (await g.inner_text('#cnt')).startswith('1 de'): break
            await g.wait_for_timeout(250)
        exige((await g.inner_text('#cnt')).startswith('1 de'), f'Mapa a {w}: el buscador ignora tildes')
        await g.fill('#fq', ''); await g.click('#view button[data-v=plano]'); await g.wait_for_timeout(600)
        exige(await g.locator('#sellos .st').count() > 5, f'Mapa a {w}: mapa plano con sellos')
        await g.click('#view button[data-v=globo]'); await g.wait_for_timeout(2500); exige(await g.locator('canvas').count() == 1, f'Mapa a {w}: globo')
        await g.click('#list button >> nth=1'); await g.wait_for_timeout(500); exige(await g.locator('.card .frag').count() == 1, f'Mapa a {w}: abre la ficha')
        await g.context.close()

        g = await abre(b, S + '/novedades', w); n = await g.locator('#feed .ev').count(); cerr = await g.locator('.month.cerrado').count()
        await g.click('#todos'); exige(cerr > 0 and await g.locator('.month.cerrado').count() == 0, f'Novedades a {w}: abre todos los meses')
        await g.click('#bar button >> nth=1'); p = await g.locator('#feed .ev').count(); await g.click('#bar button >> nth=2'); q = await g.locator('#feed .ev').count()
        exige(0 < p < n and p + q == n, f'Novedades a {w}: los filtros suman el total ({p} + {q} = {n})')
        a = g.locator('.ev .t a:visible').nth(9); await a.scroll_into_view_if_needed(); y = await g.evaluate('scrollY'); await a.click(); await g.wait_for_selector('.back'); await g.click('.back'); await g.wait_for_timeout(1200)
        exige(await g.locator('#feed .ev').count() == q and abs(await g.evaluate('scrollY') - y) < 5, f'Novedades a {w}: al volver conserva filtro y lugar')
        await g.context.close()

        g = await abre(b, S + '/leer', w); n = await g.locator('.list > li').count(); m = await g.eval_on_selector_all('.ix:first-of-type .d b', 'e => e.map(x => parseInt(x.textContent))')
        exige(n > 0 and n == await g.locator('.list .btn:visible').count() and len(m) > 0 and m == sorted(m), f'Leer en línea a {w}: {n} obras con su botón y los cuentos por minutos'); await g.context.close()

    c = await b.new_context(viewport={'width': 390, 'height': 480}, is_mobile=True, has_touch=True); g = await abre(b, S + '/mapa?vista=plano', ctx=c); await g.wait_for_selector('#sellos .st')
    await g.fill('#fq', 'perros'); await g.click('#fver'); await g.wait_for_timeout(300); y = (await g.locator('#list').bounding_box())['y']; exige(0 <= y + 1 < 300, 'Mapa del celular: «Ver la obra» lleva a la lista')
    await g.evaluate('scrollTo(0,0)'); await g.set_viewport_size({'width': 390, 'height': 844}); r = await g.locator('#flat').bounding_box(); x, y = r['x'] + r['width'] / 2, r['y'] + r['height'] / 2; s = await c.new_cdp_session(g)
    async def dedos(*pasos):
        for i, p in enumerate(pasos): await s.send('Input.dispatchTouchEvent', {'type': 'touchStart' if i == 0 else 'touchMove', 'touchPoints': [{'x': a, 'y': q, 'id': n} for n, (a, q) in enumerate(p)]}); await g.wait_for_timeout(20)
        await s.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); await g.wait_for_timeout(600)
    caja = "document.querySelector('#flat svg').getAttribute('viewBox')"; v = await g.evaluate(caja)
    await dedos(*[[(x - 40 - i * 7, y), (x + 40 + i * 7, y)] for i in range(10)]); v2 = await g.evaluate(caja); exige(v2 != v and await g.evaluate('scrollY') == 0, 'Mapa plano: con dos dedos se acerca')
    await dedos(*[[(x - 60, y - 60 + i * 6), (x + 60, y - 60 + i * 6)] for i in range(10)]); exige(await g.evaluate(caja) != v2 and await g.evaluate('scrollY') == 0, 'Mapa plano: con dos dedos se mueve')
    await dedos(*[[(x, y + 90 - i * 20)] for i in range(11)]); exige(await g.evaluate('scrollY') > 100, 'Mapa plano: con un dedo baja la página'); await c.close()
    g = await abre(b, S + '/mapa?vista=plano'); await g.wait_for_selector('#sellos .st'); await g.locator('#flat').hover(); v = await g.evaluate(caja); await g.mouse.wheel(0, 200); await g.wait_for_timeout(300); exige(await g.evaluate('scrollY') > 100 and await g.evaluate(caja) == v, 'Mapa plano: la rueda baja la página')
    await g.evaluate('scrollTo(0,0)'); await g.locator('#flat').hover(); await g.keyboard.down('Control'); await g.mouse.wheel(0, -200); await g.keyboard.up('Control'); await g.wait_for_timeout(300); exige(await g.evaluate(caja) != v, 'Mapa plano: Ctrl y la rueda lo acercan'); await g.context.close()
    g = await abre(b, S + '/novedades', 390); await g.click('#bar button >> nth=1'); exige('Premios y finales: ' in await g.inner_text('#aviso'), 'Novedades: avisa al lector de pantalla cuántas quedan'); await g.context.close()
    g = await abre(b, S + '/obras/trenza-torcida'); await g.click('a[data-lb] >> nth=0'); await g.wait_for_timeout(300); exige(await g.locator('dialog.lb[open] img[src]').count() == 1, 'Ficha: abre el visor')
    await g.keyboard.press('Escape'); exige(await g.locator('dialog.lb[open]').count() == 0, 'Ficha: el visor cierra con Esc'); await g.context.close()
    g = await abre(b, S + '/libros', 390); await g.click('.ant .ob a >> nth=0'); await g.wait_for_selector('a[data-lb]'); u = g.url; await g.click('a[data-lb] >> nth=0'); await g.go_back(); await g.wait_for_timeout(300)
    exige(g.url == u and await g.locator('dialog.lb[open]').count() == 0, 'Ficha: «atrás» cierra el visor sin salir de la ficha'); await g.context.close()
    foco = "document.activeElement.dataset.id || document.activeElement.id"
    g = await abre(b, S + '/mapa?vista=plano'); await g.wait_for_selector('#sellos .st'); await g.focus('#list button >> nth=2'); id = await g.evaluate(foco); await g.keyboard.press('Enter'); await g.wait_for_timeout(200); exige(await g.evaluate(foco) == id, 'Mapa: al abrir una obra con el teclado no se pierde el foco')
    await g.focus('#sellos .st >> nth=0'); await g.keyboard.press('Enter'); await g.wait_for_timeout(200); exige(await g.evaluate(foco) == 'clrp', 'Mapa: al elegir un sello con el teclado no se pierde el foco'); await g.context.close()
    g = await (await b.new_context()).new_page()
    async def lento(x): await asyncio.sleep(1); await x.continue_()
    await g.route('**/obras.json', lento); await g.goto(S + '/mapa?vista=plano'); await g.fill('#fq', 'raiz'); await g.wait_for_selector('#list button[data-id]'); await g.wait_for_timeout(1900); exige((await g.inner_text('#cnt')).startswith('1 de'), 'Mapa: busca lo escrito antes de terminar de cargar'); await g.context.close()
    g = await abre(b, S + '/cyber-naufrago', quieto=False); await g.emulate_media(media='print', reduced_motion='no-preference'); await g.wait_for_timeout(200); exige(await g.evaluate("[...document.querySelectorAll('.rv, .log')].every(e => getComputedStyle(e).opacity === '1' && getComputedStyle(e).clipPath === 'none')"), 'Al imprimir no falta ningún bloque'); await g.context.close()
    g = await (await b.new_context(viewport={'width': 390, 'height': 844})).new_page()
    await g.add_init_script("window.DIB=0;for(const P of [WebGLRenderingContext,WebGL2RenderingContext])for(const k of ['drawArrays','drawElements']){const f=P.prototype[k];P.prototype[k]=function(...a){DIB++;return f.apply(this,a)}}")
    await g.goto(S + '/mapa?vista=globo'); await g.wait_for_timeout(4000)
    async def dibuja(): a = await g.evaluate('DIB'); await g.wait_for_timeout(1500); return await g.evaluate('DIB') > a
    ve = await dibuja(); await g.evaluate('scrollTo(0,99999)'); await g.wait_for_timeout(500); lejos = await dibuja(); await g.evaluate('scrollTo(0,0)'); await g.wait_for_timeout(500); vuelve = await dibuja()
    await g.click('#view button[data-v=plano]'); await g.wait_for_timeout(500); plano = await dibuja(); await g.click('#view button[data-v=globo]'); await g.wait_for_timeout(500)
    exige((ve, lejos, vuelve, plano, await dibuja()) == (True, False, True, False, True), 'Mapa: el globo se dibuja solo cuando se ve'); await g.context.close()
    g = await abre(b, S + '/cyber-naufrago', 390, quieto=False); await g.evaluate("scrollTo(0,document.querySelectorAll('#arc>li')[3].getBoundingClientRect().top+scrollY-200)"); await g.wait_for_timeout(400)
    exige(await g.locator('.regla.ve').count() == 1 and await g.locator('.regla b').text_content() == '04', 'Cyber Náufrago: el nivel marca el registro que se lee')
    c = await g.evaluate("document.documentElement.classList.contains('primera')"); await g.goto(S + '/autor'); exige(c and not await g.evaluate("document.documentElement.classList.contains('primera')"), 'Logo: el corte se mueve solo en la primera página de la visita'); await g.context.close()
    g = await abre(b, S + '/libros/hijos-de-algo'); await g.click('.flip'); await g.wait_for_timeout(700); exige('Contratapa' in (await g.get_attribute('.flip img', 'alt') or ''), 'Libro: gira a la contratapa'); await g.context.close()
    g = await abre(b, S + '/libros', 390); await g.click('.nav-t'); exige(await g.locator('#menu a:visible').count() == 7, 'Menú del celular: abre'); await g.keyboard.press('Escape'); exige(await g.locator('#menu a:visible').count() == 0, 'Menú del celular: cierra'); await g.context.close()
    g = await abre(b, S + '/obras/sector-de-solo-lectura'); exige(g.url.endswith('/libros/sector-de-solo-lectura'), 'Las fichas de los libros redirigen'); await g.context.close()

async def sin_scripts(b, S):
    print('\nSi falla la carga')
    for corta in ('**/obras.json', '**/assets/mapa.*'):
        g = await abre(b, S + '/mapa', 390, corta=corta); await g.wait_for_timeout(900)
        exige(await g.locator('#falla:visible').count() == 1 and await g.locator('.filters:visible, #stage:visible').count() == 0 and await g.locator('#list a.f').count() > 100, f'Mapa sin {corta[3:]}: avisa y deja la lista'); await g.context.close()
    for u in PRINCIPALES[:9]:
        r = []
        for js, corta in ((True, None), (True, '**/obras.json'), (False, None)):
            g = await abre(b, f'{S}/{u}', js=js, corta=corta); await g.wait_for_timeout(900 if js else 100)
            r.append(len((await g.inner_text('main')).split())); await g.context.close()
        exige(min(r[1:]) > r[0] * .8, f"/{u}: {r[0]} palabras; sin datos {r[1]}; sin JavaScript {r[2]}")
    for e in [e for e in errores if 'ERR_FAILED' in e[1]]: errores.discard(e)

async def anchos(b, S, paginas):
    print('\nAnchos de pantalla'); mal = []; sem = asyncio.Semaphore(4)
    async def una(u):
        async with sem:
            g = await abre(b, f"{S}/{'' if u == 'index' else u}", 320)
            for w in (320, 390, 600, 820, 961, 1001, 1100, 1280, 1600):
                await g.set_viewport_size({'width': w, 'height': 900})
                if await g.evaluate('document.documentElement.scrollWidth-innerWidth') > 0: mal.append(f'{u} a {w}')
            await g.context.close()
    await asyncio.gather(*[una(u) for u in paginas]); exige(not mal, f'{len(paginas)} páginas en nueve anchos sin desbordes ' + ', '.join(mal[:8]))

async def accesibilidad(b, S):
    print('\nAccesibilidad (axe) y saltos al cargar'); axe = (R / 'node_modules/axe-core/axe.min.js').read_text()
    mal = []
    # Conocido y aceptado: en el globo, los sellos cercanos se superponen; la lista de obras cubre el caso
    for u in PRINCIPALES:
        for w in (1280, 390):
            c = await b.new_context(viewport={'width': w, 'height': 900}, reduced_motion='reduce', bypass_csp=True); g = await abre(b, f'{S}/{u}', ctx=c); await g.wait_for_timeout(1500 if u == 'mapa' else 300)
            await g.evaluate(axe); v = await g.evaluate("axe.run().then(r=>r.violations.map(v=>v.id+' ('+v.nodes.length+')'))"); await c.close()
            if u == 'mapa': v = [x for x in v if not x.startswith('target-size')]
            if v: mal.append(f"/{u} a {w}: {', '.join(v)}")
    exige(not mal, f'{len(PRINCIPALES)} páginas sin errores ' + '; '.join(mal)); mal = []
    for u, w in [(u, w) for u in PRINCIPALES[:-1] for w in (412, 1280)]:
        g = await b.new_page(viewport={'width': w, 'height': 823})
        await g.add_init_script("window.CLS=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>CLS+=e.value)).observe({type:'layout-shift',buffered:true})")
        await g.goto(f'{S}/{u}'); await g.wait_for_timeout(1500); x = await g.evaluate('CLS'); await g.close()
        if x > .1: mal.append(f'/{u} a {w} ({x:.2f})')
    exige(not mal, 'ninguna página se corre al cargar ' + ', '.join(mal))

# Presupuesto de velocidad (Ema, 30/12/2026). Primera visita a 390 px, con mala señal: 1,6 Mb/s, 300 ms de ida y vuelta, procesador 6 veces más lento
PESO, PESO_DE = 300, {'leer': 550, 'libros': 550, 'mapa': 775}   # KB
PRINCIPAL, MENU = 2.5, 1.5                                       # segundos
MARGEN = .3                                                      # el servidor de pruebas no usa HTTP/2, como Vercel, y el menú responde algo después
async def velocidad(b, S):
    print('\nVelocidad, con mala señal'); mal = []; lento = []
    async def carga(u):
        c = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True); g = await c.new_page(); s = await c.new_cdp_session(g); kb = [0]
        s.on('Network.loadingFinished', lambda e: kb.__setitem__(0, kb[0] + e['encodedDataLength'] / 1024))
        await s.send('Network.enable'); await s.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 300, 'downloadThroughput': 200000, 'uploadThroughput': 93750, 'connectionType': 'cellular3g'}); await s.send('Emulation.setCPUThrottlingRate', {'rate': 6})
        await g.add_init_script("window.LCP=0;window.MENU=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>LCP=e.startTime)).observe({type:'largest-contentful-paint',buffered:true});{const a=EventTarget.prototype.addEventListener;EventTarget.prototype.addEventListener=function(t,...r){if(t==='click'&&this.classList?.contains('nav-t'))MENU||=performance.now();return a.call(this,t,...r)}}")
        await g.goto(f'{S}/{u}', timeout=90000); await g.wait_for_timeout(2500); r = [kb[0], *(x / 1000 for x in await g.evaluate('[LCP, MENU]'))]; await c.close(); return r
    for u in PRINCIPALES:
        r = await carga(u); tope = PESO_DE.get(u, PESO)
        if r[1] > PRINCIPAL or r[2] > MENU + MARGEN: r = [sorted(x)[1] for x in zip(r, await carga(u), await carga(u))]  # los tiempos varían: decide la del medio de tres
        print(f'    /{u}: {r[0]:.0f} KB de {tope}; lo principal, {r[1]:.1f} s; el menú, {r[2]:.1f} s')
        if r[0] > tope: mal.append(f'/{u} ({r[0]:.0f} KB de {tope})')
        if r[1] > PRINCIPAL or r[2] > MENU + MARGEN: lento.append(f'/{u}')
    exige(not mal, 'ninguna página pesa más de lo acordado ' + ', '.join(mal))
    # Los tiempos dependen de la computadora donde corre la prueba: avisan, no frenan
    print(f"  {'! tarda más de lo acordado (' + str(PRINCIPAL) + ' s lo principal, ' + str(MENU) + ' s el menú): ' + ', '.join(lento) if lento else '✓ lo principal y el menú, dentro de los tiempos acordados'}")

async def main(ref):
    dist = R / 'dist'
    if not (dist / 'index.html').exists(): sys.exit('Falta dist/: correr antes npm run build')
    lista = lambda d: {str(p.relative_to(d))[:-5] for p in d.rglob('*.html')}
    S = servidor(dist, V); tmp = tempfile.mkdtemp()
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        try:
            if ref:
                d = otra_version(ref, tmp); await comparar(b, servidor(d / 'dist', json.loads((d / 'vercel.json').read_text())), S, (lista(d / 'dist'), lista(dist)))
            await funciones(b, S); await sin_scripts(b, S); await anchos(b, S, sorted(lista(dist))); await accesibilidad(b, S); await velocidad(b, S)
        finally:
            await b.close()
            if ref: subprocess.run(['git', 'worktree', 'remove', '--force', str(pathlib.Path(tmp) / 'otra')], cwd=R)
            shutil.rmtree(tmp, ignore_errors=True)
    print('\nErrores del navegador'); exige(not errores, 'ninguno' if not errores else '; '.join(f'/{a}: {e}' for a, e in sorted(errores)[:8]))
    print(f"\n{'✗ ' + str(len(fallas)) + ' fallas' if fallas else '✓ Todas las pruebas pasaron'}"); sys.exit(bool(fallas))

a = argparse.ArgumentParser(); a.add_argument('--contra', metavar='RAMA', help='rama, etiqueta o commit con el que comparar'); asyncio.run(main(a.parse_args().contra))
