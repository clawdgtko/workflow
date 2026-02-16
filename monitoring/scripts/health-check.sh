#!/bin/bash
# ============================================
# 💓 Health Check rapide
# ============================================

set -e

HEALTH_URL="https://clawd-health.clawdgtko-2a7.workers.dev"

echo "💓 Health Check"
echo "==============="
echo ""

# Vérifier santé globale
echo "🌐 Checking global health..."
HEALTH=$(curl -s "$HEALTH_URL/health" || echo '{"status":"error"}')

if echo "$HEALTH" | jq -e '.status == "healthy"' > /dev/null 2>&1; then
    echo "✅ Global status: HEALTHY"
elif echo "$HEALTH" | jq -e '.status == "degraded"' > /dev/null 2>&1; then
    echo "⚠️  Global status: DEGRADED"
else
    echo "❌ Global status: CRITICAL"
fi

echo ""
echo "📊 Services:"
echo "$HEALTH" | jq -r '.services[] | "  \(.status | if . == "healthy" then "✅" elif . == "degraded" then "⚠️" else "❌" end) \(.name) (\(.responseTime)ms)"'

echo ""
echo "📈 Summary:"
echo "$HEALTH" | jq -r '.summary | "  Total: \(.total) | Healthy: \(.healthy) | Degraded: \(.degraded) | Unhealthy: \(.unhealthy)"'

echo ""
echo "🔍 Full response:"
echo "$HEALTH" | jq .
