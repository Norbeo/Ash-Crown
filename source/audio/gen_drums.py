# Percussions de guerre (30 déc.) : boucles sans mélodie, posées PAR-DESSUS l'ambiance de la région pendant les combats (20_010_drums.js).
#   drum_combat  : combat ordinaire, 84 à la noire, 8 mesures ; peu de coups, beaucoup d'air
#   drum_boss    : élites et gardiens, 96 à la noire, 8 mesures (3-3-2 au grand tambour, enclume, souffle inversé)
#   drum_fury    : même durée et même tempo que drum_boss, ajoutée par-dessus quand le gardien vacille ou s'enrage
#   drum_heart   : battement de cœur (un héros à l'agonie)
# Boucle parfaite : le fichier contient la boucle + 0,5 s de sa propre suite ; le jeu boucle de 0,25 s à 0,25 s + durée (loopStart / loopEnd), le décalage du mp3 ne s'entend donc pas.
# python3 audio/gen_drums.py   (depuis source/)
import os, subprocess
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
SR = 44100; D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(D, "sfx"); rng = np.random.default_rng(31)
flt = lambda x, f, k, o=2: sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
def decay(n, t60): return np.exp(-6.9 * np.arange(n) / SR / t60)
# peau frappée : modes d'une membrane ronde, hauteur qui retombe, bois de la mailloche, coffre qui résonne
MODES = [(1, 1, 1), (1.594, .55, .62), (2.136, .34, .5), (2.296, .28, .46), (2.653, .2, .4), (2.918, .16, .34), (3.156, .12, .3), (3.6, .08, .26), (4.06, .06, .22)]
def drum(f0, t60, hard=.5, drop=.35, body=1.0, L=None):
    n = int(SR * (L or t60 * 1.5)); t = np.arange(n) / SR; x = np.zeros(n)
    for r, a, d in MODES:
        f = f0 * r * (1 + rng.normal(0, .006)); k = a * (hard ** (r - 1) if r > 1 else 1); ph = 2 * np.pi * np.cumsum(f * (1 + drop * np.exp(-t / .028))) / SR
        x += k * np.sin(ph + rng.random() * .4) * decay(n, t60 * d)
    st = rng.normal(0, 1, n) * decay(n, .05 + .03 * hard); x += flt(st, [180, 1400 + 2600 * hard], "band") * .5 * hard
    x += flt(rng.normal(0, 1, n) * decay(n, t60 * .35), [f0 * 1.2, f0 * 5], "band") * .16 * body
    a = int(.0015 * SR); x[:a] *= np.linspace(0, 1, a); return np.tanh(x * 1.15) / 1.15
# haut-parleur de téléphone : rien ne sort sous 180 Hz. On fabrique donc les harmoniques du coup (peau et bois) entre 160 et 900 Hz, et on allège l'infra-grave.
def phone(y):
    lo = flt(y, [45, 190], "band"); e = np.abs(lo).max() + 1e-9; h = flt(np.tanh(lo / e * 5) + .5 * np.abs(np.tanh(lo / e * 3)), [170, 900], "band", 3)
    return flt(y, 38, "high") - .72 * flt(y, 72, "low") + h * e * 2.4 + 1.6 * flt(y, [200, 1200], "band")
def anvil(f=520, t60=1.5):
    n = int(SR * t60 * 1.2); t = np.arange(n) / SR; x = sum(a * np.sin(2 * np.pi * f * r * t + rng.random() * 6) * decay(n, t60 * d) for r, a, d in [(1, .5, 1), (1.47, .6, .8), (2.09, .5, .7), (2.76, .4, .5), (3.51, .3, .4), (4.47, .25, .3), (5.6, .2, .22)])
    return x * .5 + flt(rng.normal(0, 1, n) * decay(n, .03), 2500, "high") * .4
