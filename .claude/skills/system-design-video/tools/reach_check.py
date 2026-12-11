#!/usr/bin/env python3
"""Reach gate for a 9:16 Reel: python3 reach_check.py <proj> <track> [--draft]

Checks the plan against the rules in SKILL.md "Reach rules" (taken from a 1M-view UPI reel vs our ~1K-view
reels). Run it on narration.json + video.json BEFORE voicing (--draft skips the timing checks), and again
after build.py (timing_<track>.json exists). Exit 1 on any FAIL; do not voice or render until it passes.
"""
import json
import os
import re
import sys

proj, track = sys.argv[1], sys.argv[2]
draft = "--draft" in sys.argv
video = json.load(open(os.path.join(proj, "video.json")))
narr = json.load(open(os.path.join(proj, "narration.json")))[track]
fails, warns = [], []


def sentences(s):
    return [x.strip() for x in re.split(r"(?<=[.?!।])\s+", s) if x.strip()]


def words(s):
    return re.findall(r"[\w₹@'’-]+", s)


# --- hook block in video.json -------------------------------------------------------------------------------
hook = video.get("hook") or {}
for k, why in [("moment", "real place + price/number + app everyone uses (0-3 s)"),
               ("myth", "the belief the viewer holds, said to be false (3-8 s)"),
               ("question", "the open question that only the reel answers (8-13 s)"),
               ("audience", "who shares this: 'everyone who uses <app>', not 'interview prep'"),
               ("paradox", "R10 beat 1: what the app did that looks dumb ('khaali cab 90 m door, Uber ne 5 min wala diya')"),
               ("naive", "R10 beat 3: the obvious fix that breaks at scale ('har driver ki distance nikalo')"),
               ("fix", "R10 beat 5: the real technique by name + analogy ('H3 hexagons, cell ID = pin code')")]:
    if not hook.get(k):
        fails.append(f'video.json "hook.{k}" missing: {why}')

# --- first sentence ---------------------------------------------------------------------------------------
sent0 = sentences(narr[0]) if narr else []
if video.get("interview_ok") and sent0 and re.search(r"interview|इंटरव्यू", sent0[0].lower()):
    sent0 = sent0[1:]                    # the hook rules apply to what follows the interviewer's question
    while sent0 and re.search(r"चलो|chalo|पहले समझ|pehle samajh", sent0[0].lower()):
        sent0 = sent0[1:]                # ...and the "Chalo, pehle samajhte hain" bridge after it
first = sent0[0] if sent0 else ""
fw = words(first)
if not 4 <= len(fw) <= 14:
    fails.append(f"first sentence has {len(fw)} words (want 4-14, ~3 s): {first!r}")
if not re.search(r"[0-9₹]", first):
    fails.append(f"first sentence has no number/price (₹180, 2 drivers, 10 lakh): {first!r}")
banned = ["interviewer", "interview", "socha", "aaj hum", "in this video", "namaste", "hello", "doston", "welcome",
          "system design", "let's", "chalo", "trending way", "is video"]
low = first.lower()
if video.get("interview_ok"):          # the user asked for an "Interviewer ne pucha" opener
    banned = [b for b in banned if not b.startswith("interview")]
for b in banned:
    if b in low:
        fails.append(f"first sentence opens with throat-clearing / jargon '{b}': {first!r}")
opening = " ".join(sent0[:3]).lower()
if not re.search(r"\b(nahi|nahin|na|not|never|galat|myth|jhooth|sach nahi|wrong)\b|नहीं|ना\b|गलत", opening):
    fails.append("no myth-break in the first 3 sentences (a 'nahi / galat / not' line that breaks a belief)")
if "?" not in opening:
    fails.append("no open question in the first 3 sentences")

# --- R10/R11/R12 -------------------------------------------------------------------------------------------
if not video.get("captions"):
    fails.append('R11: "captions" is off: word-by-word captions are mandatory on reels (most people watch muted)')
allnarr = " ".join(narr).lower()
if not re.search(r"seedha|simple jawab|obvious|सीधा|naive|brute", allnarr):
    warns.append("R10: no naive answer said out loud ('seedha jawab: …') before the real fix")
if not re.search(r"scale nahi|nahi chalega|toot|crash|crore|लाख|करोड़|lakh|crore|fail", allnarr):
    warns.append("R10: no 'why it fails at scale' beat with a big number (crore checks/sec, 'scale nahi karta')")
if not video.get("chapters"):
    warns.append('R12: no "chapters" (HUD tags per scene: "# THE PARADOX", "# NAIVE ANSWER", "# WHY IT FAILS", "# <FIX>")')
if not video.get("interview_ok") and re.search(r"interview|इंटरव्यू", " ".join(sentences(narr[0])[:2]).lower() if narr else ""):
    fails.append("R1: interview stakes in the first 2 sentences: put the paradox first, stakes at 6-10 s")

# --- ending -----------------------------------------------------------------------------------------------
last = narr[-1].lower() if narr else ""
if not video.get("cta_ok") and re.search(r"subscribe|follow|like karo|share karo|धन्यवाद|thanks for watching", last):
    fails.append("last scene has a spoken CTA/outro: end on the answer or a part-2 question; CTA goes in the caption")
if video.get("outro_hold", 3.0) > 1.5:
    warns.append('"outro_hold" set: drop the channel outro card for Reels (people swipe at it, completion drops)')

# --- words / pacing -----------------------------------------------------------------------------------------
total_words = sum(len(words(s)) for s in narr)
est = total_words / 3.2
built = os.path.exists(os.path.join(proj, f"timing_{track}.json")) and not draft
if est > video.get("max_len", 75) and not built:                 # after build the measured length below decides
    fails.append(f"{total_words} words ≈ {est:.0f} s at 3.2 w/s (Orus Hinglish): cut to ≤ 75 s (≈ 240 words); split into part 1/part 2")
for i, s in enumerate(narr, 1):
    n = len(words(s))
    if n > 40:
        warns.append(f"scene {i}: {n} words: a scene is one beat-group, ≤ 40 words; split it")
heads = video.get("headlines") or {}
for sc in video.get("scenes", []):
    sid = sc if isinstance(sc, str) else sc.get("id")
    h = heads.get(sid)
    if not h:
        fails.append(f'scene {sid}: no on-screen headlines in video.json "headlines" (one per beat, ≤ 6 words)')
        continue
    for line in (h if isinstance(h, list) else [h]):
        if len(line.split()) > 6:
            fails.append(f"scene {sid}: headline over 6 words: {line!r}")

# --- timing (after build) -------------------------------------------------------------------------------
tp = os.path.join(proj, f"timing_{track}.json")
if not draft and os.path.exists(tp):
    t = json.load(open(tp))
    total = t.get("total") or sum(s["length"] for s in t["scenes"])
    cap = video.get("max_len", 75)          # raised only when the user asks for a longer reel
    if total > cap:
        fails.append(f"built length {total:.1f} s > {cap} s")
    for s in t["scenes"]:
        nh = len(heads.get(s["id"], [])) if isinstance(heads.get(s["id"]), list) else 1
        if s["length"] / max(nh, 1) > 5.0:
            fails.append(f'{s["id"]}: {s["length"]:.1f} s with {nh} headline(s): a new headline/visual at least every 4-5 s')
elif not draft:
    warns.append(f"{tp} not built yet: timing checks skipped")

for w in warns:
    print("WARN ", w)
for f in fails:
    print("FAIL ", f)
print("REACH CHECK:", "PASS" if not fails else f"{len(fails)} FAIL")
sys.exit(1 if fails else 0)
