---
name: system-design-video
description: Make an animated, narrated system-design explainer video – 16:9 + Reel, or a native 9:16 immersive Reel ("9:16", "vertical", "reel only", "immersive") (e.g. "Design TinyURL", "Design WhatsApp", rate limiter, news feed) - requirements, back-of-envelope estimates, API + data model, a 3D architecture diagram with request packets flowing between services (Three.js), scale-out; HyperFrames (HTML + GSAP) frames, Kokoro or ElevenLabs voice-over (English and/or Hinglish), SFX, rendered to 1080p MP4 plus an FFmpeg Instagram Reel (9:16). Use when the user asks for a system design video / animation / explainer / reel, or invokes /system-design-video. Args - the system, optionally "hinglish", "both", "elevenlabs", "no-reel", "beginner|intermediate|advanced".
---

# System-design explainer video

`/system-design-video Design TinyURL [hinglish|both] [elevenlabs] [no-reel] [beginner|intermediate|advanced] [9:16 immersive]`

Sister skill of `leetcode-video` (same engine, look and channel outro). Output in
`system-design-videos/<slug>/out/`: `<slug>.mp4` (1920×1080), `<slug>_reel.mp4` + `_reel_cover.jpg`
(1080×1920 Reel), `<slug>_hinglish.mp4` when asked. Send them to the user, commit the project, push.

Defaults, no questions unless the system is ambiguous: English narration with **Kokoro** (local, free,
`am_michael`, speed 1.12); `elevenlabs` → ElevenLabs. Hinglish → ElevenLabs (Kokoro `hm_omega` fallback).
Reel for the English track unless `no-reel`. Level default Intermediate.

**Reference project** – read it before writing scenes: `system-design-videos/tiny-url/`
(`video.json`, `narration.json`, `compositions/*.html`, `assets/tinyurl3d.js`).

## Reach rules: mandatory for every 9:16 Reel (they override anything below)

Why: a UPI explainer by another creator (Manali, ₹180 Maggi, PhonePe) got ~1M views, 131K shares, 91K saves in
50 s. Our reels (UPI song, JWT, Idempotency, Refresh Token, Distributed Lock) got ~1K. The polish was similar.
The difference was who the reel is for, the first 13 seconds, how often the screen changes, the node visuals
and the ending. Instagram ranks Reels mostly on watch time/completion and sends per reach, so a reel that only
interview-prep engineers finish and nobody forwards to a WhatsApp group stays small.

**Look at these four images before planning** (start with `references/structure.png`, the beat plan from R10) (`references/`, sources in `references/src/*.html`):
- `references/hook.png`: the hook anatomy (moment → myth-break → open question → answer) and what we did wrong.
- `references/nodes.png`: abstract wireframe boxes vs real things with icons, names and live values.
- `references/layout.png`: the frame grammar every beat follows (header strip, ≤ 6-word headline, one visual,
  red ✗ / green ✓ verdict chips, safe zones, no subscribe card).

