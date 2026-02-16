# HEARTBEAT.md

## 🚨 SURVEILLANCE ÉQUIPE BUSINESS PLAN SAAS - 24/7

### Checks à chaque heartbeat
- [ ] **Commits récents** : `git log --oneline -10` sur business-plan-saas
- [ ] **PR en attente** : `gh pr list --repo clawdgtko/business-plan-saas`
- [ ] **Issues mises à jour** : `gh issue list --repo clawdgtko/business-plan-saas --limit 5`
- [ ] **Branches actives** : Vérifier que les agents font des branches + PR

### Alertes à envoyer à Grégoire
- Aucune PR créée depuis > 2h
- Aucun commit depuis > 3h  
- Moins de 3 issues en cours
- Lead Dev qui ne review pas les PR

### Objectif
L'équipe doit avancer EN PARALLÈLE : branches, PR, review, merge. Pas de commit sur main.

### Silence Mode
- **Status:** DÉSACTIVÉ pour ce projet uniquement - notifier si problème d'avancement
