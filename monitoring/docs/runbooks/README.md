# 📋 INDEX DES RUNBOOKS

## Runbooks Opérationnels

| Runbook | Description | Temps moyen |
|---------|-------------|-------------|
| [service-down.md](./service-down.md) | Service indisponible | 5-15 min |
| [database-issues.md](./database-issues.md) | Problèmes D1 | 10-30 min |
| [deployment.md](./deployment.md) | Procédure de déploiement | 5-10 min |

## Contacts

| Rôle | Contact | Méthode |
|------|---------|---------|
| On-call | @gtome | Discord |
| Escalation | #alerts | Discord |
| Emergency | gtome | Email |

## Liens rapides

- **Dashboard**: https://apps-gtworkspace.clawdgtko-2a7.workers.dev/status
- **Logs**: https://clawd-logs.clawdgtko-2a7.workers.dev/
- **Backups**: https://clawd-backup.clawdgtko-2a7.workers.dev/
- **Health API**: https://clawd-health.clawdgtko-2a7.workers.dev/health
- **Better Uptime**: https://betteruptime.com/team/<id>

## Services monitorés

| Service | URL | Critique |
|---------|-----|----------|
| apps-gtworkspace | https://apps-gtworkspace.clawdgtko-2a7.workers.dev | ✅ |
| filler-tracker | https://filler-tracker.clawdgtko-2a7.workers.dev | ✅ |
| connect4-game | https://connect4-game.clawdgtko-2a7.workers.dev | ❌ |
| tictactoe-game | https://tictactoe-game.clawdgtko-2a7.workers.dev | ❌ |
| monitoring | https://clawd-health.clawdgtko-2a7.workers.dev | ✅ |

## Commandes utiles

```bash
# Vérifier santé globale
curl -s https://clawd-health.clawdgtko-2a7.workers.dev/health | jq '.summary'

# Voir alertes actives
curl -s https://clawd-alerts.clawdgtko-2a7.workers.dev/alerts | jq '.[] | {service, severity, message}'

# Logs temps réel
wrangler tail <worker>

# Dernier backup
curl -s https://clawd-backup.clawdgtko-2a7.workers.dev/backups | jq '.[0]'
```
