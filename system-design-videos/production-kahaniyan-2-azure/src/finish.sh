#!/bin/bash
# joins finished chunks, adds the audio, makes the cover: finish.sh <workdir>
set -e; cd "$(dirname "$0")/.."; W=$1; ls $W/c?????.mp4 | sort | sed "s/^/file '/;s/$/'/" > $W/list.txt
ffmpeg -y -v error -f concat -safe 0 -i $W/list.txt -i out/audio.wav -map 0:v -map 1:a -c:v libx264 -profile:v high -preset medium -crf 18 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest out/azure_part2_hinglish.mp4
ffmpeg -y -v error -ss 8.1 -i out/azure_part2_hinglish.mp4 -frames:v 1 -q:v 2 out/azure_part2_cover.jpg
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of csv=p=0 out/azure_part2_hinglish.mp4; ls -la out
