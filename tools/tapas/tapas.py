"""Tapas provisorias de los dos libros en edición. Escribe public/tapas/*-provisoria.jpg (800 x 1200).
Usa las tipografías del sitio (node_modules/@fontsource). Requiere playwright y Pillow."""
import io, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright

R = pathlib.Path(__file__).resolve().parents[2]
F = (R / 'node_modules/@fontsource').as_uri()
CSS = f"""@font-face{{font-family:S;font-weight:500;src:url({F}/source-serif-4/files/source-serif-4-latin-500-normal.woff2)}}
@font-face{{font-family:S;font-weight:600;src:url({F}/source-serif-4/files/source-serif-4-latin-600-normal.woff2)}}
@font-face{{font-family:M;src:url({F}/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2)}}
*{{margin:0;box-sizing:border-box}}body{{width:800px;height:1200px;position:relative;overflow:hidden}}
h1{{position:absolute;left:64px;top:60px}}.a{{position:absolute;left:64px;bottom:58px}}.e{{position:absolute;right:64px;bottom:60px;font:26px/1 M}}svg{{position:absolute;inset:0}}"""

def sector():
    # Mapa de sectores de un disco: lo de abajo quedó bajo el agua; los huecos son lo que se archivó.
    s, paso, x0, y0 = 58, 69, 60, 520
    huecos = {(2, 3), (3, 3), (6, 4), (7, 5), (1, 6), (4, 6), (5, 6), (8, 2)}
    vivos = {(0, 0), (3, 0), (7, 0), (1, 1), (5, 1), (6, 1)}
    c = ''
    for f in range(8):
        for k in range(10):
            x, y = x0 + k * paso, y0 + f * paso
            if f < 2:
                c += f'<rect x="{x}" y="{y}" width="{s}" height="{s}" fill="{"#CFE7DF" if (k, f) in vivos else "#14201C"}"/>'
            elif (k, f) in huecos:
                c += f'<rect x="{x+1.5}" y="{y+1.5}" width="{s-3}" height="{s-3}" fill="none" stroke="#7FE0C8" stroke-width="3" stroke-dasharray="7 6" opacity="{.95-.07*(f-2)}"/>'
            else:
                c += f'<rect x="{x}" y="{y}" width="{s}" height="{s}" fill="#7FE0C8" opacity="{.62-.085*(f-2):.3f}"/>'
    c += f'<rect x="0" y="{y0+2*paso-7}" width="800" height="3" fill="#7FE0C8"/>'
    return f"""<body style="background:#070B0A;color:#CFE7DF"><svg viewBox="0 0 800 1200">{c}</svg>
<h1 style="font:400 112px/1.06 M;letter-spacing:-.05em">Sector<br>de sólo<br>lectura</h1>
<p class="a" style="font:500 38px/1 S">Emanuel Elías Sánchez</p><p class="e" style="color:#7FE0C8">En edición</p></body>"""

def lobizon():
    # La semana en el almanaque: el viernes tiene un círculo blanco.
    # De a tres por fila queda en el centro.
    cel, alto, x0, y0 = 224, 210, 64, 440
    c = ''.join(f'<path d="M64 {y0 + alto * f}H736" stroke="#F4ECD8" stroke-width="2" opacity=".28"/>' for f in range(4))
    for i, d in enumerate('LMMJVSD'):
        cx, cy = x0 + (i % 3 + .5) * cel, y0 + (i // 3 + .5) * alto
        if d == 'V':
            c += f'<circle cx="{cx}" cy="{cy}" r="138" fill="#F4ECD8"/>'
        c += f'<text x="{cx}" y="{cy + 40}" text-anchor="middle" font-family="S" font-weight="600" font-size="118" fill="{"#262B52" if d == "V" else "#F4ECD8"}" opacity="{1 if d == "V" else .5}">{d}</text>'
    return f"""<body style="background:#262B52;color:#F4ECD8"><svg viewBox="0 0 800 1200">{c}</svg>
<h1 style="font:600 116px/1.02 S;letter-spacing:-.025em">Siete días<br>para no ser<br>lobizón</h1>
<p class="a" style="font:500 38px/1 S">Emanuel Elías Sánchez</p><p class="e" style="opacity:.85">En edición</p></body>"""

with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={'width': 800, 'height': 1200})
    for n, h in (('sector-de-solo-lectura', sector()), ('siete-dias-para-no-ser-lobizon', lobizon())):
        t = R / f'tools/tapas/_{n}.html'; t.write_text(f'<meta charset="utf-8"><style>{CSS}</style>{h}')
        g.goto(t.as_uri()); g.evaluate('document.fonts.ready'); g.wait_for_timeout(300)
        Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(R / f'public/tapas/{n}-provisoria.jpg', quality=88, optimize=True); t.unlink()
