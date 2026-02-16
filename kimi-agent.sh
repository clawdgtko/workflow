#!/bin/bash
# Wrapper pour utiliser Kimi CLI comme agent de coding principal
# Usage: ./kimi-agent.sh <task> [working-dir]

TASK="$1"
WORKDIR="${2:-.}"

cd "$WORKDIR" || exit 1

# Lancer Kimi avec la config MCP si disponible
if [ -f "$HOME/.kimi/mcp.json" ]; then
    kimi --print --yolo --mcp-config-file "$HOME/.kimi/mcp.json" -p "$TASK"
else
    kimi --print --yolo -p "$TASK"
fi
