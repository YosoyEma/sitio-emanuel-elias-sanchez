"""Versión liviana (WebP) de cada tapa de public/tapas/, para mostrar en las páginas.
Los .jpg quedan como originales y para descargar en Prensa. Correr al cambiar una tapa."""
import pathlib
from PIL import Image
T = pathlib.Path(__file__).resolve().parent.parent.parent / 'public/tapas'
antes = ahora = 0
for f in sorted(T.glob('*.jpg')):
    im = Image.open(f); perfil = im.info.get('icc_profile'); im = im.convert('RGB')
    if im.width > 760: im = im.resize((760, round(im.height * 760 / im.width)), Image.LANCZOS)  # el doble del ancho mayor en pantalla (379 px)
    w = f.with_suffix('.webp'); im.save(w, 'WEBP', quality=86, method=6, **({'icc_profile': perfil} if perfil else {}))
    antes += f.stat().st_size; ahora += w.stat().st_size; print(f'{f.stem}: {f.stat().st_size // 1024} → {w.stat().st_size // 1024} KB, {im.width} px')
print(f'Total: {antes // 1024} → {ahora // 1024} KB')
