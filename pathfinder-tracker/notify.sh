#!/bin/bash
# Script de notification Telegram - à exécuter à 18h00
# Ce script redémarre le tunnel et sauvegarde l'URL pour notification

cd /home/gtko/.openclaw/workspace/pathfinder-tracker

# Log
echo "[$(date)] Démarrage de la notification..." >> /home/gtko/.openclaw/workspace/pathfinder-tracker/cron.log

# Vérifier si le tunnel est déjà en cours
TUNNEL_PID=$(pgrep -f "cloudflared tunnel.*8080" || true)

if [ -n "$TUNNEL_PID" ]; then
    echo "[$(date)] Tunnel déjà actif (PID: $TUNNEL_PID)" >> /home/gtko/.openclaw/workspace/pathfinder-tracker/cron.log
    # Récupérer l'URL existante
    if [ -f tunnel_url.txt ]; then
        URL=$(cat tunnel_url.txt)
        echo "[$(date)] URL actuelle: $URL" >> /home/gtko/.openclaw/workspace/pathfinder-tracker/cron.log
    fi
else
    echo "[$(date)] Démarrage d'un nouveau tunnel..." >> /home/gtko/.openclaw/workspace/pathfinder-tracker/cron.log
    
    # Démarrer le tunnel et capturer l'URL
    timeout 30 /usr/local/bin/cloudflared tunnel --url http://localhost:8080 > tunnel_output.log 2>&1 &
    TUNNEL_PID=$!
    
    # Attendre que le tunnel soit prêt
    sleep 10
    
    # Extraire l'URL
    URL=$(grep -oP 'https://[a-z0-9-]+\.trycloudflare\.com' tunnel_output.log | head -1)
    
    if [ -n "$URL" ]; then
        echo "$URL" > tunnel_url.txt
        echo "$URL" > notify_pending.txt  # Flag pour notification
        echo "[$(date)] ✅ Nouveau tunnel: $URL" >> /home/gtko/.openclaw/workspace/pathfinder-tracker/cron.log
    else
        echo "[$(date)] ❌ Impossible d'obtenir l'URL du tunnel" >> /home/gtko/.openclaw/workspace/pathfinder-tracker/cron.log
    fi
fi

# Créer un fichier signalant qu'une notification est en attente
touch /home/gtko/.openclaw/workspace/pathfinder-tracker/notification_pending

echo "[$(date)] Script de notification terminé" >> /home/gtko/.openclaw/workspace/pathfinder-tracker/cron.log