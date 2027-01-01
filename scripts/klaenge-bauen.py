# Baut alle Klänge in klaenge/ aus freien Aufnahmen und eigener Synthese: python3 scripts/klaenge-bauen.py [name ...]
# Braucht numpy, scipy und ffmpeg. Aufnahmen kommen aus FSD50K (Freesound) und liegen danach in .klaenge-roh/ (KLANG_ROH ändert den Ort).
# Alles ist auf die Stimmung des Swar Sangam gelegt (Cis, Dis, F, Gis, Ais), damit Musik, Tanpura, Schalen und Trommeln zusammenpassen.
import json, os, subprocess, sys, time
import numpy as np
from scipy.signal import butter, sosfiltfilt, fftconvolve, resample_poly
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); ZIEL = os.path.join(W, 'klaenge'); ROH = os.environ.get('KLANG_ROH', os.path.join(W, '.klaenge-roh')); SR = 32000
os.makedirs(ROH, exist_ok=True); rng = np.random.default_rng(7)
TON = dict(Cis=276.8, Dis=309.8, F=348.8, Gis=414.8, Ais=466.0)  # gemessen am Swar Sangam

# --- Quellen: Nummer auf Freesound: (Teil von FSD50K, Urheber, Titel, Lizenz)
QUELLEN = json.load(open(os.path.join(ZIEL, 'quellen.json')))

def roh(nr, rausch=0):
    f = os.path.join(ROH, f'{nr}.wav')
    for n in range(5):
        if os.path.exists(f) and os.path.getsize(f): break
        subprocess.run(['curl', '-sfL', '-o', f, f"https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/{QUELLEN[str(nr)]['teil']}/{nr}.wav"]); time.sleep(4 * n)
    af = ['-af', f'afftdn=nr={rausch}:nf=-50:tn=1'] if rausch else []
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, *af, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def hp(x, f, o=2): return sosfiltfilt(butter(o, f, 'highpass', fs=SR, output='sos'), x, axis=0)
def lp(x, f, o=2): return sosfiltfilt(butter(o, f, 'lowpass', fs=SR, output='sos'), x, axis=0)
def db(v): return 10 ** (v / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def blende(x, ein=0.02, aus=0.3):
    x = x.copy(); a, b = int(ein * SR), int(aus * SR); f = (lambda n: 0.5 - 0.5 * np.cos(np.pi * np.arange(n) / n))
    if x.ndim > 1: x[:a] *= f(a)[:, None]; x[-b:] *= f(b)[::-1][:, None]
    else: x[:a] *= f(a); x[-b:] *= f(b)[::-1]
    return x
def raum(x, sek=2.4, nass=0.4, hell=4500, vor=0.02):  # weicher Hall, macht aus Mono ein breites Stereobild
    n = int(sek * SR); t = np.arange(n) / SR; h = rng.standard_normal((n, 2)) * np.exp(-6.9 * t / sek)[:, None] * np.minimum(1, t / 0.03)[:, None]; h = lp(hp(h, 180), hell); h /= np.sqrt((h ** 2).sum(0))
    v = int(vor * SR); aus = np.zeros((len(x) + n + v, 2)); aus[:len(x)] += x[:, None] * (1 - nass * 0.5)
    for k in (0, 1): q = fftconvolve(x, h[:, k]); aus[v:v + len(q), k] += q * nass
    return aus
def ruhig(x, ziel=-26, fenster=1.5, staerke=0.6):  # gleicht laute und leise Stellen an
    e = np.sqrt(np.maximum(lp(x ** 2, 1 / fenster, 1), 1e-9)); g = (rms(x) / e) ** staerke; return x * np.clip(g, 0.2, 3)

ART = {}
def schreibe(name, x, rate, schleife=None, ziel=None, spitze=None):
    if ziel is not None: x = x * db(ziel) / rms(x)
    if spitze is not None: x = x * db(spitze) / np.abs(x).max()
    x = np.tanh(x * 0.9) / 0.9 if np.abs(x).max() > 0.9 else x; k = 1 if x.ndim == 1 else 2
    info = {'dauer': round(len(x) / SR, 3)}
    if schleife is not None:  # Rand vorn und hinten, damit die Pausen des MP3-Formats nicht in die Schleife geraten
        r = int(0.2 * SR); x = np.concatenate([x[-r:], x, x[:r]]); info = {'dauer': round(schleife, 4), 'schleife': True}
    p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(k), '-i', '-', '-c:a', 'libmp3lame', '-b:a', rate, '-map_metadata', '-1', os.path.join(ZIEL, name + '.mp3')], input=x.astype(np.float32).tobytes()); assert p.returncode == 0
    ART[name] = info
