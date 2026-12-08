#!/bin/bash
# rshots.sh <outdir> <seconds...>   renders those times with 2 workers
OUT=$1; shift; mkdir -p $OUT; rm -f $OUT/*.jpg
export VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json LP_NUM_THREADS=2 GLARGS="--use-angle=vulkan --enable-features=Vulkan --disable-vulkan-surface --ignore-gpu-blocklist"
A=$(python3 -c "import sys; v=[int(float(s)*30) for s in sys.argv[1:]]; print(','.join(map(str,v[0::2])))" "$@"); B=$(python3 -c "import sys; v=[int(float(s)*30) for s in sys.argv[1:]]; print(','.join(map(str,v[1::2])))" "$@")
LIST=$A PORT=8941 timeout 2400 node render_bench.js 0 0 $OUT > log_r0.txt 2>&1 &
[ -n "$B" ] && LIST=$B PORT=8942 timeout 2400 node render_bench.js 0 0 $OUT > log_r1.txt 2>&1 &
wait; grep -h "PAGEERR\|Error" log_r0.txt log_r1.txt | head -5; python3 mksheet.py $OUT ${OUT}_sheet.jpg
