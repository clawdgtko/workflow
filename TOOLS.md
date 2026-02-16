# TOOLS.md - Local Notes

Skills define *how* tools work. This file is for *your* specifics — the stuff that's unique to your setup.

## What Goes Here

Things like:
- Camera names and locations
- SSH hosts and aliases  
- Preferred voices for TTS
- Speaker/room names
- Device nicknames
- Anything environment-specific

## Examples

```markdown
### Cameras
- living-room → Main area, 180° wide angle
- front-door → Entrance, motion-triggered

### SSH
- home-server → 192.168.1.100, user: admin

### TTS
- Preferred voice: "Nova" (warm, slightly British)
- Default speaker: Kitchen HomePod
```

## Why Separate?

Skills are shared. Your setup is yours. Keeping them apart means you can update skills without losing your notes, and share skills without leaking your infrastructure.

---

Add whatever helps you do your job. This is your cheat sheet.

## 🔑 Secrets & API Tokens

### Cloudflare
- **API Token pour Workers** : Stocké dans `/home/gtko/.openclaw/workspace/apps-worker/.env`
- **Compte** : gtome (Cloudflare dashboard)

### Déploiement automatique
```bash
cd /home/gtko/.openclaw/workspace/apps-worker
wrangler deploy
```
Le token est lu automatiquement depuis le `.env`.

### Workers déployés
| Nom | URL | Description |
|-----|-----|-------------|
| apps-gtworkspace | https://apps-gtworkspace.clawdgtko-2a7.workers.dev | Portail des apps |

### Ajouter une nouvelle app
1. Modifier `index.js` (ajouter dans le HTML_CONTENT)
2. `wrangler deploy`
3. C'est en ligne !
