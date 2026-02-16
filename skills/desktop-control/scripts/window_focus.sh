#!/bin/bash
# window_focus.sh - Focus a window
# Usage: ./window_focus.sh <window_id_or_name>

TARGET="$1"

# Check if numeric (window ID) or string (window name)
if [[ "$TARGET" =~ ^[0-9]+$ ]]; then
  xdotool windowactivate "$TARGET"
else
  # Search by name
  WINDOW_ID=$(xdotool search --name "$TARGET" | head -1)
  if [[ -n "$WINDOW_ID" ]]; then
    xdotool windowactivate "$WINDOW_ID"
  else
    echo "Window not found: $TARGET" >&2
    exit 1
  fi
fi
