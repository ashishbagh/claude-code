#!/bin/bash
# joins kit + scenes + frame (or uses film.js as it is) and bundles it at the size in size.txt
cd "$(dirname "$0")"; read W H < size.txt
if [ -f scenes.js ]; then cat kit.js scenes.js frame.js > film.js; fi
npx esbuild film.js --bundle --format=iife --outfile=film.b.js --log-level=warning --define:__W=$W --define:__H=$H && echo built ${W}x$H
