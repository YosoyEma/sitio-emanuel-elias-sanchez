"""Exporta el logo «Error de lectura» a marca/ (SVG y PNG), para imprenta, prensa y redes.
El dibujo sale de src/components/Marca.astro: si cambia ahí, volver a correr esto."""
import io, pathlib, re, shutil
import cairosvg
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

R = pathlib.Path(__file__).resolve().parent.parent.parent
OUT = R / 'marca'
fuente = (R / 'src/components/Marca.astro').read_text()
chico, grande = [dict(zip('abr', re.search(r"a: '([^']+)', b: '([^']+)', r: '([^']+)'", b).groups())) for b in re.findall(r"\{ vb: [^}]+\}", fuente)]
X, Y, W, H = 22.9, 7.4, 1023.5, 98.6          # caja de la palabra
EX, EY, EW, EH = 22.9, 16, 83.2, 88           # caja de la E

# El nombre, en curvas: no hace falta tener la letra instalada
f = TTFont(R / 'node_modules/@fontsource/source-serif-4/files/source-serif-4-latin-400-normal.woff2')
gs, cm, hm = f.getGlyphSet(), f.getBestCmap(), f['hmtx']
def nombre(alto, x0, base):
    k = alto / f['head'].unitsPerEm
    def dibuja(pen, off):
        x = 0
        for c in 'Emanuel Elías Sánchez':
            g = cm[ord(c)]; gs[g].draw(TransformPen(pen, (k, 0, 0, -k, off + x * k, base))); x += hm[g][0]
    b = BoundsPen(gs); dibuja(b, 0)
    s = SVGPathPen(gs, ntos=lambda v: f'{v:.2f}'.rstrip('0').rstrip('.')); dibuja(s, x0 - b.bounds[0])
    return s.getCommands()

COL = {  # tinta, corte, nombre
    'fondo-oscuro': ('#E6E1D6', '#5FB3A8', '#93A6A6'),
    'fondo-claro': ('#0F1517', '#1F7A70', '#3E5156'),
    'negro': ('#000000',) * 3,
    'blanco': ('#FFFFFF',) * 3,
}
def svg(caja, cuerpo): x, y, w, h = caja; return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x:g} {y:g} {w:g} {h:g}" width="{w:g}" height="{h:g}">{cuerpo}</svg>\n'
p = lambda c, d: f'<path fill="{c}" d="{d}"/>'

if OUT.exists(): shutil.rmtree(OUT)
OUT.mkdir()
def guarda(n, s, ancho):
    (OUT / f'{n}.svg').write_text(s); cairosvg.svg2png(s.encode(), write_to=str(OUT / f'{n}.png'), output_width=ancho)
for n, (t, c, g) in COL.items():
    palabra = p(t, grande['a']) + p(c, grande['b']) + p(t, grande['r'])
    guarda(f'logo-{n}', svg((X, Y, W, H), palabra), 2400)
    guarda(f'logo-con-nombre-{n}', svg((X, Y, W, 184), palabra + p(g, nombre(58, X, 178))), 2400)
    guarda(f'e-{n}', svg((EX, EY, EW, EH), p(t, grande['a']) + p(c, grande['b'])), 1200)
# Cuadrado para redes: la E sobre el fondo del sitio
L = 170; guarda('perfil-redes', svg((EX + EW / 2 - L / 2, EY + EH / 2 - L / 2, L, L), f'<rect x="{EX + EW / 2 - L / 2}" y="{EY + EH / 2 - L / 2}" width="{L}" height="{L}" fill="#0F1517"/>' + p('#E6E1D6', grande['a']) + p('#5FB3A8', grande['b'])), 1080)
guarda('logo-chico-fondo-oscuro', svg((X, Y, W, H), p('#E6E1D6', chico['a']) + p('#5FB3A8', chico['b']) + p('#E6E1D6', chico['r'])), 460)
guarda('logo-chico-fondo-claro', svg((X, Y, W, H), p('#0F1517', chico['a']) + p('#1F7A70', chico['b']) + p('#0F1517', chico['r'])), 460)
(OUT / 'LEEME.txt').write_text("""Logo «Error de lectura», de Emanuel Elías Sánchez. Todos los derechos reservados.

SVG: para imprenta y diseño, se agranda sin perder calidad. PNG: para redes, documentos y correo, con fondo transparente.

- logo-con-nombre-…: el uso principal, con «Emanuel Elías Sánchez» debajo.
- logo-…: solo, cuando el nombre ya está cerca.
- logo-chico-…: para menos de 230 px de ancho (tiene el corte más abierto). No usarlo a menos de 120 px.
- e-…: la E sola, para íconos y sellos.
- perfil-redes: cuadrado, para la foto de perfil.

fondo-oscuro y fondo-claro llevan dos colores; negro y blanco, una sola tinta.
Colores: fondo #0F1517, hueso #E6E1D6, verde agua #5FB3A8 (sobre oscuro) y #1F7A70 (sobre claro).
La letra es Source Serif 4 (licencia SIL Open Font). El dibujo de la E es propio.
""")
print(len(list(OUT.iterdir())), 'archivos en marca/')
