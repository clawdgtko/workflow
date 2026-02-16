#!/bin/bash
# type_text.sh - Type text
# Usage: ./type_text.sh "text to type" [--delay N] [--window window_id]

TEXT="$1"
shift || true

DELAY=0
WINDOW=""

while [[ $# -gt 0 ]]; do
  case $1 in
    --delay) DELAY="$2"; shift 2 ;;
    --window) WINDOW="$2"; shift 2 ;;
    *) shift ;;
  esac
done

if [[ -n "$WINDOW" ]]; then
  xdotool windowfocus "$WINDOW"
  sleep 0.1
fi

sleep "$DELAY"
xdotool type -- "$TEXT"
