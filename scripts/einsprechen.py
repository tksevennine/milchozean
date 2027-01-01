"""Spricht die Texttafeln einer Szene mit der Erzählerstimme ein: python scripts/einsprechen.py janaka [--modell ORDNER] [--neu 3,7] [--saat 1]

Braucht: pip install torch torchaudio voxcpm soundfile, dazu ffmpeg. Modell: openbmb/VoxCPM2 (Apache-2.0), läuft ohne Grafikkarte.
Schreibt stimme/<szene>-<nr>.mp3 und stimme/stimmen.json. Vorhandene Aufnahmen bleiben, solange ihr Text gleich ist.
Klingt eine Aufnahme schlecht, mit --neu und einer anderen --saat wiederholen. Falsch gesprochene Namen in AUSSPRACHE anpassen.
"""
import argparse, json, re, subprocess, tempfile
from pathlib import Path

W = Path(__file__).resolve().parent.parent
VORLAGE = W / 'stimme/erzaehler.flac'  # gibt die Stimme vor, damit alle Aufnahmen gleich klingen (selbst erzeugt, keine echte Person)
VORLAGE_TEXT = 'König Janaka von Videha hat die Gelehrten der Kuru und Pantschala an seinen Hof geladen. Er will wissen, wer von ihnen der weiseste ist.'
# So geschrieben, wie es auf Deutsch klingen soll
AUSSPRACHE = {
    'Janaka': 'Dschannaka',
    'Panchala': 'Pantschala',
    'Samashravas': 'Samaschrawas',
    'Ashvala': 'Aschwala',
    'Artabhaga': 'Artabaaga',
    'Bhujyu': 'Budschju',
    'Ushasta': 'Uschasta',
    'Shakalya': 'Schakalja',
    'Nachiketa': 'Natschiketa',
    'Shiva': 'Schiwa',
    'Krishna': 'Krischna',
    'Arjuna': 'Ardschuna',
    'Vishnu': 'Wischnu',
    'Kailash': 'Kailasch',
    'Vaitarani': 'Waitarani',
    'Parvati': 'Parwati',
    'Ganesha': 'Ganescha',
    'Devas': 'Dehwas',
    'Siddhartha': 'Siddharta',
    'Sujata': 'Sudschata',
    'Sotthiya': 'Sottija',
    'Girimekhala': 'Girimekala',
    'Neranjara': 'Nerandschara',
    'Uruvela': 'Uruwela',
    'Brahma': 'Bramma',
    'Svarbhanu': 'Swarbahnu',
    'Vasuki': 'Wassuki',
}

def gesprochen(t):
    for a, b in AUSSPRACHE.items(): t = re.sub(rf'\b{a}(s?)\b', rf'{b}\1', t)
    return t.replace('„', '').replace('“', '').replace(' –\n', '. ').replace(' – ', ' … ')

def main():
    p = argparse.ArgumentParser(); p.add_argument('szene'); p.add_argument('--modell', default='openbmb/VoxCPM2'); p.add_argument('--neu', default=''); p.add_argument('--saat', type=int, default=1); a = p.parse_args()
    texte = [t.replace("\\'", "'") for t in re.findall(r"text: '((?:[^'\\]|\\.)*)'", (W / f'src/{a.szene}.js').read_text())]
    if a.szene == 'schaetze': texte.append('Samudra Manthan –\nDas Quirlen des Milchozeans')  # die Schlusstafel hat nur einen Titel
    liste = W / 'stimme/stimmen.json'; js = json.loads(liste.read_text()); neu = {int(n) for n in a.neu.split(',') if n}
    offen = [(i, t) for i, t in enumerate(texte) if i in neu or t not in js]
    if not offen: return print('Alles eingesprochen.')
    import torch, soundfile
    if not hasattr(torch.jit, 'script'): torch.jit.script = lambda f, *x, **k: f  # neuere Torch-Versionen kennen es nicht mehr
    from voxcpm import VoxCPM
    m = VoxCPM.from_pretrained(a.modell, load_denoiser=False, optimize=False)
    for i, t in offen:
        torch.manual_seed(a.saat); name = f'{a.szene}-{i:02d}.mp3'
        w = m.generate(text=gesprochen(t), reference_wav_path=str(VORLAGE), prompt_wav_path=str(VORLAGE), prompt_text=VORLAGE_TEXT, cfg_value=2.0, inference_timesteps=10, normalize=False, denoise=False)
        with tempfile.NamedTemporaryFile(suffix='.wav') as f: soundfile.write(f.name, w, m.tts_model.sample_rate); js[t] = {'datei': name, 'dauer': schreibe(f.name, W / 'stimme' / name)}
        liste.write_text(json.dumps(js, ensure_ascii=False, indent=1) + '\n'); print(name, js[t]['dauer'], 's', flush=True)

def schreibe(quelle, ziel):
    """Stille an den Rändern weg, einheitliche Lautstärke, kleine Datei"""
    stille = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(quelle), '-af', f'{stille},areverse,{stille},areverse,loudnorm=I=-18:TP=-2:LRA=11,apad=pad_dur=0.1', '-ar', '32000', '-ac', '1', '-b:a', '56k', str(ziel)], check=True)
    return round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(ziel)], capture_output=True, text=True, check=True).stdout), 2)

if __name__ == '__main__': main()
