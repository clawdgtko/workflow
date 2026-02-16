#!/bin/bash
# Script d'envoi Telegram de l'URL du tunnel
# Exécution: tous les jours à 18h00

TUNNEL_URL=$(cat /home/gtko/.openclaw/workspace/pathfinder-tracker/tunnel-url.txt 2>/dev/null || echo "https://lol-branches-measurement-depend.trycloudflare.com")

curl -s -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage" \
    -d "chat_id=${TELEGRAM_CHAT_ID}" \
    -d "parse_mode=Markdown" \
    -d "text=🚙 *Pathfinder Tracker* - Mise à jour du jour%0A%0A🔗 URL du tracker: ${TUNNEL_URL}%0A%0A💰 Budget: 7000€ | Véhicules < 5000€%0A📍 Sources: Leboncoin, Autoscout24, La Centrale, ParuVendu"

echo "URL envoyée: ${TUNNEL_URL}" >> /home/gtko/.openclaw/workspace/pathfinder-tracker/telegram.log