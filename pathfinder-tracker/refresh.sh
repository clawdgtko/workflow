#!/bin/bash
# Script de refresh quotidien des données Pathfinder
# Exécution: tous les jours à 17h30

cd /home/gtko/.openclaw/workspace/pathfinder-tracker

# Log
exec >> refresh.log 2>&1
echo "=== Refresh du $(date) ==="

# 1. Scraper les vraies annonces
echo "🔍 Scraping des annonces..."
node scraper-real.js

# 2. Re-générer le HTML
echo "🏗️  Génération du HTML..."
node build.js

echo "✅ Refresh terminé"
echo ""