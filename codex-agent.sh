#!/bin/bash
# Wrapper pour utiliser Codex CLI comme agent assistant
# Usage: ./codex-agent.sh <task> [working-dir]

TASK="$1"
WORKDIR="${2:-.}"

cd "$WORKDIR" || exit 1

# Lancer Codex en mode non-interactif
echo "$TASK" | codex --quiet
