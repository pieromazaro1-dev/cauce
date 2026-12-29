#!/bin/sh
# Une capturas en una sola imagen: sh tools/mosaico.sh salida a b c d
o=$1; shift; i=""; n=0; f=""; for x in "$@"; do i="$i -i capturas/$x.png"; f="$f[$n:v]scale=-2:900[v$n];"; n=$((n+1)); done; v=""; k=0; while [ $k -lt $n ]; do v="$v[v$k]"; k=$((k+1)); done
ffmpeg -v error -y $i -filter_complex "$f${v}hstack=inputs=$n" -frames:v 1 capturas/$o.jpg
