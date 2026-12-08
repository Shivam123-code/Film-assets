#!/bin/bash
# final encode: audio two-pass loudnorm to -14 LUFS (+limiter) first, then one x264 pass sized for YouTube upload.
set -e; cd /home/user/prison; mkdir -p out
DUR=$(cat audio/dur.txt); NAME=${NAME:-The_Prisoner_Who_Begged_To_Stay_16x9}
J=$(ffmpeg -hide_banner -i audio/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
read i tp lra th off <<< "$(echo "$J" | python3 -c "import json,sys;d=json.load(sys.stdin);print(d['input_i'],d['input_tp'],d['input_lra'],d['input_thresh'],d['target_offset'])")"
ffmpeg -y -loglevel error -i audio/mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$i:measured_TP=$tp:measured_LRA=$lra:measured_thresh=$th:offset=$off:linear=true,volume=-0.4dB,alimiter=limit=0.82:level=disabled,aresample=48000" -c:a pcm_s16le audio/final.wav
ffmpeg -y -loglevel error -framerate 30 -i frames/%05d.jpg -i audio/final.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 20 -maxrate 10M -bufsize 20M -profile:v high -pix_fmt yuv420p -g 60 -c:a aac -b:a 192k -t $DUR -movflags +faststart out/$NAME.mp4
ffmpeg -hide_banner -i out/$NAME.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -n 2
ffprobe -v error -show_entries format=duration,size,bit_rate:stream=width,height,r_frame_rate,codec_name -of compact out/$NAME.mp4
