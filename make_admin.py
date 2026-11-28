# index.html'den yönetim paneli girişi (yonetim.html) üretir: ayrı ana ekran ikonu ve başlangıç adresi.
# Her güncellemeden sonra çalıştır: python3 make_admin.py
import re, pathlib
d = pathlib.Path(__file__).parent
s = (d / 'index.html').read_text(encoding='utf-8')
# Önbellek kırıcı: yerel dosyalara içeriklerinin özetini sürüm olarak ekle (dosya değişince adres değişir, tarayıcı yenisini alır)
import hashlib
for f in ['style.css', 'config.js', 'seed-data.js', 'tr-map.js', 'app.js']:
    v = hashlib.sha1((d / f).read_bytes()).hexdigest()[:10]
    s = re.sub(r'(href|src)="' + re.escape(f) + r'(\?v=[0-9a-f]+)?"', lambda m: f'{m.group(1)}="{f}?v={v}"', s)
(d / 'index.html').write_text(s, encoding='utf-8')
rep = [
  ('<title>İkilem</title>', '<title>İkilem · Yönetim</title>'),
  ('<link rel="apple-touch-icon" href="icon-180.png" id="touchicon">', '<link rel="apple-touch-icon" href="icon-admin-180.png" id="touchicon">'),
  ('<link rel="manifest" href="manifest.webmanifest">', '<link rel="manifest" href="manifest-yonetim.webmanifest">\n<meta name="robots" content="noindex">'),
  ('<meta name="apple-mobile-web-app-title" content="İkilem">', '<meta name="apple-mobile-web-app-title" content="İkilem Yönetim">'),
  ('<link rel="icon" type="image/svg+xml" href="icon.svg" id="favsvg">', '<link rel="icon" type="image/svg+xml" href="icon-admin.svg" id="favsvg">'),
]
for a, b in rep:
    assert a in s, a
    s = s.replace(a, b)
s = re.sub(r'<link rel="canonical"[^>]*>\n?', '', s)
s = s.replace('<head>', '<head>\n<script>if (!location.hash || location.hash === "#") history.replaceState(null, "", location.pathname + "#yonetim");</script>', 1)
(d / 'yonetim.html').write_text(s, encoding='utf-8')
print('yonetim.html hazır')
