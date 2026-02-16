#!/bin/bash
# key_press.sh - Press key(s)
# Usage: ./key_press.sh <key> [--window window_id] [--delay N]
# Keys: Return, Escape, Tab, space, F1-F12, ctrl+c, ctrl+v, etc.

KEY="$1"
shift || true

WINDOW=""
DELAY=0

while [[ $# -gt 0 ]]; do
  case $1 in
    --window) WINDOW="$2"; shift 2 ;;
    --delay) DELAY="$2"; shift 2 ;;
    *) shift ;;
  esac
done

if [[ -n "$WINDOW" ]]; then
  xdotool windowfocus "$WINDOW"
  sleep 0.1
fi

sleep "$DELAY"

# Handle key combinations (ctrl+c, alt+tab, etc.)
if [[ "$KEY" == *"+"* ]]; then
  # Convert + to space for xdotool key
  XDOTOOL_KEY=$(echo "$KEY" | tr '+' ' ')
  xdotool key "$XDOTOOL_KEY"
else
  xdotool key "$KEY"
fi
