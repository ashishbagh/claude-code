---
name: song-video
description: Turn a song into an animated lyric music video - the user pastes the lyrics and gives the original audio file; Claude splits the lyrics into sections, syncs every line and word to the recording offline (no paid APIs), designs one illustrated cartoon scene per section that acts out what the words mean (characters that sway to the beat and lip-sync, rain, moon, hearts...), with karaoke lyrics, and renders a 1080p MP4 with the original song plus a native 9:16 Instagram Reel excerpt. Use when the user shares song lyrics and asks for an animated / cartoon / lyric video, a music video, "scenes for this song", or invokes /song-video. Args - optionally a style ("cartoon" default, "watercolor", "neon", "paper-cut", "minimal"), "no-reel", "reel-only", "silent".
---

# Song → animated lyric video

`/song-video [style] [no-reel|reel-only] [silent]` + the pasted lyrics + the song file.

Output in `song-videos/<slug>/out/`: `<slug>.mp4` (1920×1080, full song), `<slug>_reel.mp4` +
`_reel_cover.jpg` (1080×1920 excerpt, ~60 s from the first chorus). Send them to the user and commit
the project (never the audio or the MP4s: they carry the copyrighted recording). Then push.

**Reference project.** Read it before you write scenes: `song-videos/bhigi-bhigi-raaton-mein/`. Look at
`video.json`, `compositions/*.html`, and `assets/monsoon.js` (scenery builders), plus `assets/theme.css`.

## Hard rules

- **No paid generation.** Never use ElevenLabs, image or video generation, or any credit-spending API.
  Every visual is drawn in code (SVG, CSS and canvas). Sync is done by the local analyser.
- **Audio comes from the user.** Use only a file the user gives you, uploaded into the session or
  already in the repo. Never download a song from YouTube, Spotify, JioSaavn or similar. If there is no
  file yet, do everything else (sections, scene plan, scenes, preview stills), then ask for the file.
- The song stays the artists' work. Credit them on the title card and the outro (singers, composer,
  lyricist, film/album, year). Confirm the credits with one WebSearch and list the sources to the user.
  Draw **original** characters, never likenesses of the actors from the film.
- Tell the user that a video using the original recording may be muted or claimed on YouTube or
  Instagram. For Instagram, offer `silent`: render without audio, then add the same song from Instagram's
  music library in the Reel editor at the excerpt's start time, which `build.py` prints.

## Stack

| Job | Tool |
|---|---|
| Lyrics → lines + sections | `tools/lyrics.py`. Handles `(x2)` markers, `[Chorus]` headers, hook detection |
| Scaffold | `tools/new_song.py`. Writes `video.json`, `lyrics.json`, scene stubs, assets |
| Sync | `tools/align.py`. Offline: mid/side vocal envelope + DP over syllable counts, anchors, LRC import |
| Beat + energy | `align.py` also writes `assets/analysis.json`: bpm, beat phase, 10 Hz energy and vocal envelopes |
| Frames | HyperFrames (HTML + GSAP, seek-driven). One composition per section |
| Runtime | `assets/lib/song.js` (`window.SG`): karaoke, canvas FX, cartoon characters + puppets, beat helpers |
| Build | `tools/build.py`. Scene cuts from line timings; excerpts; vertical; `--silent` |

`T=.claude/skills/song-video/tools`. HyperFrames CLI: `npx --yes hyperframes@0.9.67`, or the installed
hyperframes skill's launcher if there is one. You need Node ≥ 22, FFmpeg and Chrome. The Python tools
need only numpy.

## 1. Lyrics → sections

Save the paste verbatim to a file, then preview the split:

```bash
python3 $T/lyrics.py lyrics.txt
```

- `(x2)` at the end of a line repeats it as separate sung lines. In the middle of a line, it repeats
  the words before it inside that line.
- `[Chorus]`, `[Verse 2]`, `# Antara` headers set sections explicitly. Without headers, lines that
  recur become `chorus`, runs between them become `verse`, and a short tail becomes `outro`.
- If the split looks wrong (for example a chorus cut in half), add headers to the text and re-run.
  Do not hand-edit `lyrics.json`.

## 2. Scaffold

