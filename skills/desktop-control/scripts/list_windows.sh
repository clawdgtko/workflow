#!/bin/bash
# list_windows.sh - List all windows
# Usage: ./list_windows.sh [--active] [--format json|plain]

FORMAT="plain"
ACTIVE_ONLY=false

while [[ $# -gt 0 ]]; do
  case $1 in
    --active) ACTIVE_ONLY=true; shift ;;
    --format) FORMAT="$2"; shift 2 ;;
    *) shift ;;
  esac
done

if $ACTIVE_ONLY; then
  WINDOW_ID=$(xdotool getactivewindow)
  TITLE=$(xdotool getwindowname "$WINDOW_ID" 2>/dev/null || echo "Unknown")
  CLASS=$(xdotool getwindowclassname "$WINDOW_ID" 2>/dev/null || echo "Unknown")
  
  if [[ "$FORMAT" == "json" ]]; then
    echo "[{\"id\":$WINDOW_ID,\"title\":\"$TITLE\",\"class\":\"$CLASS\"}]"
  else
    echo "$WINDOW_ID | $CLASS | $TITLE"
  fi
else
  # List all windows
  if [[ "$FORMAT" == "json" ]]; then
    echo "["
    FIRST=true
    xdotool search --onlyvisible --class ".*" 2>/dev/null | while read -r WINDOW_ID; do
      TITLE=$(xdotool getwindowname "$WINDOW_ID" 2>/dev/null || continue)
      CLASS=$(xdotool getwindowclassname "$WINDOW_ID" 2>/dev/null || echo "Unknown")
      if $FIRST; then
        FIRST=false
      else
        echo ","
      fi
      echo "{\"id\":$WINDOW_ID,\"title\":\"${TITLE//\"/\\\"}\",\"class\":\"$CLASS\"}"
    done
    echo "]"
  else
    echo "ID | CLASS | TITLE"
    echo "---|-------|------"
    xdotool search --onlyvisible --class ".*" 2>/dev/null | while read -r WINDOW_ID; do
      TITLE=$(xdotool getwindowname "$WINDOW_ID" 2>/dev/null || continue)
      CLASS=$(xdotool getwindowclassname "$WINDOW_ID" 2>/dev/null || echo "Unknown")
      echo "$WINDOW_ID | $CLASS | $TITLE"
    done
  fi
fi
