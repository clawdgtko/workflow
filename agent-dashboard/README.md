# 🦞 Agent Dashboard

Dashboard pour gérer les agents OpenClaw (SOUL.md, HEARTBEAT.md)

## 🚀 Lancement rapide

```bash
./launch.sh
```

Ou manuellement :
```bash
npm install
npm start
# Ouvrir http://localhost:3000 dans le navigateur
```

## 🔑 Login

- **URL** : http://localhost:3000
- **Mot de passe** : `admin123`

## ✨ Fonctionnalités

- ✅ Login sécurisé
- ✅ Liste des agents (Gustave, StremioSage inclus)
- ✅ Édition SOUL.md (personnalité)
- ✅ Édition HEARTBEAT.md (tâches)
- ✅ Création/suppression d'agents

## 📁 Structure

```
agent-dashboard/
├── launch.sh          # Script de lancement
├── server.js          # Serveur local
├── dist/              # Frontend buildé
└── data/              # Données (créé au premier lancement)
```

## 🛠️ Tech Stack

- **Frontend** : Vue.js 3 (buildé)
- **Backend** : Node.js vanilla
- **Storage** : Fichiers JSON locaux

## 📝 Notes

- Le dashboard tourne en local sur ton PC
- Aucun compte Cloudflare/externe nécessaire
- Les données sont stockées dans `data/`