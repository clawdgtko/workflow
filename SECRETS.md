# 🔑 API Keys & Secrets

## TMDB (The Movie Database)
- **API Key**: `942344805f0f477ddeb1e186bddfe435`
- **Usage**: Filler Tracker - récupération données séries/épisodes
- **Rate Limit**: 40 requêtes/10 secondes (compte gratuit)

## TVDB (TheTVDB)
- **API Key**: `db1bd8ce-aab6-4602-a6e5-cb25f79b7498`
- **Usage**: Filler Tracker - données épisodes alternatives
- **Note**: Nécessite parfois subscription pour certaines fonctionnalités

## 🔒 Sécurité
- Ces clés sont stockées dans `/home/gtko/.openclaw/workspace/filler-tracker/.env.example`
- À ajouter aux secrets Cloudflare via `wrangler secret put`
- Ne JAMAIS committer dans un repo public

## 🚀 Déploiement
```bash
cd /home/gtko/.openclaw/workspace/filler-tracker
wrangler secret put TMDB_API_KEY
wrangler secret put TVDB_API_KEY
```
