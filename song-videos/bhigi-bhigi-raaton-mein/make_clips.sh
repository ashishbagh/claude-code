#!/usr/bin/env bash
# Turn animated keyframe frames (16 PNGs per shot, from AnimateDiff-Lightning) into looping 1920x1200 clips:
# ping-pong (0..15..1) at 8 fps (anime-style held frames, no interpolation), looped to 40 s.
# Frames should already be upscaled to 1920x1200 (esr.py with RealESRGAN_x4plus_anime_6B).
# usage: make_clips.sh <frames_root>   (frames_root/<shot>/00.png..15.png)
set -e
cd "$(dirname "$0")"; mkdir -p assets/clips
for d in "$1"/*/; do
  n=$(basename "$d"); [ -f "$d/15.png" ] || continue; [ -f "assets/clips/$n.mp4" ] && continue
  tmp=$(mktemp -d)
  i=0; for k in $(seq 0 15) $(seq 14 -1 1); do cp "$d/$(printf %02d $k).png" "$tmp/$(printf %03d $i).png"; i=$((i+1)); done
  ffmpeg -v error -y -framerate 8 -i "$tmp/%03d.png" -vf "scale=1920:1200:flags=lanczos,fps=24" \
    -pix_fmt yuv420p -c:v libx264 -crf 17 -preset medium -tune animation "$tmp/loop.mp4"
  ffmpeg -v error -y -stream_loop 8 -i "$tmp/loop.mp4" -t 40 -c copy "assets/clips/$n.mp4"
  rm -rf "$tmp"; echo "clip $n"
done
