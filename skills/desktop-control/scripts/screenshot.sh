#!/bin/bash
# screenshot.sh - Capture screenshot
# Usage: ./screenshot.sh [output_path] [options]
# Options: --window (active window only), --area (select area), --delay N

OUTPUT_PATH="${1:-/tmp/screenshot.png}"
shift || true

MODE="full"
DELAY=0

while [[ $# -gt 0 ]]; do
  case $1 in
    --window) MODE="window"; shift ;;
    --area) MODE="area"; shift ;;
    --delay) DELAY="$2"; shift 2 ;;
    *) shift ;;
  esac
done

sleep "$DELAY"

case "$MODE" in
  window)
    gnome-screenshot -w -f "$OUTPUT_PATH" 2>/dev/null || import -window "$(xdotool getactivewindow)" "$OUTPUT_PATH"
    ;;
  area)
    gnome-screenshot -a -f "$OUTPUT_PATH" 2>/dev/null || import "$OUTPUT_PATH"
    ;;
  *)
    gnome-screenshot -f "$OUTPUT_PATH" 2>/dev/null || import -window root "$OUTPUT_PATH"
    ;;
esac

echo "$OUTPUT_PATH"