**R1. Two audiences, in that order.** The first 6 s are for everyone who uses the product: an app moment millions
have lived (UPI soundbox, Uber giving a far cab, Zomato "order placed" twice, IRCTC Tatkal at 10:00). The body is for
engineers: a real system-design concept with its real name (H3, idempotency key, reconciliation, consistent hashing),
which is what they save. Never open with "Interviewer poochega" / "TUMNE BOLA" / a title card / "Asked at" chips.
The interview stakes may come once, *after* the paradox, at 6–10 s, as a number ("12,000 drivers. 2 second mein
match?"), never as the first line.
Exception: when the user asks for an "Interviewer ne pucha" hook, open with the question in ≤ 3 s (a quote box
on the opening frame), then go straight into the paradox. Set `"interview_ok": true` so `reach_check.py` allows it.

**R2. The hook is three beats in 13 s, written into `video.json` before anything else:**
```json
"hook": {"moment": "Manali, ₹180 ki Maggi, PhonePe se pay", "myth": "Paisa PhonePe ke paas nahi gaya",
         "question": "Toh soundbox ne '₹180 prapt hue' kaise bola?", "audience": "every UPI user"}
```
- 0–3 s **moment**: first sentence 4–14 words, a place / price / number / app / person. Frame 1 already shows
  the scene and is moving (no black, no title).
- 3–8 s **myth-break**: say the thing the viewer believes is false ("nahi", red ✗ chip).
- 8–13 s **open question**, pointing at proof they have seen or heard (soundbox voice, "ride confirmed" on two
  phones). Use the real-life sound or UI moment as audio/visual proof.

**R3. Length 45–75 s, one idea.** About 240 Hinglish words at Orus pace. A topic that needs more becomes part 1 /
part 2, and part 1 ends on the next question ("Phir NPCI tumhare bank se poochta hai: PIN sahi hai?").

**R4. The screen changes every 2–4 s.** Each beat has its own CAPS headline (≤ 6 words, one yellow word, a
question or claim) listed in `video.json` `"headlines": {"s1-hook": ["MANALI · ₹180 KI MAGGI", "₹180 PHONEPE
KE PAAS?", …]}`, and a new visual: a zoom, a new node, a phone screen step, a chip. No 15-s scene with one
static stage.

**R5. Nodes are real things** (`references/nodes.png`): an illustrated scene or a real-looking phone screen for the
user moment; diagram nodes as icon cards with the actual name (PhonePe app, YES Bank, NPCI, SBI / Ola server,
Redis, Rides DB) and the live value on them (`r77 → Raju`, `A/C ****6821`). Real company names as text; no
copied logos. Diagrams grow bottom-up or radially one node at a time, as each is said; nothing is pre-drawn.
The 3D wireframe blueprint strip (CLIENT · API · REDIS · DB) is for long-form 16:9 only, never the Reel hook.

**R6. Plain words first, term after.** "PIN phone pe hi lock ho jaata hai, PhonePe bhi nahi padh sakta" before
"encryption". Every term is said only after the viewer has seen what it does.

**R7. End on the answer or a part-2 question. No spoken subscribe, no outro card** (`outro_hold` 0). The ask
(save / comment keyword / follow for part 2) lives in the caption (ig-caption skill).
Exception: the user likes a short spoken call-out at the very end (Swiggy reel: "pasand aaya to subscribe karo,
comment PART 2"). Keep it ≤ 4 s, after the payoff, and set `"cta_ok": true` in `video.json` so `reach_check.py` allows it.
A "bhejo us dost ko jiska…" line is the best ask: shares are what limit reach (see the results log).

**R8. Gate.** Before voicing: `python3 $T/reach_check.py <proj> <track> --draft`; after `build.py`:
`python3 $T/reach_check.py <proj> <track>`. Any FAIL = rewrite, don't voice/render. Then still send the user the
first 3 frames (0 s, 4 s, 9 s) for approval before the full render.

**R9. Shareability beats polish.** (Both 1M reels used an AI voice: don't blame the voice.) Pick the fact by "would someone forward this with 'did you know?'": money,
privacy, being overcharged or the app hiding something. Deliver the surprise by 15 s, keep the payoff before the
average watch time (≈ 35 % of the length), and log each reel's Insights in the table below.

| Reel | Length | Views | Skip rate | Avg watch | Share | Save | Like | Lesson |
|---|---|---|---|---|---|---|---|---|
| Refund v1 (Dec 2026) | 54 s | not posted | | | | | | The user found it slow: 20 s of things everyone knows before the first new fact; a list of boxes, no paradox, no naive answer. Rebuilt as v2. |
| Swiggy order (Dec 2026) | 70 s | 1,367 | 45.9 % (better than typical) | 24 s | 0.2 % (worse) | 0.4 % (worse) | 2.7 % (better) | Hook rules helped the skip rate and likes; nobody forwarded it, so reach stopped after the first test batch. Payoff at 50 s came after most viewers had left. |

**R10. The paradox structure (from a 1M-view Uber/H3 reel, 50 s, ~10K sends, ~10K saves; same AI-voice + animation
format as ours, so the voice was not the difference).** Look at `references/structure.png`. Six beats, in order:
| Beat | Time | What | Uber/H3 example |
|---|---|---|---|
| 1 Paradox | 0–6 s | A character, a real place, a number, and something the app did that *looks dumb* | "Priya Koramangala mein khadi thi. Bagal wali gali mein khaali cab. Par Uber ne use 5 minute door wala driver diya." |
| 2 "Kyun?" + stakes | 6–11 s | One-word question on the character's face, then the scale as a number | "Kyun? … 12,000 drivers. 2 second mein match?" |
| 3 Naive answer | 11–20 s | The obvious fix, said plainly and *shown working* (green LOGIC ✓) | "Seedha jawab: har driver ki distance nikalo, sabse kam wala utha lo." |
| 4 Why it fails | 20–28 s | A counter explodes (1,200 req/s → 1.5 CRORE checks/s), red stamp | "SCALE NAHI KARTA ✗" |
| 5 Named real fix | 28–40 s | The real technique by name + who built it + one everyday analogy | "H3 · Uber ne banaya, open source" · "cell ID, bilkul pin code jaisa" |
| 6 Trade-off / next step | 40–50 s | One knob and its two failure ends, then end mid-mechanism (part 2) | "Bada cell: 100 drivers; chhota: lakhon cells; ~200 m" |
The paradox makes non-engineers watch and forward ("isliye Uber door wali cab deta hai!"); beats 3–5 make engineers
save. A topic with no naive-answer-that-breaks (pure consumer tips, e.g. "RBI deadlines") has no beat 3–4: it loses
the save audience. Pick topics where the app's weird behaviour is *caused by* a design decision.
`video.json` `"hook"` gains `"paradox"`, `"naive"` and `"fix"` fields; `reach_check.py` fails without them.

**R11. Karaoke captions are mandatory.** Word-by-word captions in the lower third (white, the spoken word bright, the
rest dim), on every reel: most people watch muted. Set `"captions": true`; never ship a reel with none.
`build.py` writes them (`"caption_style": "karaoke"` is the default). Show Roman Hinglish, not Devanagari: add
`"caption_text": {"hinglish": ["ATM se paisa nahi nikla, par ₹2000 kat gaye? …", …]}` (one line per scene, same
punctuation as the narration so clause timings line up). `"caption_highlight"` words turn yellow; `"caption_top"`
(default 1140) moves the band. Keep scene content above y ≈ 1100 so captions never sit on a card.

**R12. One world, a camera that never stops.** The whole reel lives in one continuous scene (a city map, a street,
a bank floor) and the camera moves to the next spot every 1.5–2.5 s: zoom in, swoop up, pan. Ideas are *shown in the
world*: brute force = rays from Priya to every car; H3 = hexagons laid over the same map; the cell ID = a label on the
hexagon. A dark screen with chips popping on it is a slide, not a reel (our refund reel). Each beat also gets:
- a HUD chapter tag top-left that changes per beat: `# THE PARADOX`, `# NAIVE ANSWER`, `# WHY IT FAILS`, `# H3`;
- a live counter top-right that ticks the whole time (LIVE DRIVERS 12,463 → 12,495; CHECKS/SEC 1.5 CRORE);
- labels as small mono tags pinned to objects in the world (`KHAALI CAB // 90 M`, `ASSIGNED // 5 MIN`).
For a low-poly 3D night-city look use the `system-design-reel` skill if it is available; otherwise build the world
as one large SVG/illustration and move a GSAP camera over it.

**R13. Numbers are the punchlines.** Every beat lands on one big number reveal (90 m vs 5 min, 12,000 drivers,
2 s, 1.5 crore, 200 m). Our only mid-reel like spike (Swiggy) was the "15 MIN" reveal.

Where the sections below disagree (8 scenes ≤ 2:50, "Asked at" in the intro, interviewer opener, channel outro
required), the Reach rules win for Reels. Those rules still apply to the 16:9 long-form video.

## Two formats

- **Landscape (default)**: 1920×1080 explainer + a Reel made from it by `insta.py` (letterboxed video,
  blurred fill, captions). Reference: `system-design-videos/tiny-url/`.
- **Vertical immersive** ("9:16", "vertical", "reel only", "immersive"): rendered natively at 1080×1920,
  one video that IS the Reel. Scaffold with `--vertical`. Reference: `system-design-videos/whatsapp/`.
  **Diagram style: flat 2D flowchart (`assets/lib/sdflow.js`), not 3D.** Users found the 3D version confusing in
  9:16: the shapes didn't read as phone / server / database at a glance, and the direction of travel was unclear.
  Keep the 3D engine (`sd3d.js`) for 16:9 only.
  - **Icon cards:** `SD.Flow(el, { nodes: { id: { icon: "📱", label: "Priya", color, x, y } }, edges, card: { w: 290, h: 100 } })`.
    One emoji and one short word per card, and each component type gets its own colour.
  - **Grid:** 3 columns (centres x 225 / 540 / 855), rows 150 px apart from y 730 (to 1180). Arrange it so no
    arrow ever passes through another card. Leave the middle column empty on a row whose two ends talk to each other.
  - **Each scene places only the cards it talks about.** Use a catalog plus per-scene layouts: see
    `system-design-videos/whatsapp/assets/whatsappflow.js` (`WaFlow(el, "core", ids)`).
  - **Every hop is an arrow that grows from sender to receiver**, labelled ("Hi!", "ack", "✓✓"), lit for a moment,
    then gone: `F.draw(t, { appear, dim, glow, hops: [[from, to, sec, dur, label, color, keepSec?], …] })`.
    `keepSec: 99` draws a connection that stays open (WebSocket). Cards glow when a hop arrives. Labels on
    vertical arrows sit beside them, never on a card. Dashed guide lines show the possible paths.
  - **Route strip** in the top bar (`.v-route` + `.v-step`, `LC.route`) shows which hop is happening.
  - **Zones:** top bar + route 280–400, headline / chat bubble / note 450–680, flowchart 680–1240, nothing below
    (the app's UI). Keep one-line headlines (58–64 px) when the flow starts at row 1.
  - **Renders fast:** no WebGL, about 5–8 minutes for 2:40.
  - **A story with characters:** two users (Priya → Rahul), a chat bubble whose ticks change as the flow runs,
    phone cards. Show the product's own UI moment, not only a label.
  - **Opening scene:** the title card with "Asked at" is up from frame 0 to about 1.5 s (`cover_at` 0.9). Then the
    story starts on the first words. When the narration names the companies, the compact `.sd-asked.sm` strip
    must be on screen at that moment: time it with `cues.py`, never a fixed exit.
  - **Captions** (optional, `"captions": true`): `build.py` writes `compositions/captions-<track>.html` from
    the narration (clause times from `cues.py`, readable chunks, `"caption_highlight"` words yellow). Off when
    the user asks. Devanagari uses the bundled Noto Sans Devanagari.
  - **Safe area (Instagram Reels):** text only inside x 65–1015, y 269–1248. `hyperframes check` flags the rest.
  - **Classes** (`sdv.css`): `.f-card .f-pill` (flowchart), `.v-top .v-name .v-route .v-step`, `.v-hero` (title card + `.sd-asked`), `.v-kicker`,
    `.v-card .v-row(.nf) .v-stat .v-big`, `.v-chat .v-bubble(.in) .v-ticks(.read)`, `.v-vignette`, `.v-outro`.
  - **Length:** 8 scenes, ≤ 2:50. Hinglish runs about 20% longer than English, so ~45 words per scene.
  - **Delivery:** `insta.py` only normalises it to −14 LUFS and grabs the cover (frame at `cover_at`, the title card).

## Theme 2: "blueprint glow" (the Rate Limiter series)

The Rate Limiter series (part 1: `system-design-videos/rate-limiter`, stage module `assets/rl3d.js`; part 2:
`system-design-videos/rate-limiter-2`) uses this look. Use it for any later part of that series, or when the user
asks for "the rate limiter style" / "blueprint". It merges a CI/CD reel (3D wireframe pipeline strip, terminals,
STEP chips, glowing cubes) with a backendlore reel (part tracker, quote box, ticking counters, glowing dot crowd
with rays, dot-grid black background). LeetCode videos keep their own style – never change `leetcode-video` for this.
Defaults: Hinglish, ElevenLabs Prashant, native 9:16 only, no captions, channel outro at the end.
- **Files:** `theme-blueprint/blueprint.css` (copy as the project's `assets/sd.css`, with no `"styles"`) and
  `theme-blueprint/blueprint.js` (copy to `assets/lib/blueprint.js`, list it first in `"scripts"`). The JS defines
  `window.SD` with `renderer / strip / wireBox / glowCube / grid / label / textTex / rail / type / vals / count /
  dotField / rays`, and it replaces the flowchart `SD`, so don't mix the two themes in one project.
- **Layout (1080×1920, scenes declare 1080×1920 directly):**
  - `@DSALGO_AI` and the part tracker `1/3 · THE PROBLEM` → `2/3 · THE IDEA` → `3/3 · …` at y 150.
  - `.sd-rail` (one segment per scene) at y 206 and the `.sd-tag` bracket label at y 262.
  - The 3D pipeline strip `CLIENT · LIMITER · API · REDIS · DB` drawn at y 290–630 (stage status: 0 idle, 1 active,
    2 done, 3 error).
  - The `.sd-frame` work area (y 650–1250) with `.sd-chip` `STEP 0N · …` and `.sd-meta`, then a main 3D band
    (`view: [700, ~360]`), then a `.sd-term` terminal, `.sd-count` counter, `.sd-rows` or `.sd-quote` below it.
  - No captions and no headlines; the narration carries the words.
- **Stage module:** `assets/<topic>3d.js` with one `draw(state)` that draws the strip (`R.view(strip.scene,
  strip.camera, 290, 340)`) and the topic's props from time-derived state. Reference: `rate-limiter-2/assets/swc3d.js`
  (two minute-windows, request cubes, NOW marker, sliding 60 s frame with the overlap shaded, token bucket).
- **3D band legibility:** keep the camera close (≈ (0, 2.4, 6.1), fov 30). Put numbers *inside* the props, not
  above them, because labels above the band's top edge get clipped. Check one full frame per scene before rendering.
- **Topics in a series:** reuse part 1's running example and limits (e.g. 4 requests / user), and open with
  `TUMNE BOLA / INTERVIEWER` asking the follow-up question.
- **Elements:** `.sd-term` terminal (`h5` header, `.sd-cmd` typed with `SD.type`, `.sd-out` `ok`/`err`/`warn`);
  `.sd-head` amber mono `h4` + muted `p` lines with `<b>` values; `.sd-rows` / `.sd-row` (`.hot` = recommended);
  `.sd-quote` (`<label>INTERVIEWER:</label>` or `TUMNE BOLA:` + amber-bordered `<div>` in Roman Hinglish, `.red` =
  the naive answer that fails); `.sd-count` big amber number ticking with `SD.count` (Indian grouping 2,33,600, red
  when the limit breaks); `SD.dotField` + `SD.rays` for a crowd of users/servers firing at one target (amber → red
  under load). Hook: quote box with the interview question + a **clean title** `.sd-title` (`<small>` tagline) – no
  particle lettering (the user found it odd); then the strip fades in.
- **Palette per stage:** green `#34d399`, amber `#ff9f2e`, cyan `#22d3ee`, pink `#f472b6`, violet `#a78bfa`, yellow
  `#facc15`; red `#f87171` for errors. All text ≥ 28 px, mono for labels.
- **Plan (7 scenes, ~2:00):** `s1-hook` (interview question + one-line definition) → `s2-problem` (what breaks:
  red chip, error stage, failing terminal) → `s3-idea` (core mechanism as a 3D object + `.sd-head` parameters) →
  `s4…s5` (one concrete example step by step) → `s6-scale` (distributed: Redis, replicas, queues) → `s7-recap`
  (trade-offs as `.sd-row`s + channel outro `lc-outro sd-outro`, `data-hold`).
- **Scaffold:** `python3 $T/new_sd_project.py system-design-videos/<slug> --title "<Topic>" --scenes s1-hook …`,
  then build with `leetcode-video`'s `build.py <proj> hinglish --vertical`. Props from time-derived state only
  (`SD.rand(seed)`, no `Math.random`).

## Stack

| Job | Tool | Where |
|---|---|---|
| Frames | HyperFrames (HTML + GSAP, seek-driven, headless Chrome) | `compositions/*.html`, `index.html` (generated) |
| 3D architecture | Three.js r159 + `SD.Arch` (nodes, edges, packets) driven from the timeline | `assets/lib/sd3d.js`, `assets/<system>3d.js` |
| Voice | Kokoro-82M via `hyperframes tts` (`tools/voice.py`) or ElevenLabs MCP | `assets/audio/<track>/s<i>.mp3` |
| Cues | `tools/cues.py`: each clause's start as a fraction of the narration, snapped to pauses | stdout |
| Sound | Freesound (CC0/CC BY) → bundled library (`tools/sfx.py`) | `assets/sfx/` + `CREDITS.md` |
| Timing | `tools/build.py`: scene i lasts clip i + pad; SFX peak-aligned | `index.html`, `timing_<track>.json` |
| Reel | FFmpeg (`tools/insta.py`): 9:16, burned captions, −14 LUFS, cover | `out/<slug>_reel.mp4` |

`T=.claude/skills/system-design-video/tools`. HyperFrames CLI (`$HF`): `npx --yes hyperframes@0.9.67`
(or the `hyperframes` skill's launcher if installed). Needs Node ≥ 22, FFmpeg, Chrome (`$HF doctor`), and
for Kokoro `pip install kokoro-onnx soundfile` (model downloads from github.com on first run).

## 1. Plan (8 scenes, ≤ 2:50 total so the Reel fits under 3:00)

Interview order – the way a strong candidate answers. Pick ONE concrete running example (one URL, one
user, one message) and carry it through every scene; numbers on screen must add up.

| Scene | Content |
|---|---|
| `s1-requirements` | title card visible from frame 0 (thumbnail) with the **"Asked at" companies** → the product in one picture (e.g. long URL → short URL) → `.sd-req` Functional / Non-functional columns, compact "Asked at" strip underneath |
| `s2-estimates` | `.sd-stats` 4 cards with count-up numbers (QPS writes/reads, storage, key space…) + one visual (read:write bar, alphabet math) |
| `s3-api` | `.sd-api` endpoint cards (lines revealed as narrated) + `.sd-table` schema + why that DB type |
| `s4-architecture` | the 3D diagram builds node by node as each component is named; a few requests flow at the end |
| `s5…` flows | one scene per core flow (write path, read path): packets hop node to node, nodes glow on arrival; right `.sd-steps` list + a detail panel (encoding, response…) |
| `s7-scale` | scale-out in 3D (shards, replicas, queue + workers, CDN…) + `.sd-chip` row under the header |
| `s8-recap` | 4 recap `.sd-stat` cards + the **channel outro** (required) |

Say the trade-offs out loud (hash vs counter, 301 vs 302, SQL vs KV, push vs pull) – that is what the
viewer is here for. Double-check every estimate with Python before it goes on screen.

## 2. "Asked at" companies (required in the intro)

Every video shows which companies are reported to ask the question. Before scaffolding, WebSearch
(`"design <system>" system design interview asked at companies`) and keep 3–6 companies that a
question bank or interview report names for *this* question – e.g. Hello Interview, EnjoyAlgorithms,
Exponent, LeetCode Discuss, Glassdoor, Blind. Order by how many sources agree. Never invent or pad the
list; if nothing credible names a company, drop the row (pass no `--asked-at`) and tell the user.
Plain-text wordmark chips only, no company logos. Save the URLs in `video.json` `"asked_at_sources"`
and list them for the user at delivery – these are community reports, not official statements.

Where it shows: the scaffolded `s1` stub puts an `.sd-asked` row on the title card (chips pop in from
0.5 s, card holds to 3.4 s, so it is also on the Reel cover at 2.5 s) and a compact `.sd-asked.sm`
strip above the caption band once the requirements are up (`LC.askedAt(tl, sel, atSec)`). Optionally
say it in the first narration sentence ("…a favourite at Google and Amazon.").

## 3. Scaffold + narration

```
python3 $T/new_project.py system-design-videos/<slug> --title "Design TinyURL" --level Beginner --scenes 8 \
    --asked-at "Google,Amazon,Meta,Netflix,Adobe"            # add --vertical for the 9:16 immersive format
```
(`--vertical` writes no scene stubs: copy the structure of `system-design-videos/whatsapp/compositions/`
and `assets/whatsappflow.js`. Before the full render, send the user 3–4 still frames to approve.)
Rename `s5-flow1`/`s6-flow2` to what they show (`s5-shorten`, `s6-redirect`) in `compositions/` and
`video.json`. Fill `narration.json` `{"en": [...], "hinglish": [...]}` – 40–60 words per scene, spoken
style, sentences in the order the visuals appear. Spell for TTS: "tiny U R L dot com", "base sixty-two",
"three-oh-two", "Q P S", "D S Algo A I". Hinglish: Hindi in Devanagari, technical words in English.
**The last scene's narration ends with the channel call-out:**
English "Thanks for watching! Subscribe to D S Algo A I on YouTube and Instagram for more such videos."
Hinglish "देखने के लिए धन्यवाद! ऐसी और videos के लिए, YouTube और Instagram पर D S Algo A I को subscribe करो."

## 4. Voice, then cues

- **Kokoro** (default English): `python3 $T/voice.py <proj> en` (voice + `speed` from `video.json`).
  Sum the clip lengths; if clips + 0.6 s/scene + 3 s outro > 175 s, raise `speed` (≤ 1.15) or cut words.
- **ElevenLabs**: English Daniel `onwK4e9ZLuTAKqWW03F9`, Hinglish Prashant `j7yQHuKNC1hdt1LBPAks`,
  `eleven_v4`, one scene at a time (generate → poll → `curl -sSfo .../s<i>.mp3 "<content_url>"`),
  never re-send a completed scene. Needs `elevenlabsusercontent.com` allowed.
- `python3 $T/cues.py <proj> en` prints every clause's start as a fraction of S. Time each visual to the
  clause that names it (`0.41 * S` when "key generation service" is said).

## 5. Scenes

HyperFrames scene rules are the same as `leetcode-video`: everything in `<template>`, root
`<div id="root" data-composition-id="<id>">`, one paused GSAP timeline in `window.__timelines["<id>"]`,
prefixed ids, `const { T, S = T } = window.__hyperframes.getVariables()` with both declared in
`data-composition-variables`, times as fractions of **S**. No `Math.random`/`Date.now`/timers; `fromTo`
not `from`; text ≥ 28 px; captions only in the caption band; `data-hold` on deliberate stills.

Shared CSS: `lc.css` (header `.lc-header/.lc-badge/.lc-title/.lc-diff lc-easy|medium|hard`, `.lc-caption`,
`.lc-panel`, `.lc-outro`, `.lc-titlecard`, `.lc-fill`) + `sd.css` (`.sd-req/.sd-li`, `.sd-stats/.sd-stat`
(`.green/.blue/.pink`), `.sd-api/.sd-method sd-post|sd-get/.sd-path`, `.sd-table/.sd-th/.sd-row`,
`.sd-steps/.sd-step` (`.hit/.miss`), `.sd-token`, `.sd-chip`, `.sd-asked/.sd-co` (`.sm` compact)). Header in every scene:
`<span class="lc-badge">System Design</span><span class="lc-title">Design X</span><span class="lc-diff lc-easy">Beginner</span>`.
`window.LC` helpers: `captions`, `values`, `listItems`, `outro`, `askedAt`, `drive`, `prog/smooth/clamp`.

### 3D architecture (`assets/lib/sd3d.js`)

Put the layout in `assets/<system>3d.js` (listed in `video.json` `"scripts"`), shared by every 3D scene:

```js
window.TinyArch = (canvas, opts = {}) => {
  const A = SD.Arch(canvas, Object.assign({ nodes: NODES, edges: EDGES,
    cam: { dist: 18.5, elev: 0.86, target: [-1.4, 0, 0.9] } }, opts));
  A.base = (extra) => ({ ...everyCoreNodeAt1_scaleOutAt0, ...extra });
  return A;
};
```
- Node: `{ id, kind, x, z, label, color?, scale?, labelPos: "front"? }`; kinds `client phone lb server cache db
  kgs queue worker cdn` (each its own low-poly shape + colour). x runs left→right in request order
  (client −6.4 … storage +3), z back→front; keep ≥ 1.8 between nodes. A group of N servers: label only
  the front one with `labelPos: "front"`.
- `A.draw({ appear, fade, glow, packets, hot, orbit, dist, target })` inside `LC.drive(tl, T, t => …)`.
- Flows as hops `[from, to, startSec, durSec, label, color]`: `packets: SD.hop(t, hops)`,
  `hot: SD.lit(t, hops)`, `glow: SD.glowFrom(t, hops)`. Colours: request `#38bdf8`, data/OK `#22c55e`,
  miss/error `#ef4444`, response `#facc15`, async `#fb923c`. Short labels ("GET /g7Rk2Xp", "HIT", "302").
- Scenes with a right-hand panel: `TinyArch(canvas, { shiftX: 330 })`, panels at `left: 1340px; width: 500px`.
- Replacing a node (one DB → shards): animate its `appear` back to 0 while the new ones rise.

## 6. Sound

`video.json` `"sfx"`: `{"scene", "at": fraction of S | "sec", "sound", "volume"}` – whoosh on title and
3D entrances, pop / click-soft on cards and steps, ping when a key value lands (ID, cache hit), one
impact on the payoff, sparkle on the outro. `python3 $T/sfx.py <proj>` tries Freesound, else copies the
bundled library (`sfx-library/`). Keep `assets/sfx/CREDITS.md`.

## 7. Build, check, look, render

```
python3 $T/build.py <proj> en
cd <proj> && $HF check --json            # fix errors; fix text_below_floor, first_frame_empty, dead_stretch
$HF snapshot --at <t1,t2,…>              # 2 per scene (times from timing_en.json); read the contact sheet,
                                         # then one full frame of each 3D scene: labels overlapping? cut off?
$HF render -o out/<slug>.mp4             # ~20 min for 2:45 (software WebGL); run in background
python3 $T/insta.py <proj> en            # Reel + cover (vertical project: loudness + cover only)
python3 $T/build.py <proj> hinglish && $HF render -o out/<slug>_hinglish.mp4   # if asked
python3 $T/build.py <proj> en            # leave index.html on English
```
Verify with `ffprobe` (1920×1080 h264 + aac, duration ≈ timing total) and loudness
(`ffmpeg -i out/<slug>.mp4 -af ebur128=peak=true -f null - 2>&1 | tail`); outside −16…−14 LUFS →
`ffmpeg -i in.mp4 -c:v copy -af loudnorm=I=-15:TP=-1.5:LRA=11 -c:a aac -b:a 192k -ar 48000 -movflags +faststart out.mp4`.

## 8. Deliver

SendUserFile the MP4s (+ cover), commit `system-design-videos/<slug>/` (not `.hyperframes/`), push.
Report: length, the "Asked at" companies with their source links, voice + engine, SFX source (Freesound or bundled – and why), anything skipped, and that
audio was measured, not heard.
