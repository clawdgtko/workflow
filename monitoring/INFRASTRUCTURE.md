# 🏗️ Infrastructure DevOps - Monitoring & Operations

## Vue d'ensemble

Solution complète de monitoring production-ready pour l'infrastructure Cloudflare Workers.

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Cloudflare Edge                              │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌────────────────┐ │
│  │   Alerts    │ │   Health    │ │    Logs     │ │    Backup      │ │
│  │   Worker    │ │   Worker    │ │   Worker    │ │    Worker      │ │
│  │             │ │             │ │             │ │                │ │
│  │ • Discord   │ │ • /health   │ │ • Ingest    │ │ • D1 Export    │ │
│  │ • Email     │ │ • /metrics  │ │ • Query     │ │ • R2 Storage   │ │
│  │ • Escalation│ │ • Dashboard │ │ • Dashboard │ │ • Retention    │ │
│  └──────┬──────┘ └──────┬──────┘ └──────┬──────┘ └───────┬────────┘ │
│         │               │               │                │          │
│         └───────────────┴───────────────┴────────────────┘          │
│                                    │                                 │
│                         ┌──────────┴──────────┐                    │
│                         │   D1 Database       │                    │
│                         │   clawd-monitoring  │                    │
│                         │                     │                    │
│                         │ • alerts            │                    │
│                         │ • health_checks     │                    │
│                         │ • logs              │                    │
│                         │ • backups           │                    │
│                         └─────────────────────┘                    │
│                                    │                                 │
│                         ┌──────────┴──────────┐                    │
│                         │   R2 Bucket         │                    │
│                         │   clawd-backups     │                    │
│                         └─────────────────────┘                    │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                      External Services                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────────────┐  │
│  │ Discord  │  │  Email   │  │ Logflare │  │  Better Uptime     │  │
│  │ Webhooks │  │ (Resend) │  │  (opt)   │  │  (recommended)     │  │
│  └──────────┘  └──────────┘  └──────────┘  └────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

## Composants

### 🚨 Alerts Worker (`alerts-worker/`)
Gestion des alertes multi-canaux.

**Features:**
- Discord webhooks avec rich embeds
- Emails via Resend
- Déduplication automatique (10 min)
- Escalation automatique
- Acknowledgment manuel
- Historique complet (D1)

**Endpoints:**
- `POST /alert` - Créer une alerte
- `POST /resolve` - Résoudre une alerte
- `GET /alerts` - Liste des alertes actives
- `POST /ack` - Acquitter une alerte

**Cron:** Toutes les 5 minutes (escalation + cleanup)

### 💓 Health Worker (`health-worker/`)
Health checks avancés avec dashboard.

**Features:**
- Checks HTTP toutes les 60s
- Détection dégradation (latence)
- Dashboard temps réel
- Métriques Prometheus
- Auto-recovery notifications
- Historique 24h

**Endpoints:**
- `GET /health` - État global (JSON)
- `GET /ready` - Readiness check (K8s)
- `GET /metrics` - Prometheus metrics
- `GET /status` - Dashboard HTML
- `GET /api/services/:name` - Détails service

**Services monitorés:**
- apps-gtworkspace (CRITICAL)
- filler-tracker (CRITICAL)
- connect4-game
- tictactoe-game

**Cron:** Toutes les minutes

### 📊 Logs Worker (`logs-worker/`)
Agrégation et recherche de logs.

**Features:**
- Ingestion REST API
- Full-text search (FTS5)
- Dashboard d'exploration
- Export CSV/JSON
- Rétention 90 jours
- Intégration Logflare (optionnel)

**Endpoints:**
- `POST /log` - Ingestion simple
- `POST /batch` - Ingestion batch
- `GET /query` - Recherche avec filtres
- `GET /stats` - Statistiques
- `GET /export` - Export CSV/JSON
- `GET /logs` - Dashboard HTML

**Cron:** Quotidien 3h (cleanup)

### 💾 Backup Worker (`backup-worker/`)
Backups automatisés D1 vers R2.

**Features:**
- Backup SQL quotidien (2h)
- Stockage R2 (30 jours rétention)
- Tracking des backups (D1)
- Restauration facile
- Notifications succès/échec

**Endpoints:**
- `POST /backup` - Backup manuel
- `GET /backups` - Liste des backups
- `GET /restore/:id` - Télécharger backup
- `GET /` - Dashboard HTML

**Cron:** Quotidien 2h

## Quick Start

### 1. Prérequis
```bash
# Installer wrangler
npm install -g wrangler

# Login Cloudflare
wrangler login
```

### 2. Setup automatique
```bash
cd monitoring
./scripts/setup.sh
```

### 3. Déploiement
```bash
# Déployer tous les workers
./scripts/deploy-monitoring.sh

# Vérifier santé
./scripts/health-check.sh

# Backup manuel
./scripts/backup-now.sh
```

