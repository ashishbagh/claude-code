#!/bin/bash
# st.sh <sheet.jpg> <times...>: stills in parallel
o=$1; shift; rm -f out/*.jpg; printf '%s\n' "$@" | PAGE=film OUT=out xargs -P4 -n $(( ($#+3)/4 )) timeout 100 node shoot.js f still
ffmpeg -v error -y -pattern_type glob -i 'out/f_*.jpg' -vf "scale=600:-1,tile=$#x1" $o
