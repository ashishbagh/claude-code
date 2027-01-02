#!/bin/bash
# finish.sh <name>: renders every shot, joins with snd/final.wav, makes 1080p + 720p + cover + check sheet
cd "$(dirname "$0")"; N=$1; O=${N}_1080p.mp4; mkdir -p segF out
PAGE=film xargs -P4 -L1 timeout 900 node shoot.js < jobs.txt > r.log 2>&1
while read -r l; do set -- $l; ffprobe -v error "$5" >/dev/null 2>&1 || PAGE=film timeout 900 node shoot.js $l; done < jobs.txt
ffmpeg -v error -y -f concat -i j.txt -i snd/final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart $O
ffmpeg -v error -y -i $O -vf scale=720:-2 -c:v libx264 -preset medium -crf 22 -maxrate 4200k -bufsize 8M -c:a copy -movflags +faststart ${N}_720p.mp4
ffmpeg -v error -y -i $O -vf "fps=1,scale=300:-1,tile=13x5" -frames:v 1 chk.jpg
ffmpeg -v error -y -ss 1.6 -i $O -frames:v 1 -q:v 2 ${N}_cover.jpg
echo "expected frames: $(node -p "require('./lang.json').total")"; ffprobe -v error -count_packets -show_entries stream=codec_type,nb_read_packets,duration,width,height -of csv=p=0 $O
ffmpeg -hide_banner -i $O -vf "blackdetect=d=0.03:pix_th=0.05" -af ebur128=peak=true -f null - 2>&1 | tr "\r" "\n" | grep -E "black_start|^ +(I|Peak):"
grep -E "ERR|CON" r.log; ls -la $N*
