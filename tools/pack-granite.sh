#!/usr/bin/env bash
# Repack the 2K JPG set from https://polyhaven.com/a/granite_tile_03
set -euo pipefail
file="${1:?Pass the directory containing Granite Tile 03}/granite_tile_03"
root=$(cd "$(dirname "$0")/.." && pwd)
{
  echo '// Granite Tile 03 by Charlotte Baglioni, CC0. https://polyhaven.com/a/granite_tile_03'
  echo 'const graniteSources=['
  printf "'data:image/webp;base64,"
  convert "${file}_diff_2k.jpg" -strip -quality 83 webp:- | base64 -w 0
  printf "',\n'data:image/jpeg;base64,"
  # Store normal X/Y and roughness in RGB. The shader reconstructs Z.
  convert \( "${file}_nor_gl_2k.jpg" -channel RG -separate +channel \) \
    "${file}_rough_2k.jpg" -set colorspace sRGB -combine -strip -sampling-factor 4:4:4 \
    -quality 88 jpg:- | base64 -w 0
  printf "'\n]\n"
} > "$root/runtime/granite-maps.js.tmp"
mv "$root/runtime/granite-maps.js.tmp" "$root/runtime/granite-maps.js"
