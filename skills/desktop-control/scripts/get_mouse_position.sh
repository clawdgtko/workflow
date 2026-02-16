#!/bin/bash
# get_mouse_position.sh - Get current mouse position
# Usage: ./get_mouse_position.sh [--format json|plain]

FORMAT="${1:---format plain}"

POS=$(xdotool getmouselocation)
X=$(echo "$POS" | grep -oP 'x:\K\d+')
Y=$(echo "$POS" | grep -oP 'y:\K\d+')
SCREEN=$(echo "$POS" | grep -oP 'screen:\K\d+')

if [[ "$FORMAT" == "json" ]]; then
  echo "{\"x\":$X,\"y\":$Y,\"screen\":$SCREEN}"
else
  echo "X: $X, Y: $Y (Screen: $SCREEN)"
fi