```bash
python3 $T/new_song.py song-videos/<slug> --title "<Song>" --artist "<Singers>" \
  --credits "<Film (Year)> · Music <Composer> · Lyrics <Lyricist>" --lyrics <file> [--audio <song file>]
```

This creates one scene per section, plus `s1-intro` (the instrumental opening with the title card)
and a last `sN-outro` (credits, fade to black). Sections longer than 8 lines split into `a` / `b`.
The audio is copied to `assets/song.<ext>` and git-ignored.

## 3. Sync (once the audio is there)

```bash
python3 $T/align.py song-videos/<slug>
```

This prints a table with each line's start, end, length, syllables and flags (`LONG`, `SHORT`,
`GAP`), and writes `<slug>.lrc`.

- **Mechanism.** Lead vocals sit in the centre of the stereo mix. The envelope rises where the mid
  channel beats the side channel in the 250–3500 Hz band. A dynamic program then places lines in
  order on voiced stretches, sized by syllable count. Long instrumental interludes are skipped.
  On a synthetic test with known timings, the mean error was 0.02 s.
- **Real recordings are harder** (backing vocals, humming, mono masters). Always check the flags and
  the snapshots. Fix drift in one of three ways:
  - `--anchor L1=0:21.5 --anchor L11=2:05`: pin lines whose start you know. You can ask the user
    "when does the first line start?"
  - Edit `<slug>.lrc` (or take an LRC from the user) and re-import it with `--lrc <file>`.
    Enhanced `<mm:ss.xx>` word stamps are used when present.
  - Re-run after a fix; it is fast (about 3 s for a 4-minute song).
- Never invent timings without audio. Stand-in timings for preview stills must be removed before
  committing.

## 4. Design the scenes (the creative part)

Before writing any HTML, read the lyrics for meaning and write a short scene plan for the user. It
covers the world, one shared cast, and what each section *shows*. Visualise the words, don't just
decorate them:

- "dhadkanon mein" (in the heartbeats) → a heart that beats on the beat.
- "dil ki taar se dil ki taar" (from one heart's string to another's) → two hearts joined by a
  string that hums with the energy.
- "khuli hai yeh baahein" (these arms are open) → the character's arms open on that line.
- "aao na" (come, please) → he reaches toward her at the end of each line.

Choruses reuse the same world with a progression: the first alone, then together, then resolved
(for example, the rain stops and the moon comes out). Match the song's era and mood with the palette.

