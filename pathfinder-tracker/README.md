# 🚙 Pathfinder Tracker

Tracker d'annonces Nissan Pathfinder pour projet off-road familial de Grégoire.

## 📊 Objectif
Trouver un Nissan Pathfinder < 5000€ pour projet camping/off-road avec:
- Tente de toit
- Aménagement coffre (cuisine, batterie, solaire)
- Budget total: 7000€ (véhicule + équipement + covering)

## 🌐 Accès
**URL publique:** https://wiley-him-sara-linking.trycloudflare.com

## 📁 Structure du projet
```
pathfinder-tracker/
├── index.html          # Page web générée
├── template.html       # Template HTML
├── vehicles.js         # Données des véhicules
├── build.js            # Script de génération
├── start.sh            # Script de démarrage
├── refresh.sh          # Refresh quotidien (cron)
├── send-telegram.sh    # Notification Telegram (cron)
└── tunnel-url.txt      # URL du tunnel Cloudflare
```

## 🔄 Automatisation (Cron)
| Heure | Action |
|-------|--------|
| 17h30 | Refresh des données (`refresh.sh`) |
| 18h00 | Envoi URL Telegram (`send-telegram.sh`) |

## 🚀 Commandes utiles

### Démarrer le tracker
```bash
./start.sh
```

### Rafraîchir manuellement
```bash
node build.js
```

### Voir les logs
```bash
tail -f tunnel.log
tail -f refresh.log
```

### Arrêter
```bash
pkill -f 'cloudflared tunnel'
pkill -f 'http.server'
```

## 📋 Véhicules trackés
- 6 Pathfinder analysés
- Prix moyen: 4350€
- Scoring: excellent / good / negotiate / avoid

## 🔧 À faire
- [ ] Intégrer scraper automatique pour Leboncoin
- [ ] Intégrer scraper pour Autoscout24
- [ ] Intégrer scraper pour La Centrale
- [ ] Alerte Telegram quand nouvelle annonce < 4000€