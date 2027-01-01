"""Versiones livianas (WebP) de las imágenes que muestran las páginas. Los .jpg quedan como originales y para descargar en Prensa.
Correr al cambiar o sumar una tapa, una antología o una foto. Hace las que faltan. Para rehacer una que cambió, pasar
parte de su nombre: python3 tools/tapas/livianas.py hijos-de-algo
- public/tapas/*.jpg      → .webp de 760 px y -520.webp, para donde se ven chicas (Inicio, Publicaciones, Leer, Prensa y el celular)
- public/impresos/*-mini.jpg y las fotos de las páginas → .webp del mismo tamaño"""
import pathlib, sys
from PIL import Image
P = pathlib.Path(__file__).resolve().parent.parent.parent / 'public'
antes = ahora = n = 0
CALIDAD_520 = {'inventario-de-lo-que-permanece': 72}   # tapa con mucho detalle: a 80 pesa más del doble que las demás
def liviana(f, sal, ancho, calidad):
    global antes, ahora, n
    if sal.exists() and not any(x in sal.name for x in sys.argv[1:]): return
    im = Image.open(f); perfil = im.info.get('icc_profile'); im = im.convert('RGB')
    if im.width > ancho: im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
    im.save(sal, 'WEBP', quality=calidad, method=6, **({'icc_profile': perfil} if perfil else {}))
    antes += f.stat().st_size; ahora += sal.stat().st_size; n += 1
    print(f'{sal.name}: {f.stat().st_size // 1024} → {sal.stat().st_size // 1024} KB, {im.width} px')
for f in sorted((P / 'tapas').glob('*.jpg')):
    liviana(f, f.with_suffix('.webp'), 760, 86)   # el doble del ancho mayor en pantalla (379 px)
    liviana(f, f.with_name(f.stem + '-520.webp'), 520, CALIDAD_520.get(f.stem, 80))
for f in sorted((P / 'impresos').glob('*-mini.jpg')) + sorted((P / 'fotos').glob('*-600.jpg')) + [P / 'fotos/autor-1000.jpg']:
    liviana(f, f.with_suffix('.webp'), 9999, 80)
print(f'{n} imágenes: {antes // 1024} → {ahora // 1024} KB')
