#!/bin/bash
# re-render only the frames in rerender_list.txt (camera polish), NW workers, overwriting frames/
NW=${NW:-3}; export VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json LP_NUM_THREADS=1 GLARGS="--use-angle=vulkan --enable-features=Vulkan --disable-vulkan-surface --ignore-gpu-blocklist"
for w in $(seq 0 $((NW-1))); do L=$(python3 -c "fs=open('rerender_list.txt').read().split(','); print(','.join(f for i,f in enumerate(fs) if i%$NW==$w))"); LIST=$L PORT=$((8940+w)) node render_bench.js 0 0 frames > log_rr_$w.txt 2>&1 & done; wait; echo done
