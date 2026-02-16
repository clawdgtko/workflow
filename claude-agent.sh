#!/bin/bash
# Claude Code Agent - Wrapper pour orchestre les tâches de dev

TASK="$1"
WORKDIR="${2:-.}"

echo "🤖 Lancement Claude Code..."
echo "📁 Working dir: $WORKDIR"
echo "📝 Task: $TASK"
echo ""

cd "$WORKDIR" || exit 1

# Mode non-interactif avec approbation auto des commandes safe
codex exec --quiet "$TASK"
