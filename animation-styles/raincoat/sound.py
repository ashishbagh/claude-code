#!/usr/bin/env python3
"""Synthesised sound for the raincoat reels (no downloads): rain bed, footsteps, splashes,
an 8-bit meow / jump, mug clink, a soft chiptune loop, then mixed under the voice.

    python3 sound.py pixel   -> audio/mix_pixel.wav
    python3 sound.py cel     -> audio/mix_cel.wav   (softer, no chiptune: a music-box bed)
    python3 sound.py classic -> audio/mix_classic.wav (strings pad, pizzicato steps, slide whistle, harp)
"""
import json, sys
import numpy as np, soundfile as sf

SR = 48000
rng = np.random.default_rng(7)
style = sys.argv[1] if len(sys.argv) > 1 else 'pixel'
tm = json.load(open('timing.json'))
DUR = tm['duration']
N = int(DUR * SR)
t_all = np.arange(N) / SR


def onepole(x, a):  # simple low-pass
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc); y[i] = acc
    return y


def lp(x, cutoff):
    # FFT brickwall-ish low-pass with soft edge (fast for long buffers)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def hp(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (cutoff / np.maximum(f, 1)) ** 4)
    return np.fft.irfft(X, len(x))


def db(x, d): return x * 10 ** (d / 20)


def add(buf, clip, at):
    i = int(at * SR)
    if i >= len(buf): return
    clip = clip[:len(buf) - i]; buf[i:i + len(clip)] += clip


def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-t / d)


# ---- rain bed (pink-ish noise, band-limited, slow swells) ----
CUT = 24.1
noise = rng.standard_normal(N)
rain = hp(lp(noise, 6000), 400)
rain /= np.abs(rain).max()
swell = 0.85 + 0.15 * np.sin(2 * np.pi * t_all / 7.3)
# drops: sparse clicks
drops = np.zeros(N)
for k in rng.integers(0, N - 2000, int(DUR * 25)):
    n = 600; c = rng.standard_normal(n) * env(n, 0.0005, 0.004); drops[k:k + n] += c * rng.uniform(0.2, 0.6)
drops = hp(drops, 1500)
rainbed = rain * swell * 0.5 + drops * 0.4
# inside: muffled rain on the window
inside = lp(rainbed, 900)
mix_w = np.clip((t_all - (CUT - 0.4)) / 0.8, 0, 1)
bed = rainbed * (1 - mix_w) + inside * mix_w * 0.9
bed = db(bed / np.abs(bed).max(), -22)

sfx = np.zeros(N)

# ---- footsteps while walking (wet slaps) ----
SEG = [[0, 3.0], [4.9, 7.0], [10.0, 15.0], [17.3, 18.1], [22.8, 23.6]]
for a, b in SEG:
    t = a + 0.06
    while t < b:
        n = int(0.09 * SR)
        st = lp(rng.standard_normal(n), 1800) * env(n, 0.002, 0.025)
        add(sfx, db(st / np.abs(st).max(), -24), t); t += 0.25

# ---- splashes ----
def splash(size=1.0):
    n = int(0.6 * SR)
    x = hp(lp(rng.standard_normal(n), 5000), 300) * env(n, 0.004, 0.12 * size)
    blips = np.zeros(n)
    for k in rng.integers(int(0.03 * SR), n - 3000, 14):
        m = 1500; f = rng.uniform(900, 2400)
        blips[k:k + m] += np.sin(2 * np.pi * f * np.arange(m) / SR * (1 + np.arange(m) / m)) * env(m, 0.001, 0.01) * 0.4
    y = x + blips
    return y / np.abs(y).max()

add(sfx, db(splash(1.0), -10), 15.6)
add(sfx, db(splash(0.6), -15), 16.55)
add(sfx, db(splash(0.6), -15), 17.15)


def sq(freqs, dur, duty=0.5, vol=1.0, a=0.005, d=None):
    n = int(dur * SR); t = np.arange(n) / SR
    f = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(freqs)), freqs)
    ph = np.cumsum(f) / SR
    w = np.where((ph % 1) < duty, 1.0, -1.0)
    e = np.minimum(t / a, 1) * (np.exp(-t / d) if d else np.clip((dur - t) / 0.05, 0, 1))
    return lp(w * e * vol, 5000)


def tri(freqs, dur, vol=1.0, a=0.005, d=None):
    n = int(dur * SR); t = np.arange(n) / SR
    f = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(freqs)), freqs)
    ph = np.cumsum(f) / SR
    w = 4 * np.abs((ph % 1) - 0.5) - 1
    e = np.minimum(t / a, 1) * (np.exp(-t / d) if d else np.clip((dur - t) / 0.05, 0, 1))
    return w * e * vol


if style == 'pixel':
    jump = sq([300, 900], 0.18, duty=0.25)
    add(sfx, db(jump, -18), 15.0)
    meow = sq([700, 1100, 1250, 900, 650], 0.42, duty=0.25) + sq([1400, 2200, 2500, 1800, 1300], 0.42, duty=0.5, vol=0.25)
    add(sfx, db(meow / np.abs(meow).max(), -17), 17.45)
    add(sfx, db(meow / np.abs(meow).max(), -21), 19.25)
    # wipe squeaks
    for k in range(5): add(sfx, db(sq([1800, 2100], 0.05, duty=0.125), -30), 7.4 + k * 0.45)
    # heart pickup arpeggio
    for k, f in enumerate([1047, 1319, 1568, 2093]): add(sfx, db(sq([f], 0.09, duty=0.25, d=0.08), -22), 22.6 + k * 0.07)
    # title blip and CTA coin
    for k, f in enumerate([784, 1047, 1319]): add(sfx, db(sq([f], 0.08, duty=0.5, d=0.07), -24), 0.25 + k * 0.08)
    add(sfx, db(sq([988], 0.07, duty=0.5, d=0.06), -20), 31.25); add(sfx, db(sq([1319], 0.25, duty=0.5, d=0.15), -20), 31.33)
