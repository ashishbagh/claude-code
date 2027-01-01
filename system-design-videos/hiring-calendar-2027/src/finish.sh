#!/bin/bash
# joins finished chunks, adds the audio, makes the cover: finish.sh <workdir>
set -e; cd "$(dirname "$0")/.."; W=$1; ls $W/c?????.mp4 | sort | sed "s/^/file '/;s/$/'/" > $W/list.txt
ffmpeg -y -v error -f concat -safe 0 -i $W/list.txt -i out/audio.wav -map 0:v -map 1:a -c:v libx264 -profile:v high -preset medium -crf 17 -maxrate 11M -bufsize 22M -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest out/hiring_calendar_hinglish.mp4
ffmpeg -y -v error -ss 2.2 -i out/hiring_calendar_hinglish.mp4 -frames:v 1 -q:v 2 out/hiring_calendar_cover.jpg
