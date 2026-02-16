#!/bin/bash
# ============================================
# 🧪 Setup du monitoring (première install)
# ============================================

set -e

echo "🧪 Monitoring Setup"
echo "==================="
echo ""

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MONITORING_DIR="$(dirname "$SCRIPT_DIR")"

# 1. Installer dépendances
echo "📦 Installing dependencies..."
cd "$MONITORING_DIR"

# 2. Configuration interactive
echo ""
echo "⚙️  Configuration"
echo "================"

read -p "Discord Webhook URL (optional): " DISCORD_URL
read -p "Resend API Key (optional): " RESEND_KEY
read -p "Alert email address: " ALERT_EMAIL

echo ""
echo "📝 Configuration summary:"
echo "  Discord: ${DISCORD_URL:-Not configured}"
echo "  Resend: ${RESEND_KEY:-Not configured}"
echo "  Email: ${ALERT_EMAIL:-Not configured}"

echo ""
read -p "Proceed? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Setup cancelled."
    exit 1
fi

# 3. Créer les secrets
echo ""
echo "🔐 Setting up secrets..."

set_secret() {
    local worker=$1
    local key=$2
    local value=$3
    
    if [ -n "$value" ]; then
        echo "  Setting $key for $worker..."
        cd "$MONITORING_DIR/$worker"
        echo "$value" | wrangler secret put "$key"
    fi
}

if [ -n "$DISCORD_URL" ]; then
    set_secret "alerts-worker" "DISCORD_WEBHOOK_URL" "$DISCORD_URL"
fi

if [ -n "$RESEND_KEY" ]; then
    set_secret "alerts-worker" "RESEND_API_KEY" "$RESEND_KEY"
fi

if [ -n "$ALERT_EMAIL" ]; then
    set_secret "alerts-worker" "ALERT_EMAIL_TO" "$ALERT_EMAIL"
fi

# 4. Déployer
echo ""
echo "🚀 Deploying workers..."
bash "$SCRIPT_DIR/deploy-monitoring.sh"

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Test the alerting: curl -X POST https://clawd-alerts.clawdgtko-2a7.workers.dev/alert -d '{\"severity\":\"LOW\",\"service\":\"test\",\"message\":\"Test alert\"}'"
echo "  2. View health dashboard: https://clawd-health.clawdgtko-2a7.workers.dev/status"
echo "  3. Read runbooks: cat $MONITORING_DIR/docs/runbooks/README.md"
