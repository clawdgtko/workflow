#!/bin/bash
# ============================================
# 💾 Backup manuel D1
# ============================================

set -e

BACKUP_URL="https://clawd-backup.clawdgtko-2a7.workers.dev"
DB_NAME="${1:-clawd-monitoring}"

echo "💾 Manual Backup"
echo "================"
echo ""
echo "Database: $DB_NAME"
echo ""

# Lancer backup
echo "🚀 Starting backup..."
RESULT=$(curl -s -X POST "$BACKUP_URL/backup" \
    -H "Content-Type: application/json" \
    -d "{\"database\": \"$DB_NAME\", \"includeJson\": true}")

if echo "$RESULT" | jq -e '.success' > /dev/null 2>&1; then
    echo "✅ Backup completed successfully!"
    echo ""
    echo "Details:"
    echo "$RESULT" | jq -r '{backupId: .backupId, size: (.size / 1024 / 1024 | tostring + " MB"), duration: (.duration | tostring + "ms")}'
else
    echo "❌ Backup failed:"
    echo "$RESULT" | jq -r '.error'
    exit 1
fi

echo ""
echo "📋 Recent backups:"
curl -s "$BACKUP_URL/backups?database=$DB_NAME" | jq -r '.[:5][] | "  \(.status | if . == "completed" then "✅" else "❌" end) \(.backup_id) (\(.size_bytes / 1024 / 1024 | floor) MB)"'
