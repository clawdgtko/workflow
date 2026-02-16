#!/bin/bash
# mouse_move.sh - Move mouse to position
# Usage: ./mouse_move.sh <x> <y> [--relative]

X="$1"
Y="$2"
shift 2 || true

RELATIVE=false

while [[ $# -gt 0 ]]; do
  case $1 in
    --relative) RELATIVE=true; shift ;;
    *) shift ;;
  esac
done

if $RELATIVE; then
  xdotool mousemove_relative -- "$X" "$Y"
else
  xdotool mousemove "$X" "$Y"
fi
