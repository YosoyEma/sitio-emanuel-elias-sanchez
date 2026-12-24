"""Copia dist/ a preview/ con rutas relativas, para verlo como artifact (sin servidor con URLs limpias).
En Vercel no hace falta: vercel.json usa cleanUrls."""
import re, shutil, pathlib
D = pathlib.Path('/home/claude/sitio/dist'); P = pathlib.Path('/home/claude/sitio/preview')
if P.exists(): shutil.rmtree(P)
shutil.copytree(D, P)
def fix(u, root):
    if not u.startswith('/') or u.startswith('//'): return u
    h = ''
    if '#' in u: u, h = u.split('#', 1); h = '#' + h
    q = ''
    if '?' in u: u, q = u.split('?', 1); q = '?' + q
    if u == '/': u = '/index.html'
    elif not re.search(r'\.[a-z0-9]+$', u, re.I): u += '.html'
    return root + u[1:] + q + h
SHIM = r"""<script>(function(){var R=%s;function fix(u){if(typeof u!=='string'||u.charAt(0)!=='/'||u.charAt(1)==='/')return u;var h='',q='',i=u.indexOf('#');if(i>=0){h=u.slice(i);u=u.slice(0,i)}i=u.indexOf('?');if(i>=0){q=u.slice(i);u=u.slice(0,i)}if(u==='/')u='/index.html';else if(!/\.[a-z0-9]+$/i.test(u))u+='.html';return R+u.slice(1)+q+h}var f=window.fetch;window.fetch=function(u,o){return f(fix(u),o)};document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');if(h.charAt(0)!=='/'||h.charAt(1)==='/')return;e.preventDefault();location.href=fix(h)},true)})();</script>"""
for f in P.rglob('*.html'):
    depth = len(f.relative_to(P).parts) - 1
    root = '../' * depth if depth else './'
    s = f.read_text()
    s = re.sub(r'((?:href|src)=")(/[^"]*)"', lambda m: m.group(1) + fix(m.group(2), root) + '"', s)
    s = re.sub(r'(url=)(/[^"]*)"', lambda m: m.group(1) + fix(m.group(2), root) + '"', s)
    s = s.replace('url(/assets/', 'url(' + root + 'assets/')
    s = s.replace('<head>', '<head>' + SHIM % repr(root), 1)
    f.write_text(s)
for f in (P / 'assets').glob('*.css'):
    f.write_text(f.read_text().replace('url(/assets/', 'url(./'))
print('preview listo:', sum(1 for _ in P.rglob('*.html')), 'páginas')
