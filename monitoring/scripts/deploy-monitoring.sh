#!/bin/bash
# ============================================
# 🚀 Script de déploiement du monitoring
# ============================================

set -e

echo "🚀 Clawd Monitoring Deployment"
echo "================================"

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Vérifier wrangler
if ! command -v wrangler &> /dev/null; then
    echo -e "${RED}❌ wrangler n'est pas installé${NC}"
    echo "   npm install -g wrangler"
    exit 1
fi

# Vérifier auth
echo -e "${YELLOW}📋 Vérification de l'authentification Cloudflare...${NC}"
if ! wrangler whoami &> /dev/null; then
    echo -e "${RED}❌ Non authentifié avec Cloudflare${NC}"
    echo "   wrangler login"
    exit 1
fi
echo -e "${GREEN}✅ Authentifié${NC}"

# Créer la base D1 si elle n'existe pas
echo -e "${YELLOW}📋 Vérification de la base D1...${NC}"
if ! wrangler d1 list | grep -q "clawd-monitoring"; then
    echo "   Création de la base 'clawd-monitoring'..."
    wrangler d1 create clawd-monitoring
    echo -e "${YELLOW}⚠️  Mettez à jour database_id dans les wrangler.toml${NC}"
else
    echo -e "${GREEN}✅ Base D1 existante${NC}"
fi

# Créer le bucket R2 si nécessaire
echo -e "${YELLOW}📋 Vérification du bucket R2...${NC}"
if ! wrangler r2 bucket list | grep -q "clawd-backups"; then
    echo "   Création du bucket 'clawd-backups'..."
    wrangler r2 bucket create clawd-backups
else
    echo -e "${GREEN}✅ Bucket R2 existant${NC}"
fi

# Fonction de déploiement
deploy_worker() {
    local name=$1
    local dir=$2
    
    echo ""
    echo -e "${YELLOW}📦 Déploiement de $name...${NC}"
    cd "$dir"
    
    if wrangler deploy; then
        echo -e "${GREEN}✅ $name déployé${NC}"
        DEPLOYED+=($name)
    else
        echo -e "${RED}❌ Échec du déploiement de $name${NC}"
        FAILED+=($name)
    fi
    
    cd - > /dev/null
}

# Déployer les workers
DEPLOYED=()
FAILED=()

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MONITORING_DIR="$(dirname "$SCRIPT_DIR")"

deploy_worker "clawd-alerts" "$MONITORING_DIR/alerts-worker"
deploy_worker "clawd-health" "$MONITORING_DIR/health-worker"
deploy_worker "clawd-logs" "$MONITORING_DIR/logs-worker"
deploy_worker "clawd-backup" "$MONITORING_DIR/backup-worker"

# Résumé
echo ""
echo "================================"
echo -e "${GREEN}🎉 Déploiement terminé!${NC}"
echo ""

if [ ${#DEPLOYED[@]} -gt 0 ]; then
    echo -e "${GREEN}✅ Déployés:${NC}"
    for name in "${DEPLOYED[@]}"; do
        echo "   • $name"
    done
fi

if [ ${#FAILED[@]} -gt 0 ]; then
    echo -e "${RED}❌ Échoués:${NC}"
    for name in "${FAILED[@]}"; do
        echo "   • $name"
    done
fi

echo ""
echo "🔗 URLs utiles:"
echo "   Health Dashboard: https://clawd-health.clawdgtko-2a7.workers.dev/status"
echo "   Logs Explorer:    https://clawd-logs.clawdgtko-2a7.workers.dev/"
echo "   Backup Manager:   https://clawd-backup.clawdgtko-2a7.workers.dev/"
echo "   API Health:       https://clawd-health.clawdgtko-2a7.workers.dev/health"
echo ""
echo -e "${YELLOW}⚠️  N'oubliez pas de:${NC}"
echo "   1. Configurer DISCORD_WEBHOOK_URL dans les secrets"
echo "   2. Configurer RESEND_API_KEY pour les emails"
echo "   3. Mettre à jour database_id dans les wrangler.toml"
echo ""
