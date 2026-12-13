#!/bin/bash
# runshots.sh OUTDIR t1 t2 ... : render times (camera from the film) with 3 workers, then a contact sheet
OUT=$1; shift; mkdir -p $OUT; export VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json LP_NUM_THREADS=1 GLARGS="--use-angle=vulkan --enable-features=Vulkan --disable-vulkan-surface --ignore-gpu-blocklist"
NW=${NW:-3}; TS=("$@"); for w in $(seq 0 $((NW-1))); do python3 -c "
import json,sys; ts=sys.argv[1:]; print(json.dumps([{'name':'t%06.2f'%float(t),'t':float(t)} for i,t in enumerate(ts) if i%$NW==$w]))" "${TS[@]}" > $OUT/list_$w.json
SHOTS=$OUT/list_$w.json OUT=$OUT PORT=$((8950+w)) node shots.js > $OUT/log_$w.txt 2>&1 & done; wait; grep -h ERR $OUT/log_*.txt | head -3; python3 sheet2.py $OUT $OUT.jpg ${COLS:-4}
