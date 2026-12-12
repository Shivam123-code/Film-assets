#!/bin/bash
# render every Nth frame (default every 30 = 1 per second) with NW workers (default 3; 4 can OOM) into $1
OUT=${1:-sheet1}; STEP=${STEP:-30}; TOT=${TOT:-9264}; NW=${NW:-3}; mkdir -p $OUT
export VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json LP_NUM_THREADS=1 GLARGS="--use-angle=vulkan --enable-features=Vulkan --disable-vulkan-surface --ignore-gpu-blocklist"
for w in $(seq 0 $((NW-1))); do L=$(python3 -c "print(','.join(str(f) for i,f in enumerate(range(${FROM:-0},$TOT,$STEP)) if i%$NW==$w and not __import__('os').path.exists('$OUT/%05d.jpg'%f)))"); [ -z "$L" ] && continue; LIST=$L PORT=$((8920+w)) node render_bench.js 0 0 $OUT > log_sheet_$w.txt 2>&1 & done; wait; ls $OUT | wc -l