else:
    if style == 'classic':
        # mickey-mousing: a pizzicato note on every footstep, slide whistle on the jump, harp glissandos
        scale_ = [60, 62, 64, 67, 69, 72]
        k = 0
        for a, b in SEG:
            t = a + 0.06
            while t < b:
                n = scale_[k % len(scale_)] + 12; k += 1
                add(sfx, db(tri([440 * 2 ** ((n - 69) / 12)], 0.22, a=0.002, d=0.07), -24), t); t += 0.25
        sw_t = np.arange(int(0.55 * SR)) / SR
        f = 500 + 1100 * (sw_t / 0.55) ** 1.5
        add(sfx, db(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(sw_t), 0.02, 0.4), -20), 14.98)
        f = 1400 - 900 * (sw_t / 0.55)
        add(sfx, db(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(sw_t), 0.02, 0.3), -25), 15.25)
        for t0 in (0.05, tm['duration'] - 1.75):
            for i, n in enumerate([60, 64, 67, 71, 72, 76, 79, 83, 84]):
                add(sfx, db(tri([440 * 2 ** ((n - 69) / 12)], 0.6, a=0.002, d=0.25), -26), t0 + i * 0.045)
    meow_t = np.arange(int(0.55 * SR)) / SR
    f0 = 600 + 500 * np.sin(np.pi * np.clip(meow_t / 0.55, 0, 1)) ** 0.7
    ph = np.cumsum(f0) / SR
    m = (np.sin(2 * np.pi * ph) + 0.5 * np.sin(4 * np.pi * ph) + 0.25 * np.sin(6 * np.pi * ph)) * env(len(meow_t), 0.04, 0.3)
    add(sfx, db(lp(m, 3000) / np.abs(m).max(), -20), 17.45)
    add(sfx, db(lp(m, 3000) / np.abs(m).max(), -24), 19.25)
    for k, f in enumerate([1568, 2093, 2637]): add(sfx, db(tri([f], 0.5, d=0.25), -26), 22.6 + k * 0.09)
    add(sfx, db(tri([1319, 1319], 0.6, d=0.3), -24), 0.3); add(sfx, db(tri([1976], 0.6, d=0.3), -24), 0.42)
    add(sfx, db(tri([1568], 0.5, d=0.25), -22), 31.3); add(sfx, db(tri([2093], 0.6, d=0.3), -22), 31.42)

# mug clink + sip
clink = sum(np.sin(2 * np.pi * f * np.arange(int(0.5 * SR)) / SR) * w for f, w in [(2900, 1), (4300, 0.5), (6100, 0.3)]) * env(int(0.5 * SR), 0.001, 0.08)
add(sfx, db(clink / np.abs(clink).max(), -24), 24.6)
sip = lp(rng.standard_normal(int(0.5 * SR)), 2500) * env(int(0.5 * SR), 0.1, 0.2)
add(sfx, db(sip / np.abs(sip).max(), -30), 28.2)

# ---- music bed ----
music = np.zeros(N)
BPM = 84; beat = 60 / BPM
prog_ = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]]   # Cmaj7 Am7 Fmaj7 G
mid = lambda n: 440 * 2 ** ((n - 69) / 12)
t = 0.0; bar = 0
while t < DUR:
    ch = prog_[bar % 4]
    add(music, tri([mid(ch[0] - 24)], beat * 4 * 0.98, vol=0.5, d=1.6), t)
    for i in range(8):
        n = ch[[0, 1, 2, 3, 2, 1, 2, 3][i]] + 12
        if style == 'pixel':
            add(music, sq([mid(n)], beat * 0.45, duty=0.125, vol=0.16, d=0.18), t + i * beat / 2)
        elif style == 'classic':
            if i % 2 == 0: add(music, tri([mid(n + 12)], beat * 1.5, vol=0.14, d=0.5), t + i * beat / 2)
        else:
            add(music, tri([mid(n + 12)], beat * 1.2, vol=0.22, d=0.35), t + i * beat / 2)
    if style == 'classic':   # warm string pad: detuned saws, low-passed, slow attack
        n_ = int(beat * 4 * SR); tt = np.arange(n_) / SR; pad = np.zeros(n_)
        for nn in ch:
            for det in (-0.004, 0.004):
                ph = tt * mid(nn) * (1 + det); pad += (2 * (ph % 1) - 1)
        pad = lp(pad, 1400) * np.minimum(tt / 0.6, 1) * np.minimum((beat * 4 - tt) / 0.4, 1)
        add(music, pad * 0.05, t)
    t += beat * 4; bar += 1
music = db(music / np.abs(music).max(), -27)
music *= np.clip(t_all / 1.0, 0, 1) * np.clip((DUR - t_all) / 1.5, 0, 1)

# ---- voice ----
v, vsr = sf.read('audio/voice.wav', dtype='float32')
v = np.interp(np.arange(N) / SR, np.arange(len(v)) / vsr, v)[:N]
v = v / np.abs(v).max() * 0.9
# duck music + bed under the voice
venv = lp(np.abs(v), 6)
duck = 1 - 0.45 * np.clip(venv / (venv.max() * 0.25), 0, 1)
mix = v + (bed + music) * duck + sfx
mix = mix / max(np.abs(mix).max(), 1e-6) * 0.95
sf.write(f'audio/mix_{style}.wav', np.stack([mix, mix], 1).astype(np.float32), SR)
print('wrote', f'audio/mix_{style}.wav', round(len(mix) / SR, 2))
