"""Imagen de cada libro para compartir (WhatsApp, redes): public/compartir/<id>.jpg, 1200 x 630.
Usa las tapas de public/tapas/, las tipografías y los colores del sitio. Correr al cambiar una tapa. Requiere playwright y Pillow."""
import io, pathlib, re
from PIL import Image
from playwright.sync_api import sync_playwright

R = pathlib.Path(__file__).resolve().parents[2]
F = (R / 'node_modules/@fontsource').as_uri()
LIBROS = [  # id, tapa, título, línea, premio
    ('hijos-de-algo', 'hijos-de-algo', 'Hijos de algo', 'Relatos', 'Premio Internacional de Narrativa «Ignacio Manuel Altamirano»'),
    ('inventario-de-lo-que-permanece', 'inventario-de-lo-que-permanece', 'Inventario de lo que permanece', 'Poesía experimental', 'Premio de Literatura Experimental «Sporting Club Russafa – Carlos Moreno Mínguez»'),
    ('sector-de-solo-lectura', 'sector-de-solo-lectura-provisoria', 'Sector de sólo lectura', 'Novela · En edición', 'Concurso Internacional «Latinoamérica Escribe»'),
    ('siete-dias-para-no-ser-lobizon', 'siete-dias-para-no-ser-lobizon-provisoria', 'Siete días para no ser lobizón', 'Novela breve infantil · En edición', 'I Premio Lumpi de Literatura Infantil'),
]
CSS = f"""@font-face{{font-family:S;font-weight:400;src:url({F}/source-serif-4/files/source-serif-4-latin-400-normal.woff2)}}
@font-face{{font-family:S;font-weight:500;src:url({F}/source-serif-4/files/source-serif-4-latin-500-normal.woff2)}}
*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;background:#0F1517;color:#E6E1D6;font-family:S;display:flex;align-items:center;gap:64px;padding:0 72px}}
.t{{height:510px;flex:none;display:block}}div{{flex:1;min-width:0;height:510px;display:flex;flex-direction:column}}
h1{{font-weight:500;font-size:76px;line-height:1.04;letter-spacing:-.015em;text-wrap:balance}}
.l{{font-size:30px;color:#93A6A6;margin-top:20px}}.p{{font-size:26px;line-height:1.35;margin-top:22px;text-wrap:balance}}.p b{{font-weight:500;color:#E0A458}}
.a{{margin-top:auto;font-size:32px;display:flex;align-items:center;gap:18px}}.a img{{height:44px}}"""
D = R / 'public/compartir'; D.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={'width': 1200, 'height': 630})
    h = R / 'tools/tapas/_compartir.html'
    for id, tapa, t, l, premio in LIBROS:
        premio = re.sub('«.*?»', lambda m: f'<span style="white-space:nowrap">{m[0]}</span>', premio)  # el nombre del premio, sin partir
        h.write_text(f'''<!DOCTYPE html><meta charset="utf-8"><style>{CSS}</style><img class="t" src="{(R / 'public/tapas' / (tapa + '.jpg')).as_uri()}">
<div><h1>{t}</h1><p class="l">{l}</p><p class="p"><b>1.er premio</b><br>{premio}</p><p class="a"><img src="{(R / 'marca/e-fondo-oscuro.svg').as_uri()}">Emanuel Elías Sánchez</p></div>''', encoding='utf-8')
        g.goto(h.as_uri()); g.evaluate('document.fonts.ready'); g.wait_for_timeout(150)
        assert g.evaluate("(()=>{const d=document.querySelector('div');return d.scrollHeight<=d.clientHeight&&d.scrollWidth<=d.clientWidth})()"), f'no entra: {id}'
        Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(D / f'{id}.jpg', quality=88, optimize=True, progressive=True)
        print(id, (D / f'{id}.jpg').stat().st_size // 1024, 'KB')
    h.unlink(); b.close()