Each `compositions/<id>.html` is a HyperFrames scene: everything sits inside `<template>`, the root
`<div id="root" data-composition-id="<id>">`, and ids are prefixed `#s3-…`. Declare the variables
`T` (scene length) and `S0` (song time at the scene's start). **Always:**

```js
const sc = SG.scene(window.__hyperframes.getVariables());   // getVariables must be called in the scene's own script
const tl = gsap.timeline({ paused: true });
SG.drive(tl, sc, (t) => { fx(t); him(t); her(t); });        // t = SONG time, every frame
SG.karaoke(tl, sc, "#s3-lyrics");                            // lyric lines + word fill
window.__timelines["<id>"] = tl;
```

**Time everything in song seconds.** Use `sc.at(songSec)` and `sc.line("L7", 0.5)` (local time
halfway through L7). In draw functions, use `SG.line("L7").t0` and `SG.prog(t, start, dur)`.
Because of this, the same scene works in the full video and in any Reel excerpt.

`SG` runtime (`assets/lib/song.js`):

- **Lyrics.** `SG.karaoke` builds one `.sg-line` per sung line and fills each word with `.sg-f` as
  it is sung. Long lines shrink to one row.
- **FX canvas.** `SG.fx(canvas, { rain, splash, stars, fireflies, hearts, notes, petals, snow, flash: [songSec…] })`.
  Every layer takes `amount: (t) => 0..1` to fade in or out.
- **Characters.** `SG.character(id, {skin, hair: short|long|bun|puff, hairColor, top, bottom,
  dress: pants|kurta|skirt|saree, accent, umbrella, bindi})` returns SVG; place it with
  `wrapper.innerHTML`. `SG.puppet(id, {sings: true|[lineIds], sway, bob, arms: t => [l, r], head: t => deg})`
  makes it sway on the beat, blink, and open its mouth while the vocal is on. Arm angles: 0 hangs
  down, 90 is horizontal, 170 is raised (holding the umbrella).
- **Music.** `SG.beat(t)` (1 on each beat), `SG.phase`, `SG.energy(t)`, `SG.vocal(t)`, `SG.lineAt(t)`.
- **Helpers.** `SG.titleCard(tl, "s1", at, out)`, `SG.rng(seed)` (the only randomness allowed),
  `SG.attr`, `SG.portrait`, `SG.pv(land, port)`.
- **Song scenery.** Put song-specific scenery in `assets/<name>.js`, listed in `video.json` `"scripts"`.
  For example `monsoon.js` has a town, clouds, a street lamp, a balcony, heartstrings and a road.
  Write new builders for a new world (beach, mountains, city, temple, classroom...).

Styles:

- `cartoon` (default) is flat SVG with soft glows.
- `neon` uses dark backgrounds, outline strokes and glow filters.
- `watercolor` uses paper texture via SVG `feTurbulence` and soft edges.
- `paper-cut` uses layered shapes with drop shadows.
- `minimal` is typography-led with abstract shapes.

Set the palette in `assets/theme.css` (`:root` tokens: `--sky-top`, `--sky-bot`, `--lit`, `--glow`, `--accent`).

HyperFrames rules that bite:

- No `Math.random`, `Date.now` or timers.
- Use `fromTo`, not `from`.
- Don't tween an element that has a CSS `transform`.
- Text must be ≥ 28 px.
- Holds over 3 s get `data-hold`.
- Keep characters' feet above the lyric band (landscape: y ≤ 860).

### Vertical (Reel)

`build.py --vertical` copies the scenes at 1080×1920, where `@media (orientation: portrait)` applies.
`song.css` puts the lyrics at y 1060–1250. Each scene adds portrait rules for its own ids, with
`!important` on every declaration:

- Stack the scene vertically: the window or prop on top, characters standing at y ≈ 1000.
- Lift full-frame scenery (`top: -460px; bottom: 460px`) so the ground meets their feet.
- Keep everything inside the Instagram safe area: x 65–1015, y 270–1248.

Reference: the portrait blocks in the reference project.

## 5. Build, check, look, render

```bash
python3 $T/build.py <proj>                       # full song, landscape; prints the scene cuts
cd <proj> && npx --yes hyperframes@0.9.67 check --json      # fix errors; weigh warnings
npx --yes hyperframes@0.9.67 snapshot --at <t…>  # 1–2 per scene at moments where a key line is sung
npx --yes hyperframes@0.9.67 render -o out/<slug>.mp4       # ~2–3 min per minute of song; run in background
python3 $T/build.py <proj> --vertical --reel     # excerpt: video.json "reel" {from, to} or auto (~60 s from the first chorus)
npx --yes hyperframes@0.9.67 render -o out/<slug>_reel.mp4
ffmpeg -i out/<slug>_reel.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -ar 48000 -movflags +faststart out/_n.mp4 && mv out/_n.mp4 out/<slug>_reel.mp4
ffmpeg -ss <a showcase second> -i out/<slug>_reel.mp4 -frames:v 1 -q:v 2 out/<slug>_reel_cover.jpg
python3 $T/build.py <proj>                       # leave index.html on the landscape build
```

Look at every snapshot. Check that:

- the lyric on screen is the line being sung at that time (compare with the align table);
- nothing covers the lyrics;
- characters are on the ground;
- the portrait framing is right.

Don't loudness-normalise the full-length video: keep the original master as it is. Check the render
with `ffprobe`: 1920×1080 h264 + aac, duration = the song.

## 6. Deliver

Send the MP4s and the cover with SendUserFile. Commit `song-videos/<slug>/` (the `.gitignore` already
excludes the song, the renders, `.hyperframes/` and `vertical/`) and push. Report:

- length and the excerpt window;
- how the lyrics were synced (auto, anchors or LRC) and which lines you are least sure of;
- the credits used, with their sources;
- the copyright note;
- that sync was checked against the analysis and snapshots, not by listening.
