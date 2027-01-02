#!/bin/bash
# new_reel.sh <folder>  -> working project: engine, sets, people, music samples and the Banke Bihari reel in Hindi and English
set -e; K="$(cd "$(dirname "$0")/.." && pwd)"; D="$1"; [ -n "$D" ] || { echo "usage: new_reel.sh <folder>"; exit 1; }; [ -e "$D" ] && { echo "$D already exists"; exit 1; }
mkdir -p "$D"; cp "$K"/template/* "$K"/example/* "$K"/tools/*.py "$D"/; cd "$D"; mkdir -p segF out snd
tar xf vsco.tar; rm vsco.tar; find vsco -name '*.ogg' -print0 | xargs -0 -P4 -I{} sh -c 'ffmpeg -v error -y -i "$1" "${1%.ogg}.wav" && rm "$1"' _ {}
python3 -c "import scipy,numpy" 2>/dev/null || pip install -q numpy scipy
npm init -y >/dev/null; npm i three@0.188 esbuild --silent --no-fund --no-audit
node -e "require('playwright')" 2>/dev/null || echo "playwright missing: npm i playwright && npx playwright install chromium"
python3 make_lang.py hi.cfg.json; bash build.sh; echo "ready: $D (Hindi loaded; python3 make_lang.py en.cfg.json && bash build.sh for English)"
