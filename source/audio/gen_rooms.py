# Fonds sonores des bâtiments (1er janv. 2027) : sfx/room_<bâtiment>.mp3, boucles de 16 s + 0,5 s de suite (loopStart .25, moteur des tambours 20_010).
# Uniquement des bruits : les enregistrements du jeu (sfx/fx_*), éloignés par un filtre et une réverbération, posés sur un lit de feu, de bulles ou de souffle. Rien sous 200 Hz (téléphone).
import numpy as np, subprocess, sys
from scipy.signal import butter, sosfilt, fftconvolve
SR, L, PAD = 44100, 16.0, .25; N = int(SR * L)
def load(n): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'sfx/{n}.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, '<f4').copy()
def flt(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def loopf(x, lo, hi, o=2): return flt(np.concatenate([x[-SR:], x]), lo, hi, o)[SR:]
def pitch(x, k): i = np.arange(0, len(x) - 1, k); return np.interp(i, np.arange(len(x)), x)
def rev(x, sec, wet, r, hi=4200): # réverbération en boucle : la queue revient au début
    n = int(SR * sec); ir = r.normal(0, 1, n) * np.exp(-np.arange(n) / n * 6.2); ir = flt(ir, 240, hi); ir /= np.sqrt((ir ** 2).sum()); y = fftconvolve(x, ir); o = y[:N].copy(); t = y[N:]; o[:len(t)] += t; return x * (1 - wet) + o * wet
def norm(x): return x / (np.abs(x).max() + 1e-9)
def slow(r, ks, lo, hi): t = np.arange(N) / SR; s = sum(np.sin(2 * np.pi * (k * t / L) + r.uniform(0, 6.28)) * r.uniform(.3, 1) / k ** .5 for k in ks); s = (s - s.min()) / (s.max() - s.min()); return lo + (hi - lo) * s
class Room:
    def __init__(s, seed): s.r = np.random.default_rng(seed); s.o = np.zeros(N)
    def put(s, at, x, g=1): i = (int((at % L) * SR) + np.arange(len(x))) % N; np.add.at(s.o, i, x * g)
    def rec(s, at, n, g, k=1, lo=240, hi=3600): s.put(at, norm(flt(pitch(load(n), k), lo, hi)), g)
    def fire(s, g, n=180):
        r = s.r; b = loopf(r.normal(0, 1, N), 260, 900) * slow(r, range(2, 19), .35, 1) * .2; s.o += b * g
        for _ in range(n):
            at = r.uniform(0, L); m = int(SR * r.uniform(.002, .01)); f0 = r.uniform(1300, 4800); x = flt(r.normal(0, 1, m * 4) * np.exp(-np.arange(m * 4) / m), f0 * .6, min(8500, f0 * 1.7))
            for j in range(r.integers(1, 4)): s.put(at + j * r.uniform(.012, .06), x, g * min(r.pareto(2.4) * .25 + .05, .8) * r.uniform(.4, 1))
    def out(s, n, wet=.3, sec=1.4, peak=.72, hi=4200, kb=64):
        x = rev(s.o, sec, wet, s.r, hi); x = np.tanh(x * 1.2); x *= peak / np.abs(x).max(); full = np.concatenate([x[-int(PAD * SR):], x, x[:int(PAD * SR)]])
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', f'sfx/room_{n}.mp3'], input=full.astype('<f4').tobytes(), check=True); sp = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(N, 1 / SR); print(n, 'rms %.3f' % np.sqrt((x ** 2).mean()), 'sous 200 Hz %.0f %%' % (100 * sp[f < 200].sum() / sp.sum()), 'centre %.0f Hz' % ((f * sp).sum() / sp.sum()))
def forge():
    R = Room(3); r = R.r; R.fire(.55, 150); t = np.arange(N) / SR; bel = np.clip(np.sin(2 * np.pi * t / 4 - 1), 0, 1) ** 1.6; R.o += loopf(r.normal(0, 1, N), 300, 1500) * bel * .11 # le soufflet
    for at, k in ((.9, 4), (5.1, 3), (9.2, 5), (13.4, 2)):
        for i in range(k): R.rec(at + i * .62 + r.uniform(-.02, .02), 'fx_forge_1' if (i + k) % 2 else 'fx_forge_2', r.uniform(.3, .5), r.uniform(.94, 1.06), 320, 4200)
    R.out('forge', .34, 1.3)
def taverne():
    R = Room(5); r = R.r; R.fire(.8, 230)
    for at in (1.6, 3.1, 6.7, 9.4, 12.2, 14.6): R.rec(at, r.choice(['fx_coin_1', 'fx_coin_2']), r.uniform(.07, .15), r.uniform(.5, .68), 300, 2600) # pièces et chopes
    for at in (4.4, 4.95, 5.5, 6.05, 10.8, 11.35, 11.9): R.rec(at, r.choice(['fx_step_1', 'fx_step_2']), r.uniform(.1, .17), r.uniform(.85, .98), 240, 1500) # plancher
    R.rec(8.3, 'fx_door_1', .14, .9, 240, 1400); R.out('taverne', .3, .9, hi=3000)
def chapelle():
    R = Room(7); r = R.r; t = np.arange(N) / SR
    for f, g in ((220, .5), (261.6, .22), (329.6, .36), (440, .2), (659.2, .06)): # un orgue très loin
        for d in (-.35, 0, .4): k = round((f + d) * L) / L; R.o += np.sin(2 * np.pi * k * t + r.uniform(0, 6.28)) * g * .045 * slow(r, range(1, 5), .25, 1)
    R.o += loopf(r.normal(0, 1, N), 400, 1600) * slow(r, range(1, 9), .1, 1) * .022; R.fire(.16, 60); R.rec(2.2, 'fx_bell_1', .3, .84, 240, 2400); R.rec(10.4, 'fx_bell_1', .2, .84, 240, 1800); R.out('chapelle', .58, 3.2, .6, 3200)
def academie():
    R = Room(9); r = R.r; R.o += loopf(r.normal(0, 1, N), 300, 1200) * slow(r, range(1, 9), .3, 1) * .03; R.fire(.18, 50)
    for at, seq in ((.8, 'bsb'), (4.2, 'sb'), (7.1, 'bbsb'), (11.3, 'sbb'), (14.2, 'b')):
        for i, c in enumerate(seq): R.rec(at + i * .58 + r.uniform(-.06, .06), f"fx_{'block' if c == 'b' else 'slash'}_{r.integers(1, 3)}", r.uniform(.2, .36), r.uniform(.92, 1.06), 320, 2800); R.rec(at + i * .58 - .2, f'fx_step_{r.integers(1, 3)}', .09, 1, 240, 1400)
    R.out('academie', .5, 1.9, .62, 3000)
def menagerie():
    R = Room(11); r = R.r; R.o += loopf(r.normal(0, 1, N), 260, 900) * slow(r, range(1, 9), .2, 1) * .05
    for at, d, f in ((1.4, 1.3, 30), (6.2, 1.7, 26), (10.9, 1.1, 34)): # un souffle rauque, dans le fond
        n = int(SR * d); tt = np.arange(n) / SR; x = flt(r.normal(0, 1, n), 230, 640) * (.45 + .55 * np.abs(np.sin(np.pi * f * tt * (1 - .18 * tt / d)))) * np.sin(np.pi * tt / d) ** 1.4; R.put(at, norm(x), .16)
    for at in (3.9, 4.3, 8.8, 13.1, 13.5): R.rec(at, f'fx_step_{r.integers(1, 3)}', r.uniform(.12, .2), r.uniform(.7, .85), 240, 1100)
    for at in (5.2, 9.9, 14.9): R.rec(at, 'fx_coin_2', r.uniform(.05, .09), r.uniform(.42, .5), 300, 1900) # une chaîne
    R.out('menagerie', .46, 1.7, .6, 2400)
def fonderie():
    R = Room(13); r = R.r; R.fire(.5, 120)
    for _ in range(190): # le métal bout
        d = r.uniform(.05, .16); n = int(SR * d); tt = np.arange(n) / SR; f0 = r.uniform(230, 520); f1 = f0 * r.uniform(1.3, 1.9); ph = 2 * np.pi * np.cumsum(f0 + (f1 - f0) * (tt / d) ** 2) / SR; R.put(r.uniform(0, L), np.sin(ph) * np.sin(np.pi * tt / d) ** 2, r.uniform(.02, .1))
    for at in (3.3, 8.6, 12.9): n = int(SR * 1.5); tt = np.arange(n) / SR; R.put(at, flt(r.normal(0, 1, n), 1800, 6000) * np.exp(-tt * 2.6) * np.minimum(1, tt * 20), .1) # un jet de vapeur
    R.rec(6.4, 'fx_forge_2', .16, .8, 300, 2400); R.out('fonderie', .32, 1.5)
for f in (forge, taverne, chapelle, academie, menagerie, fonderie):
    if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]: f()
