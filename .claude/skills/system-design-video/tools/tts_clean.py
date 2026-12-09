#!/usr/bin/env python3
"""Remove the loud click/burst Gemini TTS sometimes appends after the last word.

python3 tts_clean.py <clip.mp3> [...]   cleans the files in place and reports what was cut.
Also imported by gemini_tts.py (strip_end_click) so new clips are cleaned when they are made.

Seen shapes (Dec 2026): speech fades out, then within the last ~0.35 s one or two bursts at 0 dBFS
(clipped) after a gap that is quiet (-25..-55 dB) but not silent. The check: find, scanning back from the
end, the last run of >= 4 quiet 10 ms windows (< -25 dB); if anything after it is loud (> -14 dB) and the
part after it is <= 0.35 s, cut there (keeping 20 ms of the quiet run). Real words are never that short
and that loud right at the end of a sentence that already faded.
"""
import array
import math
import subprocess
import sys

QUIET, LOUD, RUN, MAXTAIL = -25.0, -14.0, 4, 35   # dB, dB, windows, windows (10 ms each)


def _db(x, k, w):
    seg = x[k:k + w]
    return 20 * math.log10(math.sqrt(sum(v * v for v in seg) / max(1, len(seg))) / 32768 + 1e-9)


def find_cut(x, rate):
    """Sample index to cut at, or None."""
    w = rate // 100
    n = len(x) // w
    if n < 20:
        return None
    first = max(0, n - 60)                                   # look at the last 0.6 s
    db = [_db(x, k * w, w) for k in range(first, n)]
    i = len(db) - 1
    while i >= RUN - 1:
        if all(v < QUIET for v in db[i - RUN + 1:i + 1]):    # a quiet run ends at window i
            tail = db[i + 1:]
            if tail and len(tail) <= MAXTAIL and max(tail) > LOUD:
                return (first + i - RUN + 1 + 2) * w         # keep 20 ms of the quiet run
            return None
        i -= 1
    return None


def strip_end_click(pcm, rate):
    x = array.array("h", pcm)
    cut = find_cut(x, rate)
    return (x[:cut] if cut else x).tobytes()


def clean_file(path, rate=48000):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(rate), "-"],
                         capture_output=True, check=True).stdout
    x = array.array("h", pcm)
    cut = find_cut(x, rate)
    if not cut:
        return None
    removed = (len(x) - cut) / rate
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", "-",
                    "-af", "areverse,afade=t=in:d=0.015,areverse", "-b:a", "192k", path],
                   input=x[:cut].tobytes(), check=True)
    return removed


if __name__ == "__main__":
    for p in sys.argv[1:]:
        r = clean_file(p)
        print(p, f"cut {r:.2f} s click" if r else "clean")
