# Infrastructure DevOps - Monitoring & Alerting

## Vue d'ensemble
Solution complète de monitoring pour l'infrastructure Cloudflare Workers + D1.

## Architecture
```
┌─────────────────────────────────────────────────────────────────┐
│                         Cloudflare                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │ apps-worker  │  │filler-tracker│  │  monitoring-worker   │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
│         │                 │                    │               │
│         └─────────────────┼────────────────────┘               │
│                           ↓                                    │
│                  ┌────────────────┐                            │
│                  │   D1 Database  │                            │
│                  │  (logs/alerts) │                            │
│                  └────────────────┘                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                     External Services                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐    │
│  │ Discord  │  │  Email   │  │  Better  │  │  Sentry/     │    │
│  │ Webhooks │  │(Resend)  │  │ Uptime   │  │  Logflare    │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

## Composants déployés

### 1. 🚨 Alerting (monitoring/alerts-worker/)
- Seuils configurables
- Multi-canaux (Discord + Email)
- Alertes escalation
- Auto-recovery notifications

### 2. 💓 Health Checks (monitoring/health-worker/)
- Endpoints /health, /ready, /metrics
- Checks périodiques toutes les 60s
- Détection dégradation services
- Dashboard temps réel

### 3. 📊 Log Aggregation (monitoring/logs-worker/)
- Centralisation logs D1
- Rotation automatique (90 jours)
- Recherche full-text
- Export CSV/JSON

### 4. 💾 Backup D1 (monitoring/backup-worker/)
- Backups quotidiens automatiques
- Rétention 30 jours
- Export SQL/JSON
- Restauration rapide

### 5. 📚 Runbooks (docs/runbooks/)
- Playbooks incidents
- Procédures on-call
- Post-mortem templates
- Checklists déploiement

## Variables d'environnement requises

```bash
# Alerting
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
RESEND_API_KEY=re_...
ALERT_EMAIL_TO=ops@example.com

# Health Checks
BETTER_UPTIME_API_KEY=...
SENTRY_DSN=https://...@sentry.io/...

# Logs
LOGFLARE_API_KEY=...
LOGFLARE_SOURCE_ID=...

# Backup
R2_BUCKET_NAME=clawd-backups
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_ENDPOINT=https://<account>.r2.cloudflarestorage.com
```

## Dashboards

### Grafana Cloud (optionnel)
URL: https://grafana.com/cloud
- Metrics Cloudflare Workers
- Logs D1
- Alertes visuelles

### Better Uptime
URL: https://betteruptime.com
- Monitoring externe
- Status page publique
- On-call scheduling

## Commandes utiles

```bash
# Déployer tout le monitoring
./scripts/deploy-monitoring.sh

# Vérifier santé
./scripts/health-check.sh

# Forcer backup D1
./scripts/backup-now.sh

# Voir logs temps réel
wrangler tail monitoring-worker
```

## Contacts
- On-call: @gtome
- Escalation: Discord #alerts
