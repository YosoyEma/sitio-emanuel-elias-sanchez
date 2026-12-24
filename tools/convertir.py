"""Convierte las páginas del demo (HTML plano) en páginas Astro que usan el molde común.

Uso: python3 tools/convertir.py
Lee /home/claude/demo y escribe src/pages y public/.
"""
import json, re, shutil, os, pathlib

DEMO = pathlib.Path('/home/claude/demo')
SITE = pathlib.Path('/home/claude/sitio')
PAGES = SITE / 'src/pages'
PUB = SITE / 'public'

RUTAS = {
    'index.html': ('index.astro', '/'),
    'autor.html': ('autor.astro', '/autor'),
    'mapa.html': ('mapa.astro', '/mapa'),
    'leer.html': ('leer.astro', '/leer'),
    'novedades.html': ('novedades.astro', '/novedades'),
    'notas.html': ('notas.astro', '/notas'),
    'prensa.html': ('prensa.astro', '/prensa'),
    'cyber-naufrago.html': ('cyber-naufrago.astro', '/cyber-naufrago'),
}
for f in DEMO.glob('libro-*.html'):
    slug = f.stem[len('libro-'):]
    RUTAS[f.name] = (f'libros/{slug}.astro', f'/libros/{slug}')

PAG = 'autor|mapa|prensa|leer|novedades|notas|cyber-naufrago'


def enlaces(s: str) -> str:
    """Pasa los enlaces del demo a direcciones limpias del sitio."""
    s = re.sub(r"obra\.html\?o=\$\{([^}]+)\}", r"/obras/${\1}", s)
    s = re.sub(r"'obra\.html\?o='\+", "'/obras/'+", s)
    s = re.sub(r"obra\.html\?o=([a-z0-9-]+)", r"/obras/\1", s)
    s = re.sub(r"libro-([a-z0-9-]+)\.html", r"/libros/\1", s)
    s = s.replace('index.html#h-libros', '/libros')
    s = re.sub(r"(?<![\w/.-])index\.html", "/", s)
    s = re.sub(rf"(?<![\w/.-])({PAG})\.html", r"/\1", s)
    s = re.sub(r"fetch\('(obras|paises)\.json'\)", r"fetch('/\1.json')", s)
    s = re.sub(r"(?<![\w/.:-])(tapas|fotos|certificados)/", r"/\1/", s)
    return s


def entre(s, a, b, desde=0):
    i = s.index(a, desde) + len(a)
    j = s.index(b, i)
    return s[i:j]


def convertir(nombre, destino, ruta):
    h = (DEMO / nombre).read_text()
    head = h[:h.index('</head>')]
    title = re.search(r'<title>(.*?)</title>', head, re.S).group(1).strip()
    m = re.search(r'<meta name="description" content="([^"]*)"', head)
    desc = m.group(1) if m else title
    css = '\n'.join(re.findall(r'<style>(.*?)</style>', head, re.S))
    bm = re.search(r'<body(?: class="([^"]*)")?>', h)
    body_class = bm.group(1)
    body = h[bm.end():]
    nav_fin = body.index('</nav>') + len('</nav>')
    pie_ini = body.rindex('<footer')
    contenido = body[nav_fin:pie_ini]
    contenido = re.sub(r'<div class="prog" aria-hidden="true"></div>\s*', '', contenido)
    pie = body[pie_ini:body.index('</footer>', pie_ini)]
    resto = body[body.index('</footer>', pie_ini):]
    # pie propio: sin contacto, sin el enlace a Notas y sin las notas del borrador
    lineas = re.findall(r'<p[^>]*>.*?</p>', pie, re.S)
    propias = [l for l in lineas if 'class="contacto"' not in l and 'notas.html' not in l and 'Demo 1' not in l]
    contacto = any('mailto:' in l for l in lineas)
    # scripts: externos (CDN y cubierta.js) e internos; motion.js lo pone el molde
    scripts, jsonld = [], []
    for sm in re.finditer(r'<script([^>]*)>(.*?)</script>', resto, re.S):
        attrs, code = sm.group(1), sm.group(2)
        src = re.search(r'src="([^"]+)"', attrs)
        if src:
            if 'motion.js' in src.group(1):
                continue
            u = src.group(1)
            scripts.append({'src': u if u.startswith('http') else '/' + u})
        elif 'application/ld+json' in attrs:
            jsonld.append(json.loads(code))
        else:
            code = code.strip()
            if code.startswith('<script>'):
                code = code[len('<script>'):].strip()
            scripts.append({'code': enlaces(code)})
    contenido = enlaces(contenido)
    dup = 'class="home dup"' in h
    profundidad = destino.count('/')
    imp = '../' * (profundidad + 1) + 'layouts/Base.astro'
    props = dict(title=title, description=desc, path=ruta, css=css, bodyClass=body_class, dupBrand=dup,
                 contact=contacto, foot=enlaces('\n'.join(propias)), scripts=scripts, jsonld=jsonld or None)
    out = ['---', f"import Base from '{imp}';", f"const props = {json.dumps(props, ensure_ascii=False)};",
           f"const html = {json.dumps(contenido, ensure_ascii=False)};", '---',
           '<Base {...props}><Fragment set:html={html} /></Base>', '']
    p = PAGES / destino
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text('\n'.join(out))
    return p


def publicos():
    for d in ('tapas', 'fotos', 'certificados'):
        if (PUB / d).exists():
            shutil.rmtree(PUB / d)
        shutil.copytree(DEMO / d, PUB / d)
    for f in ('estilo.css', 'cubierta.js', 'paises.json'):
        shutil.copy(DEMO / f, PUB / f)
    m = (DEMO / 'motion.js').read_text()
    m = m.replace("const PAGE=location.pathname.split('/').pop()||'index.html';",
                  "const PAGE=location.pathname.replace(/\\.html$/,'').replace(/\\/$/,'')||'/';")
    (PUB / 'motion.js').write_text(m)
    O = json.loads((DEMO / 'obras.json').read_text())
    for o in O:
        if o.get('cert'):
            o['cert'] = '/' + o['cert'].lstrip('/')
    (PUB / 'obras.json').write_text(json.dumps(O, ensure_ascii=False))
    (SITE / 'src/obras.json').write_text(json.dumps(O, ensure_ascii=False))


if __name__ == '__main__':
    publicos()
    for n, (d, r) in RUTAS.items():
        print('ok', convertir(n, d, r).relative_to(SITE))
