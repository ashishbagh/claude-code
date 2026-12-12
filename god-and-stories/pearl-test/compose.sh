#!/usr/bin/env bash
# Blender frames + text layers + soundtrack -> 1080x1920 reel.  Usage: ./compose.sh [out.mp4]
set -e
OUT=${1:-pearl_test.mp4}
ffmpeg -v error -y -framerate 24 -i frames/f_%04d.png \
  -loop 1 -framerate 24 -i text_brand.png -loop 1 -framerate 24 -i text_line1.png -loop 1 -framerate 24 -i text_line2.png \
  -i soundtrack.wav -filter_complex "
  [0]scale=1080:1920:flags=lanczos,split[a][b];
  [b]curves=all='0/0 0.62/0 1/1',gblur=sigma=26[g];
  [a][g]blend=all_mode=screen:all_opacity=0.55,
     colorbalance=rs=-0.05:gs=0.0:bs=0.07:rh=0.04:bh=-0.04,eq=contrast=1.08:saturation=1.12,
     vignette=PI/4.5,unsharp=5:5:0.4,noise=alls=5:allf=t,fade=in:st=0:d=0.5[v0];
  [1]format=rgba,fade=in:st=0.6:d=0.8:alpha=1[t0];
  [2]format=rgba,fade=in:st=2.6:d=0.6:alpha=1,fade=out:st=8.9:d=0.6:alpha=1[t1];
  [3]format=rgba,fade=in:st=4.3:d=0.5:alpha=1,fade=out:st=8.9:d=0.6:alpha=1[t2];
  [v0][t0]overlay=shortest=1[v1];[v1][t1]overlay=shortest=1[v2];[v2][t2]overlay=shortest=1,format=yuv420p[v]" \
  -map "[v]" -map 4:a -t 10 -c:v libx264 -crf 18 -preset slow -c:a aac -b:a 192k -movflags +faststart "$OUT"
echo "$OUT"
