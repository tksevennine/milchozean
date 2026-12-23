# Baut aus dist/ eine einzelne HTML-Datei: python3 scripts/einzeldatei.py ziel.html
import glob, re, sys
h = open('dist/index.html').read()
js = open(glob.glob('dist/assets/*.js')[0]).read().replace('</script', '<\\/script')
css = open(glob.glob('dist/assets/*.css')[0]).read()
h = re.sub(r'<script type="module"[^>]*></script>', '', h)
h = re.sub(r'<link rel="stylesheet"[^>]*>', lambda m: '<style>' + css + '</style>', h)
h = h.replace('</body>', '<script type="module">' + js + '</script>\n</body>')
open(sys.argv[1], 'w').write(h)