def chain(d=.32):
    n = int(SR * d); x = np.zeros(n)
    for _ in range(26): i = int(rng.random() ** 1.6 * n * .7); m = min(n - i, int(.05 * SR)); x[i:i + m] += np.sin(2 * np.pi * rng.uniform(2300, 6200) * np.arange(m) / SR) * decay(m, .045) * rng.random()
    return flt(x, [1500, 7000], "band") * .3
def swell(d):  # cymbale à l'envers : un souffle qui monte
    n = int(SR * d); x = rng.normal(0, 1, n) * np.linspace(0, 1, n) ** 3.2; return flt(x, [900, 6500], "band") * .35 + flt(x, [120, 400], "band") * .5
def braam(f, d):  # cuivres graves, très étouffés
    n = int(SR * d); t = np.arange(n) / SR; x = np.zeros(n)
    for k, a in [(1, 1), (1.004, .9), (.5, .8), (1.498, .35), (2.003, .3)]:
        p = (np.cumsum(f * k * (1 + .003 * np.sin(2 * np.pi * (3 + rng.random()) * t))) / SR + rng.random()) % 1; x += a * (2 * p - 1)
    e = np.minimum(1, t / .22) * np.exp(-t / (d * .42)); return flt(np.tanh(flt(x, 260, "low") * 1.5) * e, 420, "low") * .5
def hall(sec=2.6, dark=2600):  # salle de pierre
    n = int(SR * sec); ir = np.stack([flt(rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR * 6.9 / sec), dark, "low") for _ in range(2)])
    for i in range(9): p = int((.011 + .013 * i + rng.random() * .006) * SR); ir[i % 2, p] += 3.2 * .8 ** i
    ir[:, : int(.008 * SR)] = 0; return ir / np.sqrt((ir ** 2).sum(1, keepdims=True))
