#!/bin/bash
# Script pour maintenir le tunnel Cloudflare du Daily Briefing toujours actif

PORT=40945
LOG_FILE=/tmp/daily_tunnel_keepalive.log

while true; do
    # Vérifier si le tunnel est actif
    if ! pgrep -f "cloudflared tunnel --url http://localhost:$PORT" > /dev/null; then
        echo "$(date): Tunnel down, restarting..." >> $LOG_FILE
        pkill cloudflared 2>/dev/null
        sleep 2
        cloudflared tunnel --url http://localhost:$PORT > /tmp/daily_cf.log 2>&1 &
        sleep 5
        NEW_URL=$(grep -oE "https://[a-zA-Z0-9-]+\.trycloudflare\.com" /tmp/daily_cf.log | head -1)
        echo "$(date): New tunnel URL: $NEW_URL" >> $LOG_FILE
    fi
    
    # Vérifier toutes les 60 secondes
    sleep 60
done
