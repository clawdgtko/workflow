# 🚀 Runbook: Deployment

## Prérequis
- [ ] Tests passent en local
- [ ] Changelog mis à jour
- [ ] Review de code effectuée (si applicable)

## Procédure de déploiement

### 1. Préparation

```bash
# Vérifier branche
git branch  # doit être sur main

# Pull derniers changements
git pull origin main

# Vérifier variables d'environnement
cat wrangler.toml
```

### 2. Tests

```bash
# Tests unitaires
npm test

# Tests d'intégration (si dispo)
npm run test:integration

# Vérifier types
npx tsc --noEmit  # si TypeScript
```

### 3. Déploiement Staging

```bash
# Deploy staging
wrangler deploy --env staging

# Vérifier santé
curl https://staging-<worker>.clawdgtko-2a7.workers.dev/health

# Tests smoke
curl https://staging-<worker>.clawdgtko-2a7.workers.dev/
```

### 4. Déploiement Production

```bash
# Deploy production
wrangler deploy --env production

# Ou sans env spécifique
wrangler deploy
```

### 5. Post-deployment

```bash
# Vérifier santé
curl https://<worker>.clawdgtko-2a7.workers.dev/health

# Vérifier logs
wrangler tail

# Vérifier métriques
curl https://clawd-health.clawdgtko-2a7.workers.dev/metrics
```

## Rollback

### Si problème détecté (< 5 min après deploy)

```bash
# Rollback rapide via git
git revert HEAD --no-edit
wrangler deploy
```

### Si ancien deploy (> 5 min)

```bash
# Voir historique
git log --oneline -10

# Revert à un commit spécifique
git revert <commit-hash>
wrangler deploy
```

## Checklist post-deploy

- [ ] Health check OK
- [ ] Aucune erreur dans les logs (2 min)
- [ ] Métriques normales
- [ ] Dashboard vert
- [ ] Notification équipe (si changement majeur)

## Communication

### Dans le channel #deployments
```
🚀 Deployed <service> v<X.Y.Z>
- Changes: <brief description>
- Health: <link to health check>
- Monitoring: <link to dashboard>
```

### Si incident
```
🚨 Deploy rollback: <service>
- Reason: <brief reason>
- Rolled back to: <version>
- Investigation: <link to issue>
```
