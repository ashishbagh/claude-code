#!/usr/bin/env python3
"""Synthesised score under the Kokoro voice: tanpura drone, temple bell, shimmer on the blindfold, night wind."""
import json, numpy as np, soundfile as sf
SR = 48000; rng = np.random.default_rng(3)
tm = json.load(open('timing.json')); DUR = tm['duration']; N = int(DUR * SR); T = np.arange(N) / SR
def lp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / fc) ** 4); return np.fft.irfft(X, len(x))
def add(b, x, at):
    i = int(at * SR); x = x[:max(0, len(b) - i)]; b[i:i + len(x)] += x
def db(x, d): return x * 10 ** (d / 20)
def pluck(f, dur=4.0):          # tanpura string: many harmonics, slow decay, a little "jawari" buzz
    t = np.arange(int(dur * SR)) / SR; y = np.zeros_like(t)
    for h in range(1, 14):
        y += np.sin(2 * np.pi * f * h * t * (1 + 0.0004 * h)) * (1 / h ** 0.9) * np.exp(-t * (0.5 + h * 0.12)) * (1 + 0.3 * np.sin(2 * np.pi * 0.7 * t * h))
    return y * np.minimum(t / 0.01, 1)
SA = 138.6                       # C#3
music = np.zeros(N); t = 0.0
while t < DUR:
    for f in (SA * 1.5 / 2, SA, SA, SA / 2):      # Pa Sa Sa Sa(low)
        add(music, pluck(f), t); t += 1.1
music = db(music / np.abs(music).max(), -24) * np.clip((T - 7.5) / 1.5, 0, 1) * np.clip((DUR - T) / 2, 0, 1)
sfx = np.zeros(N)
def bell(f=880, dur=4.0):
    t = np.arange(int(dur * SR)) / SR
    y = sum(np.sin(2 * np.pi * f * r * t) * a * np.exp(-t * d) for r, a, d in [(1, 1, 0.9), (2.76, 0.5, 1.6), (5.4, 0.25, 2.5), (8.9, 0.12, 4)])
    return y / np.abs(y).max()
add(sfx, db(bell(1046), -18), 8.5)                  # temple bell over the prayer
add(sfx, db(bell(784, 3), -26), 23.9)                # soft bell as Dhritarashtra appears
add(sfx, db(lp(rng.standard_normal(int(0.6 * SR)), 900) * np.exp(-np.arange(int(0.6 * SR)) / SR * 6), -20), 29.8)  # low thud on the shock
# shimmer when the blindfold is tied
sh = np.zeros(int(3 * SR)); tt = np.arange(len(sh)) / SR
for i, f in enumerate([1568, 1865, 2093, 2489, 2794, 3136]):
    sh += np.sin(2 * np.pi * f * tt) * np.exp(-np.maximum(tt - i * 0.08, 0) * 1.5) * (tt > i * 0.08)
add(sfx, db(sh / np.abs(sh).max(), -24), 46.4)
# hook: riser into a deep boom on the hard cut, and a second hit on "KUCH NAHI DEKHA"
rt = np.arange(int(2.6 * SR)) / SR
k_ = rt / 2.6
riser = (lp(rng.standard_normal(len(rt)), 600) * (1 - k_) + lp(rng.standard_normal(len(rt)), 4000) * k_ + 0.3 * np.sin(2 * np.pi * np.cumsum(200 + 900 * k_ ** 2) / SR)) * k_ ** 2
add(sfx, db(riser / np.abs(riser).max(), -20), 0.4)
def boom(f0=55, dur=2.5):
    t = np.arange(int(dur * SR)) / SR; f = f0 * (1 + 1.5 * np.exp(-t * 12))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6) + lp(rng.standard_normal(len(t)), 300) * np.exp(-t * 8) * 0.5
    return y / np.abs(y).max()
add(sfx, db(boom(), -6), 3.0)
add(sfx, db(boom(48, 2.2), -9), 6.75)
# night wind under the last shot
w = lp(rng.standard_normal(N), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * T / 5))
sfx += db(w / np.abs(w).max(), -30) * np.clip((T - 52.3) / 1.5, 0, 1)
import subprocess
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/voice.wav', '-af', 'aresample=48000:resampler=soxr,lowpass=f=11000', '-f', 'f32le', '-ac', '1', '-'], capture_output=True, check=True).stdout
v = np.frombuffer(raw, np.float32).copy(); v = np.pad(v, (0, max(0, N - len(v))))[:N]
v = v / np.abs(v).max() * 0.9
duck = 1 - 0.4 * np.clip(lp(np.abs(v), 5) / 0.05, 0, 1)
mix = v + music * duck + sfx; mix = mix / np.abs(mix).max() * 0.95
# gentle compression so the limiter does little work: soft knee above -12 dBFS
th = 10 ** (-12 / 20); a_ = np.abs(mix); mix = np.where(a_ > th, np.sign(mix) * (th + (a_ - th) * 0.4), mix)
# master: gain to about -14.5 LUFS is done by ffmpeg later; here a lookahead peak limiter at -6 dBFS (AAC overshoots a few dB on this voice)
from numpy.lib.stride_tricks import sliding_window_view
lim = 10 ** (-6 / 20); need = np.minimum(1, lim / np.maximum(np.abs(mix), 1e-9)); la = int(0.005 * SR)
w = sliding_window_view(np.concatenate([need, np.ones(la)]), la + 1).min(1); g = np.empty_like(w); cur = 1.0; rel = np.exp(-1 / (0.08 * SR))
for i, x in enumerate(w):
    cur = x if x < cur else cur * rel + x * (1 - rel); g[i] = cur
mix = lp(mix * g, 16000)
sf.write('audio/mix.wav', np.stack([mix, mix], 1).astype(np.float32), SR); print('ok', round(DUR, 2))
