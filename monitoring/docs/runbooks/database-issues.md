# 🗄️ Runbook: Database Issues (D1)

## Symptômes
- Erreurs "database is locked" ou timeouts D1
- Requêtes très lentes
- Erreurs 500 sur endpoints utilisant D1
- Alertes sur taux d'erreur élevé

## Types d'incidents

### Type 1: High Query Latency

#### Diagnostic
```bash
# Vérifier métriques
wrangler d1 insights clawd-monitoring --limit 50

# Vérifier requêtes lentes dans les logs
curl "https://clawd-logs.clawdgtko-2a7.workers.dev/query?q=database&limit=50" | jq .
```

#### Actions
1. **Identifier** les requêtes lentes
2. **Ajouter** des index si manquant:
   ```sql
   CREATE INDEX IF NOT EXISTS idx_slow_query ON table(column);
   ```
3. **Optimiser** requêtes N+1
4. **Mise en cache** temporaire avec KV

### Type 2: Database Lock / Deadlock

#### Diagnostic
```bash
# Vérifier locks
wrangler d1 execute clawd-monitoring --command="SELECT * FROM sqlite_master WHERE type='table';"
```

#### Actions
1. **Kill** requêtes longues (via dashboard Cloudflare)
2. **Redémarrer** le worker pour libérer connections
3. **Vérifier** transactions ouvertes

### Type 3: Data Corruption

#### Diagnostic
```bash
# Vérifier intégrité
wrangler d1 execute clawd-monitoring --command="PRAGMA integrity_check;"
```

#### Actions
1. **Arrêter** les écritures immédiatement
2. **Restaurer** depuis backup:
   ```bash
   # Voir backups disponibles
   curl https://clawd-backup.clawdgtko-2a7.workers.dev/backups | jq .
   
   # Télécharger SQL
   curl https://clawd-backup.clawdgtko-2a7.workers.dev/restore/<backup-id> > restore.sql
   
   # Restaurer
   wrangler d1 execute clawd-monitoring --file=restore.sql
   ```

### Type 4: Storage Full

#### Diagnostic
```bash
wrangler d1 insights clawd-monitoring --json | jq '.storage'
```

#### Actions
1. **Cleanup** vieilles données:
   ```sql
   DELETE FROM logs WHERE timestamp < datetime('now', '-90 days');
   DELETE FROM health_checks WHERE checked_at < datetime('now', '-30 days');
   VACUUM;
   ```
2. **Archiver** données vers R2
3. **Configurer** retention plus courte

## Prevention

### Monitoring proactif
- Alerte si latency > 500ms
- Alerte si erreurs > 1%
- Alerte si storage > 80%

### Bonnes pratiques
- Utiliser des transactions courtes
- Indexer colonnes de recherche
- Limiter taille des requêtes
- Mettre en cache les données fréquentes

## Rollback Procedures

### Restauration complète
```bash
#!/bin/bash
BACKUP_ID=$1

# 1. Télécharger backup
curl "https://clawd-backup.clawdgtko-2a7.workers.dev/restore/$BACKUP_ID" | jq -r '.sql' > restore.sql

# 2. Backup actuel (sécurité)
wrangler d1 export clawd-monitoring --output=pre-restore-backup.sql

# 3. Restaurer
wrangler d1 execute clawd-monitoring --file=restore.sql

# 4. Vérifier
wrangler d1 execute clawd-monitoring --command="SELECT count(*) FROM logs;"
```
