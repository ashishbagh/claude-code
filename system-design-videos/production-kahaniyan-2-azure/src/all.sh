#!/bin/bash
# renders every chunk that is not finished yet, 4 at a time: all.sh <workdir>
cd "$(dirname "$0")"; W=$1; mkdir -p $W; F=$(node -e "global.window=global;require('./cues.js');console.log(Math.round(TOTAL*30))"); echo frames $F
for((a=0;a<F;a+=120));do b=$((a+120>F?F:a+120));f=$(printf "$W/c%05d.mp4" $a);[ -f $f ]||echo "$f $a $b";done | xargs -P4 -L1 bash -c 'node render.js clip 12 $0 $1 $2 | grep -E "done|ERR|FAIL"'
