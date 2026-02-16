#!/bin/bash
# mouse_click.sh - Click mouse at position
# Usage: ./mouse_click.sh [x] [y] [--button left|right|middle] [--delay N]

X="$1"
Y="$2"
shift 2 || true

BUTTON="1"  # left=1, middle=2, right=3
DELAY=0

while [[ $# -gt 0 ]]; do
  case $1 in
    --button)
      case "$2" in
        left) BUTTON="1" ;;
        middle) BUTTON="2" ;;
        right) BUTTON="3" ;;
      esac
      shift 2
      ;;
    --delay) DELAY="$2"; shift 2 ;;
    *) shift ;;
  esac
done

# Move to position if provided
if [[ -n "$X" && -n "$Y" ]]; then
  xdotool mousemove "$X" "$Y"
fi

sleep "$DELAY"
xdotool click "$BUTTON"
