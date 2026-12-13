#!/bin/bash
# full film render: NW workers interleaved (STRIDE), resumable (skips frames already on disk), context-loss retry inside render_bench.js
NW=${NW:-3}; export VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json LP_NUM_THREADS=1 GLARGS="--use-angle=vulkan --enable-features=Vulkan --disable-vulkan-surface --ignore-gpu-blocklist"
for w in $(seq 0 $((NW-1))); do STRIDE=$NW OFFSET=$w PORT=$((8930+w)) node render_bench.js 0 ${TOT:-9183} frames > log_full_$w.txt 2>&1 & done; wait; ls frames | wc -l
