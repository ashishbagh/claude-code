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
music = db(music / np.abs(music).max(), -24) * np.clip(T / 2, 0, 1) * np.clip((DUR - T) / 2, 0, 1)
sfx = np.zeros(N)
def bell(f=880, dur=4.0):
    t = np.arange(int(dur * SR)) / SR
    y = sum(np.sin(2 * np.pi * f * r * t) * a * np.exp(-t * d) for r, a, d in [(1, 1, 0.9), (2.76, 0.5, 1.6), (5.4, 0.25, 2.5), (8.9, 0.12, 4)])
    return y / np.abs(y).max()
add(sfx, db(bell(1046), -18), 0.4)                  # temple bell over the prayer
add(sfx, db(bell(784, 3), -26), 13.0)                # soft bell as Dhritarashtra appears
add(sfx, db(lp(rng.standard_normal(int(0.6 * SR)), 900) * np.exp(-np.arange(int(0.6 * SR)) / SR * 6), -20), 16.8)  # low thud on the shock
# shimmer when the blindfold is tied
sh = np.zeros(int(3 * SR)); tt = np.arange(len(sh)) / SR
for i, f in enumerate([1568, 1865, 2093, 2489, 2794, 3136]):
    sh += np.sin(2 * np.pi * f * tt) * np.exp(-np.maximum(tt - i * 0.08, 0) * 1.5) * (tt > i * 0.08)
add(sfx, db(sh / np.abs(sh).max(), -24), 32.1)
# night wind under the last shot
w = lp(rng.standard_normal(N), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * T / 5))
sfx += db(w / np.abs(w).max(), -30) * np.clip((T - 38.2) / 1.5, 0, 1)
v, vsr = sf.read('audio/voice.wav', dtype='float32'); v = np.interp(T, np.arange(len(v)) / vsr, v)
v = v / np.abs(v).max() * 0.9
duck = 1 - 0.4 * np.clip(lp(np.abs(v), 5) / 0.05, 0, 1)
mix = v + music * duck + sfx; mix = mix / np.abs(mix).max() * 0.95
sf.write('audio/mix.wav', np.stack([mix, mix], 1).astype(np.float32), SR); print('ok', round(DUR, 2))