def schleife(name, x, blend=2.0, ziel=-26, rate='40k', ausgleich=0.6):  # Ende in den Anfang überblenden
    n = int(blend * SR); x = x[:len(x) - (len(x) - n) % (SR // 10)]; w = np.linspace(0, 1, n); k = x[:-n].copy(); k[:n] = x[:n] * np.sqrt(w) + x[-n:] * np.sqrt(1 - w)
    if ausgleich: k = ruhig(np.tile(k, 3), staerke=ausgleich)[len(k):2 * len(k)]
    schreibe(name, k, rate, schleife=len(k) / SR, ziel=ziel)

def rund(n, f):  # Rauschen, das sich nahtlos wiederholt, mit Frequenzgang f(hz)
    X = np.fft.rfft(rng.standard_normal(n)); return np.fft.irfft(X * f(np.fft.rfftfreq(n, 1 / SR)), n)
def welle(n, k, seed):  # langsame, periodische Schwankung 0..1
    r = np.random.default_rng(seed); t = np.arange(n) / n; s = sum(np.sin(2 * np.pi * (i * t + r.random())) / i ** 0.6 for i in range(1, k + 1)); return (s - s.min()) / (s.max() - s.min())

# --- Synthese
def tanpura(sa, zweite):  # vier Saiten: Pa oder Ma, Sa, Sa, tiefes Sa. Obertöne blühen nacheinander auf (Jivari)
    L = 7.5; n = int(L * 2 * SR); aus = np.zeros(n)
    for rep in (0, 1):
        for st, f in ((0, zweite), (1.75, sa), (3.2, sa * 1.0015), (4.75, sa / 2)):
            d = int(9 * SR); t = np.arange(d) / SR; x = np.zeros(d)
            for h in range(1, int(5200 / f)):
                mitte = np.log(3.0) + (np.log(24) - np.log(3.0)) * np.exp(-t / 1.5); a = 0.9 / h ** 0.9 + 0.5 * np.exp(-((np.log(h) - mitte) / 0.42) ** 2)
                x += a * np.exp(-t * (0.34 + 0.018 * h)) * np.sin(2 * np.pi * f * h * (1 + 0.00002 * h * h) * t + rng.random() * 6.28)
            x *= np.minimum(1, t / 0.035) * np.minimum(1, (9 - t) / 1.5); i = (int((st + rep * L) * SR) + np.arange(d)) % n; np.add.at(aus, i, x * (0.9 if f < sa * 0.7 else 1))
    return aus
def muschel(f, d, seed):  # Shankha: fast reiner Ton mit wenigen Obertönen, unten angesetzt, mit Atem
    r = np.random.default_rng(seed); n = int(d * SR); t = np.arange(n) / SR; zug = f * (1 - 0.16 * np.exp(-t / 0.13) - 0.05 * np.clip((t - d + 0.5) / 0.5, 0, 1)); ph = 2 * np.pi * np.cumsum(zug * (1 + 0.004 * np.sin(2 * np.pi * 4.6 * t) * np.clip(t - 0.5, 0, 1) + 0.0015 * np.interp(t, np.arange(0, d + 1, 0.15), r.standard_normal(len(np.arange(0, d + 1, 0.15)))))) / SR
    h = np.minimum(1, t / 0.28) ** 1.3 * np.minimum(1, (d - t) / 0.45); x = sum(a * np.sin(k * ph + k) * h ** (1 + 0.5 * k) for k, a in ((1, 1), (2, 0.42), (3, 0.24), (4, 0.1), (5, 0.06), (6, 0.03)))
    return x + lp(hp(r.standard_normal(n), 500), 2600) * 0.035 * h
def toene(n, fs, seed, tempo=6):  # schwebende Obertonfläche, nahtlos
    t = np.arange(n) / SR; L = n / SR; x = np.zeros((n, 2))
    for i, (f, a) in enumerate(fs):
        for k in (0, 1): g = round(f * (1 + (0.0008 if k else -0.0008)) * L) / L; x[:, k] += a * np.sin(2 * np.pi * g * t + i * 2.1 + k) * welle(n, tempo, seed * 100 + i * 2 + k) ** 1.6
    return x

def musik(nr, name):  # eine Phrase auf dem Swar Sangam, entrauscht, mit weichem Anfang und Nachhall
    x = hp(roh(nr, 14), 170); e = np.abs(x); an = np.argmax(e > e.max() * 0.06); x = blende(x[max(0, an - 800):], 0.03, min(1.8, len(x) / SR / 4)); schreibe(name, blende(raum(x, 3.2, 0.5, 5200), 0.005, 1.2), '48k', ziel=-25)
def teil(nr, name, von=0, bis=None, hoch=60, tief=12000, rausch=0, hall=(1.6, 0.25), spitze=-7, aus=0.3, rate='56k', tempo=1, ein=0.01):
    x = roh(nr, rausch); x = x[int(von * SR):int(bis * SR) if bis else None]
    if tempo != 1: x = np.interp(np.arange(0, len(x) - 1, tempo), np.arange(len(x)), lp(x, min(15000, 15000 / tempo)) if tempo > 1 else x)
    schreibe(name, blende(raum(blende(lp(hp(x, hoch), tief), ein, min(aus, len(x) / SR / 3)), *hall), 0.002, 0.4), rate, spitze=spitze)

BAU = {}
def bau(f): BAU[f.__name__] = f; return f
for i, nr in enumerate([415395, 415397, 415393, 415392, 415390, 415394, 415388, 415386, 415429, 415436, 415399, 415427], 1): BAU[f'swar-{i:02d}'] = (lambda nr=nr, i=i: musik(nr, f'swar-{i:02d}'))
for n, sa, zw in (('cis', TON['Cis'] / 2, TON['Gis'] / 4), ('dis', TON['Dis'] / 2, TON['Ais'] / 4), ('gis', TON['Gis'] / 2, TON['Dis'] / 2), ('ais', TON['Ais'] / 4, TON['F'] / 4), ('f', TON['F'] / 2, TON['Ais'] / 4)):
    BAU[f'tanpura-{n}'] = (lambda n=n, sa=sa, zw=zw: schreibe(f'tanpura-{n}', lp(hp(tanpura(sa, zw), 55), 5000), '48k', schleife=15.0, ziel=-26))
# Naturschleifen
BAU['voegel'] = lambda: schleife('voegel', lp(hp(roh(427085, 8), 1100), 9000))
BAU['singvogel'] = lambda: schleife('singvogel', raum(lp(hp(roh(431748, 12), 1500), 8000), 2.0, 0.7, 5000).mean(1)[:27 * SR], ausgleich=0.3)
BAU['dschungel'] = lambda: schleife('dschungel', lp(hp(roh(222634, 8), 700), 8500))
BAU['brandung'] = lambda: schleife('brandung', lp(hp(roh(372020), 90), 6500)[SR:-SR], 3, ausgleich=0.25, rate='48k')
BAU['strudel'] = lambda: schleife('strudel', lp(hp(roh(82270), 70), 3200)[:20 * SR], 3, ausgleich=0.4)
BAU['bach'] = lambda: schleife('bach', lp(hp(roh(415151), 250), 8000)[:20 * SR])
BAU['fluss'] = lambda: schleife('fluss', lp(hp(roh(411844), 120), 4200)[:20 * SR])
BAU['grillen'] = lambda: schleife('grillen', lp(hp(roh(268955, 6), 1800), 9500)[:18 * SR])
BAU['feuer'] = lambda: schleife('feuer', lp(hp(roh(394754), 110), 7500)[:11 * SR] * 0.8 + 0.5 * lp(hp(roh(400409), 200), 9000)[:11 * SR] * 2, ausgleich=0.3)
BAU['menge'] = lambda: schleife('menge', lp(hp(roh(360702), 130), 2600)[:11 * SR] * 3.5, ausgleich=0.3)
BAU['gemurmel'] = lambda: schleife('gemurmel', (lambda x: (lambda y: y[: int(11.9 * SR)])(raum(x * 0.6 + 0.6 * np.roll(x, 5 * SR) + 0.5 * np.roll(x, int(8.3 * SR)), 1.8, 1.2, 1700).mean(1)))(lp(hp(roh(424866), 150), 1500)), ausgleich=0.7)
BAU['kuehe'] = lambda: schleife('kuehe', (lambda a, b: raum(a + 0.8 * b, 1.6, 0.6, 2600).mean(1)[:22 * SR])(*[np.pad(lp(hp(roh(n, 8), 120), 2800), (v * SR, 0))[:22 * SR] if len(roh(n)) + v * SR >= 22 * SR else np.pad(blende(lp(hp(roh(n, 8), 120), 2800), 0.4, 0.8), (v * SR, 22 * SR - v * SR - len(roh(n)))) for n, v in ((85543, 1), (57790, 13))]), ausgleich=0.2)
BAU['kuhglocken'] = lambda: schleife('kuhglocken', raum(hp(roh(240538, 10), 350), 1.6, 0.6, 5000).mean(1)[:21 * SR], ausgleich=0.4)
@bau
def wind():
    n = 18 * SR; schreibe('wind', rund(n, lambda f: 1 / (1 + (f / 260) ** 1.35) * (f > 60)) * (0.25 + welle(n, 7, 3)) + 0.5 * rund(n, lambda f: np.exp(-((np.log(np.maximum(f, 1) / 900)) / 0.5) ** 2)) * welle(n, 9, 4) ** 2 * 0.35, '40k', schleife=18.0, ziel=-26)
@bau
def bergwind():
    n = 20 * SR; x = 0.6 * rund(n, lambda f: 1 / (1 + (f / 220) ** 1.4) * (f > 60)) * (0.3 + welle(n, 6, 11)); 
    for i, f0 in enumerate((410, 620, 940)): x += 0.5 * rund(n, lambda f: np.exp(-((f - f0) / (f0 * 0.05)) ** 2) * 1.2) * welle(n, 8, 20 + i) ** 3
    schreibe('bergwind', x, '40k', schleife=20.0, ziel=-26)
# Flächen und Trommeln
@bau
def schimmer(): n = 14 * SR; schreibe('schimmer', raum_rund(toene(n, [(TON[k] * m, a) for k, m, a in (('Cis', 1, 0.8), ('Gis', 1, 0.8), ('Cis', 2, 0.6), ('F', 2, 0.35), ('Gis', 2, 0.35), ('Dis', 4, 0.16), ('Ais', 4, 0.1))], 3)), '56k', schleife=14.0, ziel=-26)
@bau
def dunkel(): n = 14 * SR; schreibe('dunkel', raum_rund(toene(n, [(f, a) for f, a in ((87.2, 1), (92.4, 0.5), (130.8, 0.6), (138.4, 0.45), (174.4, 0.4), (184.9, 0.22), (261, 0.12))], 8, 5) + 0.5 * rund(n, lambda f: np.exp(-((np.log(np.maximum(f, 1) / 140)) / 0.5) ** 2))[:, None]), '56k', schleife=14.0, ziel=-26)
def raum_rund(x): return x / np.abs(x).max()
def schlag(nr, f_ist, f_soll, hoch=40, laenge=3.0):
    x = roh(nr); q = f_soll / f_ist; x = np.interp(np.arange(0, len(x) - 1, q), np.arange(len(x)), x)[:int(laenge * SR)]; e = np.abs(x); x = x[max(0, np.argmax(e > e.max() * 0.1) - 60):]; x = blende(hp(x, hoch), 0.001, 0.25 * len(x) / SR); return x / np.abs(x).max()
def reihe(L, was):  # Schläge (Zeit, Klang, Stärke) auf einen Kreis der Länge L
    n = int(L * SR); a = np.zeros(n)
    for t, x, g in was: np.add.at(a, (int(t * SR) + np.arange(len(x))) % n, x * g)
    return a
@bau
def heertrommeln():
    p = schlag(373914, 87.3, TON['Dis'] / 4); L = 9.6; z = L / 12; g = (1, 0, 0.35, 0.7, 0, 0, 0.9, 0.3, 0.45, 0.6, 0, 0.25); x = reihe(L, [(i * z, p, v) for i, v in enumerate(g) if v]); schreibe('heertrommeln', np.tile(raum(np.tile(x, 2), 2.2, 0.8, 2500)[len(x):2 * len(x)], (1, 1)), '48k', schleife=L, ziel=-26)
@bau
def tanz():  # Keherwa auf der Tabla mit Fußglöckchen, langsam
    dis = TON['Dis']; na = schlag(130422, F0['na'], dis, 90, 0.9); tun = schlag(130416, F0['tun'], dis, 90, 1.2); ge = schlag(130408, F0['ge'], F0['ge'], 45, 1.4); ge2 = schlag(130404, F0['ge'], F0['ge'], 45, 1.2); te = schlag(130418, 1, 1, 200, 0.3); s = 0.36; L = 16 * s
    s0 = hp(roh(235465, 8), 2500); gl = s0[np.argmax(np.abs(s0)) - 200:][:int(0.3 * SR)]; gl = blende(gl / np.abs(gl).max(), 0.005, 0.2); muster = 'D.G.N.T.N.K.D.N.'; w = []
    for i, c in enumerate(muster):
        t = i * s + (0.012 if i % 4 == 2 else 0)
        if c in 'DG': w.append((t, ge if c == 'D' else ge2, 0.8 if c == 'D' else 0.6))
        if c in 'DN': w.append((t, na, 0.36))
        if c == 'T': w.append((t, tun, 0.3))
        if c == 'K': w.append((t, te, 0.22))
        w.append((t, gl, 0.16 if i % 4 == 0 else 0.07 if i % 2 == 0 else 0.03))
    x = reihe(L, w); schreibe('tanz', raum(np.tile(x, 2), 1.4, 0.6, 5000)[len(x):2 * len(x)], '56k', schleife=L, ziel=-26)
F0 = dict(na=415.0, tun=415.0, ge=103.0)  # unten gemessen
def grund(nr, lo, hi, ab=0.05):
    x = roh(nr)[int(ab * SR):]; X = np.abs(np.fft.rfft(x * np.hanning(len(x)), 1 << 18)); f = np.fft.rfftfreq(1 << 18, 1 / SR); m = (f > lo) & (f < hi); return f[m][np.argmax(X[m])]
@bau
def pauke(): schreibe('pauke', raum(schlag(373914, 87.3, TON['Cis'] / 4), 2.4, 0.6, 2200), '48k', spitze=-7)
@bau
def wirbel(): x = roh(373939); x = x[:9 * SR]; schreibe('wirbel', raum(blende(lp(x, 2500), 1.5, 3.0), 2.4, 0.5, 2200), '48k', spitze=-7)
@bau
def muscheln(): a = np.zeros(int(7.5 * SR)); [np.add.at(a, int(t * SR) + np.arange(int(d * SR)), muschel(f, d, i)[:int(d * SR)] * g) for i, (t, f, d, g) in enumerate(((0, TON['Ais'] / 2, 4.2, 1), (1.5, TON['Dis'], 4.0, 0.55), (2.7, TON['Ais'] / 2 * 1.006, 4.4, 0.7)))]; schreibe('muscheln', raum(a, 3.4, 0.8, 2600), '48k', spitze=-7)
@bau
def schale(): schreibe('schale', raum(blende(resample_poly(roh(415137, 8), 1, 1), 0.002, 4.0), 2.5, 0.35, 5000), '48k', spitze=-7)
# Einzelne Ereignisse
E = {'kuckuck': (152325, dict(hoch=500, hall=(2.4, 0.5), rausch=10)), 'pfau': (59186, dict(hoch=350, hall=(2.4, 0.5), rausch=8, tief=6000)), 'eule': (398734, dict(hoch=200, rausch=12, hall=(2.4, 0.45), tief=4000)),
     'wiehern': (347036, dict(von=1.1, bis=3.2, hoch=250, hall=(2.2, 0.8), tief=7000)), 'schnauben': (400702, dict(von=6.2, bis=7.4, hoch=120, hall=(1.4, 0.4), rausch=8)), 'galopp': (175356, dict(hoch=90, tief=5000, ein=0.8, aus=1.6, hall=(1.6, 0.4))),
     'elefant': (35142, dict(von=2.9, bis=7.3, hoch=60, tief=3500, hall=(2.6, 0.6), aus=0.8, rausch=8)), 'kuh': (57791, dict(hoch=100, tief=3500, hall=(1.8, 0.5), rausch=6)), 'bueffel': (96652, dict(hoch=50, tief=1800, tempo=0.84, hall=(2.4, 0.6))),
     'hund': (372533, dict(von=0, bis=1.7, hoch=40, tief=2200, tempo=0.55, hall=(2.0, 0.5), rausch=8)), 'gong': (375537, dict(hoch=45, tief=7000, rausch=6, bis=11, aus=5, hall=(3.0, 0.5))), 'glockenspiel': (426921, dict(von=8.2, bis=18, hoch=250, tief=9000, rausch=8, aus=3, hall=(2.6, 0.5))),
     'klinge': (395264, dict(hoch=300, hall=(1.6, 0.4))), 'schwung': (425704, dict(hoch=80, tief=5000, hall=(2.0, 0.5))), 'donner': (399326, dict(bis=11, hoch=35, tief=2500, rausch=10, aus=4, ein=0.4, hall=(2.6, 0.3))), 'beben': (414064, dict(bis=12, hoch=32, tief=700, aus=4, ein=0.5, hall=(2.0, 0.2))),
     'bruch': (400653, dict(bis=2.5, hoch=60, tempo=0.6, hall=(2.4, 0.5))), 'tuer': (398919, dict(bis=2.6, hoch=70, tief=3000, tempo=0.6, hall=(2.8, 0.7), rausch=8)), 'fussglocken': (235465, dict(bis=3.2, hoch=1500, tief=12000, rausch=8, aus=1.2, hall=(1.6, 0.4)))}
for n, (nr, o) in E.items(): BAU[n] = (lambda n=n, nr=nr, o=o: teil(nr, n, **o))

if __name__ == '__main__':
    F0.update(na=grund(130422, 250, 900), tun=grund(130416, 200, 900), ge=grund(130408, 50, 200)); wahl = sys.argv[1:] or list(BAU); liste = os.path.join(ZIEL, 'klaenge.json')
    for n in wahl: BAU[n]()
    alt = json.load(open(liste)) if os.path.exists(liste) else {}; alt.update(ART); json.dump({k: alt[k] for k in sorted(alt) if k in BAU}, open(liste, 'w'), indent=1); print(len(wahl), 'gebaut', {k: round(v, 1) for k, v in F0.items()})
