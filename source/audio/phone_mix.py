# Rend les coups forts AUDIBLES SUR UN TÉLÉPHONE (1er janv. 2027). Un haut-parleur de téléphone ne rend rien sous 250 Hz : critiques, coups lourds, ultimes et morts,
# faits surtout de graves, s'entendaient moins que les coups ordinaires. On ajoute les harmoniques de ces graves (l'oreille reconstruit la basse) sans toucher au reste.
#   python3 audio/phone_mix.py            refait sfx/fx_<k>_<n>.mp3 à partir de audio/fx_src/ (originaux)
#   python3 audio/phone_mix.py --mesure   tableau « présence » de tous les bruitages, volume du jeu compris (SFX_VOL dans 20_000_audio.js)
import subprocess, glob, os, re, sys, numpy as np
from scipy.signal import butter, sosfiltfilt
SR = 44100; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
def read(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, "f4").reshape(-1, 2).T.astype("f8")
def write(f, x): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-b:a", "112k", f], input=x.T.astype("f4").tobytes(), check=True)
def bp(x, a, b): return sosfiltfilt(butter(2, [a / (SR / 2), b / (SR / 2)], "band", output="sos"), x)
def hp(x, a): return sosfiltfilt(butter(2, a / (SR / 2), "high", output="sos"), x)
def presence(x): # ce qu'un téléphone fait entendre, au plus fort du son (dB)
    y = hp(x.mean(0), 330); w = int(.05 * SR); k = max(1, len(y) // w); r = np.sqrt(np.array([np.mean(y[i * w:(i + 1) * w] ** 2) for i in range(k)]) + 1e-12); return 20 * np.log10(np.sort(r)[-max(1, k // 8):].mean())
# k : [harmoniques des graves, part de médiums 700–3500 Hz en plus, graves retirés sous 170 Hz (dB), présence voulue avant volume (dB)]
# Repères EN JEU : lame −23,6 au téléphone comme au casque ; un critique doit dépasser de 3 à 4 dB au téléphone sans écraser les oreilles au casque (≤ −15).
MIX = {"crit": [2.2, .9, 5, -18], "heavy": [2.2, .8, 5, -19], "die": [2.6, 1.2, 8, -20.5], "ult": [1.8, .8, 4, -17.5], "fall": [3, 1.2, 8, -20], "fire": [2.2, 2, 8, -20.5], "bell": [2.4, 3, 8, -24], "step": [2, .8, 4, -26]}
def mix(x, h, m, cut, want):
    lo = sosfiltfilt(butter(1, 170 / (SR / 2), output="sos"), x); base = x - lo * (1 - 10 ** (-cut / 20))
    low = bp(x, 60, 300); e = sosfiltfilt(butter(1, 25 / (SR / 2), output="sos"), np.abs(low)); e = np.maximum(e, np.abs(low).max() * 1e-3) # enveloppe : la saturation suit le son et s'éteint avec lui (pas de grésil dans la queue)
    har = bp(e * (np.tanh(low / e * 1.6) + .35 * np.abs(low / e)), 320, 2600) * 2.2
    y = base + har * h + bp(x, 700, 3500) * m
    for _ in range(6): # monte jusqu'à la présence voulue, crêtes adoucies (jamais coupées net)
        d = want - presence(y); y = y * 10 ** (np.clip(d, -12, 12) / 20); p = np.abs(y); t = .62; y = np.sign(y) * np.where(p > t, t + (1 - t) * np.tanh((p - t) / (1 - t)) * .93, p)
        if abs(d) < .2: break
    n = int(.012 * SR); y[:, -n:] *= np.linspace(1, 0, n); return y
if "--mesure" in sys.argv:
    V = dict(re.findall(r"(\w+): ([.\d]+)", re.search(r"const SFX_VOL = \{(.*?)\};", open(R + "/src/20_000_audio.js").read()).group(1))); L = []
    for f in glob.glob(R + "/sfx/fx_*.mp3"): n = os.path.basename(f)[3:-4]; x = read(f); k = re.sub(r"_\d+$", "", n); L.append((presence(x) + 20 * np.log10(float(V.get(k, 1))), n, presence(x), 20 * np.log10(np.abs(x).max())))
    for r in sorted(L, reverse=True): print("%-12s en jeu %6.1f   (fichier %6.1f, crête %5.1f)" % (r[1], r[0], r[2], r[3]))
else:
    for k, (h, m, c, w) in MIX.items():
        for f in sorted(glob.glob(R + "/audio/fx_src/fx_%s_*.mp3" % k)): x = read(f); y = mix(x, h, m, c, w); write(R + "/sfx/" + os.path.basename(f), y); print("%-12s présence %6.1f → %6.1f   crête %5.2f" % (os.path.basename(f)[3:-4], presence(x), presence(y), np.abs(y).max()))
