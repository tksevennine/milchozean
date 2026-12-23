# Nach npx vite build --mode einzeldatei eine einzelne HTML-Datei schreiben: python3 scripts/einzeldatei.py ziel.html
import glob, re, sys
h = open('dist-einzeln/index.html').read()
js = open(glob.glob('dist-einzeln/assets/*.js')[0]).read().replace('</script', '<\\/script')
css = open(glob.glob('dist-einzeln/assets/*.css')[0]).read()
h = re.sub(r'<script type="module"[^>]*></script>', '', h)
h = re.sub(r'<link rel="stylesheet"[^>]*>', lambda m: '<style>' + css + '</style>', h)
h = h.replace('</body>', '<script type="module">' + js + '</script>\n</body>')
open(sys.argv[1], 'w').write(h)
