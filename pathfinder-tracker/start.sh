#!/bin/bash
# Script de démarrage complet du Pathfinder Tracker
# Usage: ./start.sh

echo "🚙 Démarrage du Pathfinder Tracker..."

cd /home/gtko/.openclaw/workspace/pathfinder-tracker

# Vérifier si le serveur HTTP tourne déjà
if pgrep -f "python3 -m http.server 8080" > /dev/null; then
    echo "✅ Serveur HTTP déjà actif sur le port 8080"
else
    echo "🚀 Démarrage du serveur HTTP sur le port 8080..."
    nohup python3 -m http.server 8080 > server.log 2>&1 &
    sleep 2
fi

# Vérifier si cloudflared tourne déjà
if pgrep -f "cloudflared tunnel" > /dev/null; then
    echo "✅ Tunnel Cloudflare déjà actif"
    cat tunnel-url.txt
else
    echo "🌐 Démarrage du tunnel Cloudflare..."
    nohup cloudflared tunnel --url http://localhost:8080 > tunnel.log 2>&1 &
    sleep 5
    
    # Extraire l'URL du log
    URL=$(grep -oP 'https://[a-z0-9-]+\.trycloudflare\.com' tunnel.log | head -1)
    if [ ! -z "$URL" ]; then
        echo "$URL" > tunnel-url.txt
        echo ""
        echo "🎉 Tunnel actif !"
        echo "🔗 URL: $URL"
        echo ""
    fi
fi

echo "✅ Pathfinder Tracker démarré !"
echo "📁 Fichiers dans: $(pwd)"
echo ""
echo "Commandes utiles:"
echo "  - Voir les logs: tail -f tunnel.log"
echo "  - Arrêter: pkill -f 'cloudflared tunnel' && pkill -f 'http.server'"
echo ""