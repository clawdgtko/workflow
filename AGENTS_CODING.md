# 🤖 Configuration Agents de Coding

## Agents disponibles

### 1. Kimi (Principal)
- **Commande** : `kimi`
- **Rôle** : Agent principal de coding
- **Modèle** : kimi-code/kimi-for-coding
- **Features** : Support MCP, thinking mode, skills

### 2. Codex (Assistant)
- **Commande** : `codex`
- **Rôle** : Agent secondaire/assistant
- **Modèle** : Défini via OPENAI_API_KEY

## Utilisation via OpenClaw

```javascript
// Utiliser Kimi comme agent principal
sessions_spawn({
  task: "Créer une nouvelle feature...",
  agentId: "kimi",
  thinking: "high"
})

// Utiliser Codex comme assistant
sessions_spawn({
  task: "Refactorer ce code...",
  agentId: "codex"
})
```

## Configuration MCP pour Kimi

Pour ajouter des serveurs MCP à Kimi :

```json
{
  "mcpServers": {
    "jam": {
      "command": "npx",
      "args": ["-y", "@jam/mcp-server"],
      "env": {
        "JAM_API_KEY": "votre-clé"
      }
    }
  }
}
```

Fichier : `~/.kimi/mcp.json`

## Tests rapides

```bash
# Test Kimi
kimi --print --yolo -p "Créer un fichier test.js avec une fonction hello"

# Test Codex
echo "Lister les fichiers du projet" | codex --quiet
```

## Intégration dans les skills

Le fichier `skill-coding-agents.md` contient les instructions pour utiliser ces agents dans les skills OpenClaw.