IR = hall()
class Loop:
    def __init__(s, bpm, bars): s.step = 60 / bpm / 4; s.n = int(round(s.step * 16 * bars * SR)); s.dry = np.zeros((2, s.n)); s.wet = np.zeros((2, s.n))
    def hit(s, x, st, v=1, pan=0, wet=.4, hum=.006):
        i = int((st * s.step + rng.normal(0, hum)) * SR); g = [np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414]; idx = (i + np.arange(len(x))) % s.n
        for c in (0, 1): np.add.at(s.dry[c], idx, x * v * g[c]); np.add.at(s.wet[c], idx, x * v * wet * g[c])
    def out(s, name, lufs):
        # réverbération circulaire : la queue de la fin revient au début
        w = np.stack([np.fft.irfft(np.fft.rfft(s.wet[c], s.n) * np.fft.rfft(np.resize(np.pad(IR[c], (0, max(0, s.n - IR.shape[1]))), s.n)), s.n) for c in (0, 1)])
        y = s.dry * .85 + w * 1.0; y = np.stack([phone(np.concatenate([c, c, c]))[s.n:2 * s.n] for c in y]); y /= np.abs(y).max(); y = np.tanh(y * 1.6) / np.tanh(1.6)
        k = int(.5 * SR); y = np.concatenate([y, y[:, :k]], 1); p = f"/tmp/{name}.wav"; import wave
        def write(g):
            z = np.clip(y * g, -1, 1); f = wave.open(p, "wb"); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((z.T * 32767).astype("<i2").tobytes()); f.close()
        write(.8); r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", p, "-af", "ebur128=framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr; I = float(r.split("I:")[-1].split("LUFS")[0]); g = min(.8 * 10 ** ((lufs - I) / 20), .97); write(g)
        q = os.path.join(OUT, name + ".mp3"); subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", p, "-ac", "2", "-b:a", "96k", q], check=True); print(f"{name} : boucle {s.n / SR:.4f} s, {I + 20 * np.log10(g / .8):.1f} LUFS, {os.path.getsize(q) // 1024} Ko")
big = lambda h=.45: drum(rng.uniform(49, 51), 1.9, h, .3); mid = lambda h=.5: drum(rng.uniform(78, 82), .95, h, .28); sml = lambda h=.6: drum(rng.uniform(128, 136), .5, h, .22, .7); rim = lambda: flt(rng.normal(0, 1, 2600) * decay(2600, .035), [700, 2600], "band") * .5

def combat():
    L = Loop(84, 8)
    for b in range(8):
        o = b * 16; L.hit(big(), o, 1, 0, .5)
        if b % 2 == 0: L.hit(big(.35), o + 10, .5, -.1, .5)
        else: L.hit(big(.35), o + 6, .45, .1, .5); L.hit(big(.4), o + 11, .6, 0, .5)
        for st, v in [(4, .3), (7, .2), (12, .34)] + ([(14, .22), (15, .28)] if b % 4 == 3 else []): L.hit(mid(.4), o + st, v, .35, .45)
        for st in (2, 5, 9, 13): 
            if rng.random() < .6: L.hit(sml(.35), o + st, .09 + rng.random() * .07, -.45, .5)
        if b % 2: L.hit(chain(), o + 8, .3, .5, .6)
        if b in (3, 7): [L.hit(sml(.5), o + 12 + i, .12 + i * .06, -.3 + i * .2, .5) for i in range(4)]
    L.hit(swell(1.5), 128 - 1.5 / L.step, .16, 0, .6, 0); L.out("drum_combat", -21)
def boss():
    L = Loop(96, 8); Fu = Loop(96, 8)
    for b in range(8):
        o = b * 16
        for st, v in [(0, 1), (3, .55), (6, .8), (10, .5), (12, .85)] + ([(14, .6), (15, .5)] if b % 2 else []): L.hit(big(.55), o + st, v, (-1) ** st * .12, .42); 
        for st, v in [(0, .5), (6, .42), (12, .45)]: L.hit(mid(.6), o + st, v, .4, .4); L.hit(mid(.6), o + st + .12, v * .8, -.4, .4)
        for st in range(0, 16, 2):
            if st not in (0, 6, 12): L.hit(sml(.45), o + st, .13 + rng.random() * .06, -.5, .4)
        if b % 4 == 0: L.hit(anvil(), o, .2, .3, .8); L.hit(braam(46.2, 3.4), o, .85, 0, .4)
        if b % 4 == 2: L.hit(braam(43.6, 3), o, .6, 0, .4)
        if b % 2: L.hit(chain(.4), o + 4, .3, .5, .6)
        if b in (3, 7): [L.hit(mid(.6), o + 8 + i, .22 + i * .05, -.5 + i * .14, .4) for i in range(8)]
        # la fureur : roulement serré, caisse étouffée
        for st in range(16):
            v = .52 if st % 4 == 0 else .36 if st % 3 == 0 else .2; Fu.hit(sml(.7), o + st, v * rng.uniform(.85, 1.1), -.35 if st % 2 else .35, .35, .003)
            if st % 2 == 0: Fu.hit(mid(.65), o + st, .34 if st % 8 else .6, 0, .35, .003)
        for st in (4, 12): Fu.hit(rim(), o + st, .5, .15, .6); Fu.hit(anvil(690, .7), o + st, .1, -.4, .7)
        Fu.hit(big(.7), o, .8, 0, .35); Fu.hit(big(.7), o + 8, .7, 0, .35)
    L.hit(swell(2.2), 64 - 2.2 / L.step, .22, 0, .6, 0); L.hit(swell(2.6), 128 - 2.6 / L.step, .3, 0, .6, 0); L.out("drum_boss", -18.5); Fu.out("drum_fury", -20)
def heart():
    L = Loop(60, 2)
    for b in range(2):
        for k in range(4): L.hit(drum(41, .3, .06, .5, .3), b * 16 + k * 4, .9, 0, .12, .002); L.hit(drum(47, .22, .05, .4, .3), b * 16 + k * 4 + 1.25, .6, 0, .12, .002)
    L.out("drum_heart", -24)
combat(); boss(); heart()
