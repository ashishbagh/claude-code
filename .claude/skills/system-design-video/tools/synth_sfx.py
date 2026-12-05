#!/usr/bin/env python3
"""Synthesised, licence-free sounds for a project: python3 synth_sfx.py <proj> [--music SECONDS]

Writes assets/sfx/{cash-register,error-buzz,success-chime,tick,glitch,typing-short}.mp3 and, with --music,
assets/music/bed.mp3: a soft ambient tech bed (Am-F-C-G pad, pulsing bass, quiet pluck arpeggio) of the given
length. Everything is generated with numpy (fixed seed), so no download or licence is involved.
Use when Freesound is unavailable or a payment/error/success sound is wanted.
"""
import argparse
import os
import subprocess

import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def t(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.002, d=0.3):
    x = np.arange(n) / SR
    return np.minimum(1, x / a) * np.exp(-x / d)


def lp(x, cut):
    """one-pole low-pass"""
    a = np.exp(-2 * np.pi * cut / SR); y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x):
        s = (1 - a) * v + a * s; y[i] = s
    return y


def hp(x, cut):
    return x - lp(x, cut)


def place(buf, sig, at):
    i = int(at * SR); n = min(len(sig), len(buf) - i)
    buf[i:i + n] += sig[:n]


def norm(x, peak=0.9):
    return x / (np.max(np.abs(x)) + 1e-9) * peak


def bell(f, d=0.7, amp=1.0):
    tt = t(d)
    parts = [(1, 1), (2.76, 0.45), (5.4, 0.25), (8.9, 0.12)]
    return amp * sum(a * np.sin(2 * np.pi * f * r * tt) * np.exp(-tt * (3 + 2 * r)) for r, a in parts) * env(len(tt), 0.001, 10)


def cash_register():
    b = np.zeros(int(SR * 1.3))
    clk = hp(rng.standard_normal(int(SR * 0.012)), 2000) * env(int(SR * 0.012), 0.0005, 0.004)
    place(b, clk * 0.8, 0.0)
    rattle = hp(rng.standard_normal(int(SR * 0.14)), 1500) * env(int(SR * 0.14), 0.002, 0.05)
    rattle *= (1 + np.sign(np.sin(2 * np.pi * 38 * t(0.14)))) / 2
    place(b, rattle * 0.35, 0.02)
    place(b, bell(2093, 0.9, 0.7) + bell(2637, 0.9, 0.5), 0.10)      # "cha"
    place(b, bell(3136, 1.1, 0.8) + bell(4186, 1.1, 0.35), 0.22)     # "ching"
    return norm(b)


def error_buzz():
    b = np.zeros(int(SR * 0.6))
    for k, at in enumerate([0.0, 0.25]):
        tt = t(0.2); f = 140 if k == 0 else 118
        sq = np.sign(np.sin(2 * np.pi * f * tt)) + 0.6 * np.sign(np.sin(2 * np.pi * f * 1.01 * tt))
        place(b, lp(sq, 1800) * np.minimum(1, tt / 0.005) * np.minimum(1, (0.2 - tt) / 0.02), at)
    return norm(b, 0.8)


def success_chime():
    b = np.zeros(int(SR * 1.4))
    for i, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0]):
        tt = t(1.0)
        s = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt)) * env(len(tt), 0.004, 0.35)
        place(b, s * (0.8 if i < 3 else 0.6), i * 0.075)
    return norm(b)


def tick():
    b = np.zeros(int(SR * 2.0))
    for i in range(4):
        n = int(SR * 0.03); f = 3200 if i % 2 == 0 else 2500
        s = np.sin(2 * np.pi * f * t(0.03)) * env(n, 0.0003, 0.006) + 0.3 * hp(rng.standard_normal(n), 3000) * env(n, 0.0002, 0.003)
        place(b, s, i * 0.5)
    return norm(b, 0.7)


def glitch():
    b = np.zeros(int(SR * 0.5))
    for i in range(7):
        d = 0.02 + 0.03 * rng.random(); n = int(SR * d)
        s = np.round(rng.standard_normal(n) * 3) / 3 * np.sin(2 * np.pi * (300 + 1500 * rng.random()) * t(d))
        place(b, s * (0.4 + 0.6 * rng.random()), i * 0.065)
    return norm(lp(b, 5000), 0.7)


def typing():
    """Keystrokes every 45-80 ms from t=0 (no lead-in), 3 s long."""
    b = np.zeros(int(SR * 3.0))                 # long take: cues trim it with "dur" + "align": "start"
    at = 0.005
    while at < 2.95:
        n = int(SR * 0.025)
        s = hp(rng.standard_normal(n), 1800) * env(n, 0.0005, 0.006) + 0.5 * np.sin(2 * np.pi * 180 * t(0.025)) * env(n, 0.0005, 0.01)
        place(b, s * (0.6 + 0.4 * rng.random()), at); at += 0.045 + 0.035 * rng.random()
    return norm(b, 0.6)


def music(total):
    bpm = 96; beat = 60 / bpm; bar = 4 * beat
    chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]   # Am F C G
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    n = int(SR * total); out = np.zeros(n + SR * 4)
    nb = int(np.ceil(total / bar))
    for k in range(nb):
        ch = chords[k % 4]; at = k * bar; tt = t(bar + 0.6)
        pad = sum(np.sin(2 * np.pi * hz(m) * d * tt + d) for m in ch for d in (0.996, 1.004))
        pad *= np.minimum(1, tt / 0.8) * np.minimum(1, np.maximum(0, (bar + 0.6 - tt) / 0.8))
        place(out, pad * 0.10, at)
        for i in range(4):                                              # soft round bass, quarter notes
            # One octave higher than a sub-bass, pure sine, slow attack and fade-out: the earlier
            # sub-bass with a fast attack sounded like a buzzy "raspberry" whenever the voice paused.
            bt = t(beat); f = hz(ch[0] - 12)
            e = np.minimum(1, bt / 0.03) * np.exp(-bt / 0.25) * np.minimum(1, (beat - bt) / 0.05)
            place(out, np.sin(2 * np.pi * f * bt) * e * 0.12, at + i * beat)
        arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24]
        for i in range(8):                                              # quiet pluck arpeggio
            pt = t(0.5); f = hz(arp[i % 4])
            s = np.sin(2 * np.pi * f * pt) * env(len(pt), 0.002, 0.12)
            place(out, s * 0.07, at + i * beat / 2 + beat / 4)
        for i in range(4):                                              # soft hat on the off-beats
            m = int(SR * 0.04)
            place(out, hp(rng.standard_normal(m), 7000) * env(m, 0.0005, 0.01) * 0.05, at + i * beat + beat / 2)
    out = out[:n]
    fade = int(SR * 2); out[-fade:] *= np.linspace(1, 0, fade); out[:SR] *= np.linspace(0, 1, SR)
    return norm(lp(out, 9000), 0.7)


def write(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-b:a", "160k", path], input=pcm, check=True)
    print(path)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("project"); ap.add_argument("--music", type=float)
    a = ap.parse_args()
    sfx = os.path.join(a.project, "assets", "sfx")
    for name, fn in [("cash-register", cash_register), ("error-buzz", error_buzz), ("success-chime", success_chime),
                     ("tick", tick), ("glitch", glitch), ("typing-short", typing)]:
        write(os.path.join(sfx, f"{name}.mp3"), fn())
    if a.music:
        write(os.path.join(a.project, "assets", "music", "bed.mp3"), music(a.music))
