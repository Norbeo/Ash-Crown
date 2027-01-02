# Feu de camp (1er janv. 2027) : crépitements + souffle, boucle de 12 s → sfx/camp_fire.mp3
# Comme les tambours : 0,5 s de la suite en trop (loopStart .25, voir 20_010_drums.js). Un téléphone ne rend rien sous 180 Hz : tout est entre 250 et 7000 Hz.
import numpy as np, subprocess, wave
from scipy.signal import butter, sosfilt
SR, L, PAD = 44100, 12.0, .25; N = int(SR * L); r = np.random.default_rng(27)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), np.concatenate([x[-SR:], x]))[SR:]  # filtré en boucle
t = np.arange(N) / SR
def slow(k, lo, hi): # modulation lente qui boucle
    s = sum(np.sin(2 * np.pi * (i * t / L) + r.uniform(0, 6.28)) * r.uniform(.3, 1) / i ** .5 for i in k); s = (s - s.min()) / (s.max() - s.min()); return lo + (hi - lo) * s
breath = bp(r.normal(0, 1, N), 260, 900) * slow(range(2, 19), .35, 1) * .16 + bp(r.normal(0, 1, N), 1200, 4200) * slow(range(5, 40), .1, 1) ** 2 * .05
out = breath.copy()
def add(at, x):
    i = (int(at * SR) + np.arange(len(x))) % N; np.add.at(out, i, x)
for _ in range(330): # petits crépitements, par grappes
    at = r.uniform(0, L); n = int(SR * r.uniform(.002, .012)); f0 = r.uniform(1400, 5200); e = np.exp(-np.arange(n * 4) / n); x = r.normal(0, 1, n * 4) * e
    x = sosfilt(butter(2, [f0 * .6, min(9000, f0 * 1.7)], 'band', fs=SR, output='sos'), x); g = r.pareto(2.4) * .22 + .05
    for j in range(r.integers(1, 5)): add(at + j * r.uniform(.012, .06), x * min(g, .8) * r.uniform(.4, 1))
for _ in range(9): # une bûche claque
    at = r.uniform(0, L); n = int(SR * .035); x = r.normal(0, 1, n * 5) * np.exp(-np.arange(n * 5) / n); x = sosfilt(butter(2, [320, 2400], 'band', fs=SR, output='sos'), x); add(at, x * r.uniform(.5, .95)); add(at + .004, r.normal(0, 1, 500) * np.exp(-np.arange(500) / 90) * .35)
out = np.tanh(out * 1.5); out /= np.abs(out).max() / .8
full = np.concatenate([out[-int(PAD * SR):], out, out[:int(PAD * SR)]])
w = wave.open('/tmp/fire.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((full * 32767).astype('<i2').tobytes()); w.close()
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/fire.wav', '-c:a', 'libmp3lame', '-b:a', '72k', 'sfx/camp_fire.mp3'], check=True)
print('rms', round(float(np.sqrt((out ** 2).mean())), 3))
