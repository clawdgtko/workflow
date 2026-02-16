# 🚨 Runbook: Service Down

## Symptômes
- Health check retourne `unhealthy`
- Alert reçue sur Discord/Email
- Dashboard /status montre le service en rouge
- Users reportent l'application inaccessible

## Vérifications initiales (2 minutes)

### 1. Vérifier le statut global
```bash
curl https://clawd-health.clawdgtko-2a7.workers.dev/health | jq .
```

### 2. Vérifier logs récents
```bash
curl "https://clawd-logs.clawdgtko-2a7.workers.dev/query?service=<SERVICE>&limit=20" | jq .
```

### 3. Vérifier si c'est un problème Cloudflare
- Check https://www.cloudflarestatus.com/
- Vérifier si d'autres services sont impactés

## Actions correctives

### Cas 1: Timeout / Latence élevée
1. **Vérifier** si c'est un pic temporaire
2. **Attendre** 2-3 minutes, vérifier si auto-recovery
3. **Si persistant**: Redéployer le worker
   ```bash
   cd /home/gtko/.openclaw/workspace/<service>
   wrangler deploy
   ```

### Cas 2: Erreur 5xx
1. **Vérifier logs** pour stack trace
2. **Identifier** si erreur D1, KV, ou code
3. **Rollback** si nécessaire:
   ```bash
   git log --oneline -5  # Voir derniers commits
   git revert HEAD       # Annuler dernier commit
   wrangler deploy
   ```

### Cas 3: Service complètement down
1. **Vérifier** wrangler status:
   ```bash
   wrangler status
   ```
2. **Redéployer**:
   ```bash
   wrangler deploy --force
   ```
3. **Si échec persistant**: Vérifier quotas Cloudflare

## Escalation

Si le service reste down après 10 minutes:
1. Pinger @gtome sur Discord
2. Créer incident sur Better Uptime
3. Activer mode maintenance si applicable

## Post-incident

1. **Mettre à jour** le statut dans le channel #incidents
2. **Documenter** dans `memory/YYYY-MM-DD.md`
3. **Créer** une tâche pour éviter récurrence
4. **Mettre à jour** ce runbook si nécessaire

## Contacts

- On-call: @gtome
- Escalation: Discord #alerts
- Cloudflare Support: https://support.cloudflare.com
