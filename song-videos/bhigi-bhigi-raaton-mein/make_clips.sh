#!/usr/bin/env bash
# Turn animated keyframe frames (16 PNGs per shot, from AnimateDiff-Lightning) into looping 1920x1200 clips:
# ping-pong (0..15..1), 6 fps -> 24 fps motion-interpolated, upscaled, looped to 40 s.
# usage: make_clips.sh <frames_root>   (frames_root/<shot>/00.png..15.png)
set -e
cd "$(dirname "$0")"; mkdir -p assets/clips
for d in "$1"/*/; do
  n=$(basename "$d"); [ -f "$d/15.png" ] || continue; [ -f "assets/clips/$n.mp4" ] && continue
  tmp=$(mktemp -d)
  i=0; for k in $(seq 0 15) $(seq 14 -1 1); do cp "$d/$(printf %02d $k).png" "$tmp/$(printf %03d $i).png"; i=$((i+1)); done
  ffmpeg -v error -y -framerate 6 -i "$tmp/%03d.png" -vf "scale=1920:1200:flags=lanczos,unsharp=5:5:0.5,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc" \
    -pix_fmt yuv420p -c:v libx264 -crf 21 -preset fast "$tmp/loop.mp4"
  ffmpeg -v error -y -stream_loop 8 -i "$tmp/loop.mp4" -t 40 -c copy "assets/clips/$n.mp4"
  rm -rf "$tmp"; echo "clip $n"
done
