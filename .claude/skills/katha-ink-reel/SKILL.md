---
name: katha-ink-reel
description: Make a 9:16 god-story (katha) Instagram reel for @godstories-infinity (Hindi) or @godstories_english (English) in the colourful inked 3D cartoon style of the Banke Bihari reel - cute big-eyed Kanha and devotees, bold ink outlines, painted temple, lane, grove and bedroom sets, Algenib narration, word-by-word captions, real-instrument score - in Hindi, English or both. Use when the user asks for a new katha, Krishna / Kanha / Radha / mandir reel in this cartoon style, "same style as Banke Bihari", an English (or Hindi) version of such a reel, or changes to one. Args - the story, optionally "hindi", "english" or "both".
---

# Inked 3D katha reel

One film, any number of languages: the shots are written once in "master" seconds, and captions, cuts and music
stretch to fit each voice. No image or video generation APIs are used. Do not call any; the user does not want that.

```bash
.claude/skills/katha-ink-reel/tools/new_reel.sh <folder>   # about 25 s; starts as the finished Banke Bihari reel
cd <folder>
python3 make_lang.py hi.cfg.json && bash build.sh          # or en.cfg.json
./st.sh s.jpg 1.5 7.3 12 20                                # stills at these seconds of the real video -> look at them
python3 music.py                                           # snd/final.wav = voice + score
./finish.sh My_Reel_Hindi                                  # background job, about 10 min: 1080p, 720p, cover, checks
```
`segF/` holds one clip per shot. To redo one shot, rebuild, run its line from `jobs.txt`
(`PAGE=film node shoot.js f seg ...`), then repeat the `ffmpeg` lines of `finish.sh`. Empty `segF/` before changing language.

## Order of work
1. **Facts.** Search first. What is only folk belief is said so in the voice ("कहते हैं", "मान्यता है", "They say",
   "It's believed") and labelled on screen. Leave out what you cannot confirm.
2. **Script**, 110-165 words, 50-55 s, with three hook options. *Wait for a yes.*
3. **Voice.** *Wait for a yes* on the first language. A second language of an approved reel can go straight through.
4. **Stills** of new characters or sets. *Wait for a yes* only if the look is new.
5. Render, check, send: 720p preview (under 30 MB), 1080p, cover. Then the caption (`ig-caption` skill if present).

## Script rules (learned from a 264K-like reference reel)
- The hook is odd, warm and visual, and needs no background ("Don't look at this God for too long... He'll follow you home!").
  Fear and riddles about ash did badly; a surprising fact from God's daily life did well.
- Short sentences, one idea each. A new question or turn every 2-3 lines. Family feeling at the end.
- The last line runs into the first, and the last picture is the first picture, so the reel loops.
- One share line on screen ("उसे भेजिए, जिसके साथ..."), then "Comment: ..." and the follow line:
  **Hindi reels: Follow @godstories-infinity. English reels: Follow @godstories_english.**

## Voice
`say.py script.txt take1 hi|en`, two or three takes in parallel, then `tighten.py take.mp3 voice.mp3 .30`
(shortens pauses, never speeds speech), then `hear.py voice.mp3 heard.json hi|en "names"`.
- One continuous take, voice Algenib, no "hmmm".
- The model often **reads the direction aloud**. Look at the transcript, find where the story starts and cut before it:
  `ffmpeg -ss <sec> -i take.wav ...`. Short directions are safer than long ones.
- **English:** without `en-IN` and a direction asking for an Indian accent it sounds American and says "Vrindavan" wrong.
  Write sacred names in Devanagari inside the English script (`In वृंदावन's बांके बिहारी temple`), as in `script_en.txt`.
  Keep English plurals in Latin letters (gopis, not गोपियों). Translate the feeling, not word for word.

## Language file (`xx.cfg.json`)
- `lines`: caption text, split where the eye should rest. One token per heard word. `Bihari_ji:2` = shown as one, heard as two words.
- `anchors`: master second of a shot -> the words that start it in this voice. Empty for the master language.
  `master_end` is the master voice's length in seconds.
- `music_skip`: anchors the music ignores, so a rhythm does not change speed halfway.
- `text`: title, share line, comment line, follow line (the handle differs by language, see above), belief labels, "shhh", and the one word shown huge (`why`).
- `make_lang.py` prints words where caption and voice differ: read them. It also prints each shot's speed: keep it
  between 0.7 and 1.7 by moving an anchor, or a jump turns into slow motion.

## A new story
- `scenes.js` holds the shots, about one every 1.5 s, each doing something. Replace them; keep the patterns.
- `kit.js` has the sets and helpers: `temple` `room` `lane(s, dawn)` `grove` `bed` `curtain` `bell` `pot` `diya` `thali`
  `garland` `motes` `petalsF` `hearts` `zzz` `sym`; people `MAN` `PUJ` `MAA` `RADHA` `GOPI` `SLEEP`; acting `look` `bob`
  `breathe` `prayer` `arms` `walkp` `sleepy`.
- `kanha.js`: `kid(scene, options)` makes anyone: skin, top, cloth, sash, long (skirt), veil, turban, bun, beard, mous,
  shawl, bag, butter, crown, curls, flute, fband (sleeping feather band).
  `c.hand(arm, position, elbow direction, finger direction, palm, curl)`.
- `frame.js`: captions and overlays. The times in `endT` (share, comment, labels) and the 2.14 s title are master seconds: change them.
- `music.py`: VSCO 2 CE recorded samples (CC0), also in master seconds. Silence the score where the story goes silent.

## Look checks (each was a real mistake here)
- Two people side by side need x about +-0.92 and camera z about 11-12, or heads are cut off. Half-width in view is about z x 0.15.
- Nobody dances in front of Kanha; keep the ring of gopis behind.
- Half-closed eyes read as sly. For love use `lid:1, brow:.9, browIn:.6`, and `blink:-1` in short shots.
- A blanket must be centred on the sleeper (`blanket(top, t, x)`), or toes poke through.
- Key light from the front, or the crown throws a hard shadow across the face.
- Captions: big, Hindi in Devanagari for the Hindi reel, spoken word in yellow, never over a face.

## Before sending
Frame count equals the expected number; loudness near -14 LUFS; look at `chk.jpg` (one frame per second) from the final mp4;
last frame matches the first. Say plainly that sound and motion were not checked by ear or eye, and ask the user to watch once with sound.