## Configuration

### Variables d'environnement

Créer les secrets avec `wrangler secret put`:

```bash
# alerts-worker
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
RESEND_API_KEY=re_...
ALERT_EMAIL_TO=ops@example.com
ALERT_FROM_EMAIL=alerts@clawd.dev

# health-worker
ALERTS_WORKER_URL=https://clawd-alerts.clawdgtko-2a7.workers.dev

# backup-worker
CF_ACCOUNT_ID=your-account-id
CF_API_TOKEN=your-api-token  # D1:Read + R2:Write
DB_DATABASE_ID=your-d1-database-id
ALERTS_WORKER_URL=https://clawd-alerts.clawdgtko-2a7.workers.dev

# logs-worker (optionnel)
LOGFLARE_API_KEY=...
LOGFLARE_SOURCE_ID=...
```

### Database D1

```bash
# Créer la base
wrangler d1 create clawd-monitoring

# Note l'ID et met à jour dans wrangler.toml:
# [[d1_databases]]
# database_id = "ton-id-ici"
```

### Bucket R2

```bash
# Créer le bucket
wrangler r2 bucket create clawd-backups
```

## API Usage

### Envoyer une alerte
```bash
curl -X POST https://clawd-alerts.clawdgtko-2a7.workers.dev/alert \
  -H "Content-Type: application/json" \
  -d '{
    "severity": "HIGH",
    "service": "my-service",
    "message": "Database connection timeout",
    "metadata": {
      "error": "ECONNREFUSED",
      "host": "db.example.com"
    }
  }'
```

### Ingestion de logs
```bash
curl -X POST https://clawd-logs.clawdgtko-2a7.workers.dev/log \
  -H "Content-Type: application/json" \
  -d '{
    "level": "ERROR",
    "service": "api",
    "message": "Failed to process payment",
    "metadata": {"userId": "123", "amount": 99.99}
  }'
```

### Recherche de logs
```bash
curl "https://clawd-logs.clawdgtko-2a7.workers.dev/query?q=error&service=api&limit=10"
```

## Dashboards

| Service | URL | Description |
|---------|-----|-------------|
| Health | https://clawd-health.clawdgtko-2a7.workers.dev/status | État des services |
| Logs | https://clawd-logs.clawdgtko-2a7.workers.dev/ | Explorer logs |
| Backups | https://clawd-backup.clawdgtko-2a7.workers.dev/ | Gestion backups |

## Runbooks

Voir [`docs/runbooks/`](./docs/runbooks/):
- [Service Down](./docs/runbooks/service-down.md)
- [Database Issues](./docs/runbooks/database-issues.md)
- [Deployment](./docs/runbooks/deployment.md)

## Intégrations recommandées

### Better Uptime (Monitoring externe)
```
URL: https://betteruptime.com
- Créer monitors sur les endpoints critiques
- Configurer on-call rotation
- Status page publique
```

### Sentry (Error tracking)
```
URL: https://sentry.io
- Intégrer SDK dans les workers
- Source maps pour debugging
- Alertes Discord/Email
```

### Grafana Cloud (Visualisation)
```
URL: https://grafana.com/cloud
- Prometheus datasource
- Dashboards custom
- Alerting avancé
```

## Sécurité

- ✅ Secrets dans wrangler (pas dans le code)
- ✅ Pas de données sensibles dans les logs
- ✅ IPs anonymisées (GDPR)
- ✅ Backup chiffrement optionnel (R2)

## Troubleshooting

### Worker ne se déploie pas
```bash
# Vérifier auth
wrangler whoami

# Vérifier config
wrangler deploy --dry-run

# Logs détaillés
WRANGLER_LOG=debug wrangler deploy
```

### D1 timeout
```bash
# Augmenter timeout dans le code
# Voir monitoring/logs-worker/index.js -> query limit

# Optimiser index
wrangler d1 execute clawd-monitoring --command="CREATE INDEX ..."
```

### Alertes ne partent pas
```bash
# Tester Discord
curl -X POST $DISCORD_WEBHOOK_URL \
  -H "Content-Type: application/json" \
  -d '{"content": "Test"}'

# Vérifier Resend
curl -X POST https://api.resend.com/emails \
  -H "Authorization: Bearer $RESEND_API_KEY" \
  -d '{"from": "test@test.com", "to": "test@test.com", "subject": "Test", "text": "Test"}'
```

## Roadmap

- [ ] Metrics Prometheus natives
- [ ] Tracing distribué (OpenTelemetry)
- [ ] ML anomaly detection
- [ ] SLA/SLO tracking
- [ ] Cost optimization alerts

## Licence

MIT - Part of Clawd Infrastructure
