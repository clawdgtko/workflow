# 🎯 Infrastructure DevOps - Mission Accomplie

## ✅ Livrables

### 1. 🚨 Alertes Automatisées
**Fichier:** `monitoring/alerts-worker/index.js`

- Multi-canaux (Discord + Email via Resend)
- Déduplication automatique (10 min)
- Escalation automatique
- Historique complet D1
- Acknowledgment manuel

**API:**
```bash
POST /alert      # Créer alerte
POST /resolve    # Résoudre alerte
GET /alerts      # Liste actives
POST /ack        # Acquitter
```

### 2. 💓 Health Checks Avancés
**Fichier:** `monitoring/health-worker/index.js`

- Checks toutes les 60 secondes
- Détection dégradation (latence)
- Dashboard temps réel HTML
- Métriques Prometheus (/metrics)
- Auto-recovery notifications
- Endpoints: /health, /ready, /metrics

### 3. 📊 Log Aggregation
**Fichier:** `monitoring/logs-worker/index.js`

- Ingestion REST API
- Full-text search (FTS5)
- Dashboard d'exploration
- Export CSV/JSON
- Rétention 90 jours
- Intégration Logflare (optionnel)

### 4. 💾 Backup Automatique D1
**Fichier:** `monitoring/backup-worker/index.js`

- Backups quotidiens 2h du matin
- Stockage R2 (30 jours)
- Export SQL + JSON
- Restauration facile
- Tracking complet

### 5. 📚 Documentation Runbooks
**Dossier:** `monitoring/docs/runbooks/`

- `service-down.md` - Service indisponible
- `database-issues.md` - Problèmes D1
- `deployment.md` - Procédure déploiement
- `README.md` - Index avec liens rapides

## 🚀 Déploiement

### Setup initial
```bash
cd monitoring
./scripts/setup.sh
```

### Déploiement
```bash
./scripts/deploy-monitoring.sh
```

### Vérification
```bash
./scripts/health-check.sh
```

## 🔗 URLs (après déploiement)

| Service | URL |
|---------|-----|
| Health Dashboard | https://clawd-health.clawdgtko-2a7.workers.dev/status |
| Health API | https://clawd-health.clawdgtko-2a7.workers.dev/health |
| Logs Explorer | https://clawd-logs.clawdgtko-2a7.workers.dev/ |
| Backup Manager | https://clawd-backup.clawdgtko-2a7.workers.dev/ |
| Alerts API | https://clawd-alerts.clawdgtko-2a7.workers.dev/ |

## 📋 Configuration requise

### Secrets à configurer
```bash
# Dans chaque worker: wrangler secret put <KEY>

# alerts-worker
DISCORD_WEBHOOK_URL
RESEND_API_KEY
ALERT_EMAIL_TO

# backup-worker
CF_ACCOUNT_ID
CF_API_TOKEN
DB_DATABASE_ID
```

### Ressources Cloudflare
```bash
# D1 Database
wrangler d1 create clawd-monitoring

# R2 Bucket
wrangler r2 bucket create clawd-backups
```

## 📊 Architecture

```
                    ┌─────────────────┐
                    │  Cloudflare     │
  ┌─────────────────┼─────────────────┼─────────────────┐
  │  alerts-worker  │  health-worker  │   logs-worker   │
  │  backup-worker  │                 │                 │
  └────────┬────────┴────────┬────────┴────────┬────────┘
           │                 │                 │
           └─────────────────┼─────────────────┘
                             │
                    ┌────────┴────────┐
                    │  D1 Database    │
                    │  R2 Backups     │
                    └─────────────────┘
```

## 🎓 Prochaines étapes

1. **Configurer les secrets**
   ```bash
   cd monitoring/alerts-worker
   echo "your-webhook" | wrangler secret put DISCORD_WEBHOOK_URL
   ```

2. **Créer la base D1**
   ```bash
   wrangler d1 create clawd-monitoring
   # Copier l'ID dans les wrangler.toml
   ```

3. **Déployer**
   ```bash
   ./scripts/deploy-monitoring.sh
   ```

4. **Tester**
   ```bash
   ./scripts/health-check.sh
   ```

## 📚 Documentation complète

- [INFRASTRUCTURE.md](./INFRASTRUCTURE.md) - Guide complet
- [docs/runbooks/README.md](./docs/runbooks/) - Runbooks opérationnels
