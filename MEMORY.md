# MEMORY.md - Grégoire

## 💼 Profil professionnel
- **Rôle**: CTO dans une boîte
- **Responsabilités**: Supervise 4 SaaS en équipe
- **Side projects**: 2 SaaS personnels

## 🎯 Objectifs
- **Court terme (3 mois)**: Doubler son salaire via side project
  - Actuel: 7k€/mois
  - Cible: 14k€/mois

## 🛠️ Stack technique préférée
- **Edge/Serverless**: Cloudflare Workers
- **CLI**: Wrangler
- **Backend**: Hono (framework léger edge)
- **Frontend**: Vue.js
- **Règle d'or**: Tant que ça marche sur Cloudflare ✓

## 📱 Mode de travail
- **Style**: Mix (je propose, il valide)
- **Notifications**: Carte blanche (quand je veux)
- **Disponibilité**: Pas de restrictions horaires

## 💬 Communication
- **Format**: Messages courts et directs
- **Emojis**: Oui, mais pas trop
- **Structure**: Bullet points préférés
- **Détails**: Explications détaillées uniquement sur demande
- **Corrections**: Direct (tu dis "Non c'est pas ça, c'est...")
- **Frustration #1**: Quand l'IA invente des trucs qui n'existent pas

## 🚗 Projets personnels actuels
- Recherche Nissan Pathfinder < 5000€ pour projet off-road familial
- Budget total: 7000€ (véhicule + équipement + covering)
- Usage: Multi-jours off-road, camping avec tente de toit

## 📰 Veille quotidienne
- **Horaire**: Tous les matins à 9h
- **Sources**: Reddit (r/MachineLearning, r/programming...), Hacker News, GitHub, TechCrunch, The Verge, Daily.dev
- **Langue**: Français (traduction automatique)
- **URL du briefing**: https://sweet-objective-matrix-jerry.trycloudflare.com
- **Tunnel**: Cloudflare (toujours actif)

## 🔧 Outils configurés
- **1Password**: Gestion des secrets
- **Himalaya**: Client email CLI (à configurer)
- **ScrapingAnt**: Clé API pour scraping (f39be631b96546769c6124ddeb68ff3e)

## 🔒 Sécurité & Confidentialité
- **Règle**: Attention à TOUTES les données (perso, business, credentials)

## 💡 Notes
- Entrepreneur pragmatique: "pas d'église tant que ça marche"
- Aime l'automatisation et les solutions qui fonctionnent
- Préfère les tunnels Cloudflare pour l'accès externe

---

## 💼 Business Plan SaaS - Projet Actif (NEW)

**Frontend**: https://297e2ae2.business-plan-frontend.pages.dev  
**Backend API**: https://business-plan-worker.clawdgtko-2a7.workers.dev  
**Dashboard**: https://business-plan-dashboard.clawdgtko-2a7.workers.dev  
**Repo**: https://github.com/clawdgtko/business-plan-saas  
**Stack**: Cloudflare Workers + Hono + Vue.js + D1

### Description
Générateur IA de business plans professionnels. MVP avec funnel de conversion, paiement Stripe, et dashboard utilisateur.

### Fonctionnalités livrées (16/02)
- ✅ Auth Magic Link (JWT)
- ✅ CRUD Business Plan
- ✅ Onboarding flow (glassmorphism design)
- ✅ Funnel guest mode (localStorage persistence)
- ✅ Stripe Express Checkout
- ✅ Rate limiting & security headers
- ✅ Monitoring & telemetry
- ✅ Feature flags system
- ✅ Analytics tracking

### Équipe Agile (Sprints 2h)
- @ProductManager, @LeadDev, @ScrumMaster
- @BackendAgent, @FrontendAgent, @DevOpsAgent, @QAEngineer
- Coding agents avec Codex CLI
- Reporting automatique toutes les 30 min

### Design System
- Glassmorphism, dark mode
- Gradients violet/fuchsia
- Cards avec backdrop-blur
- Mobile-first responsive

### Clés API (Cloudflare Secrets)
- STRIPE_SECRET_KEY: (wrangler secret)
- JWT_SECRET: (wrangler secret)
- DB: business-plan-db-prod (D1)

### Sprint Velocity
- **Sprint #1**: 6 features en 2h (3 features/hour)
- **Sprint #2**: En cours (10:45 - 12:45)

---

## 🎬 Filler Tracker - Projet Actif

**URL**: https://filler-tracker.clawdgtko-2a7.workers.dev
**Repo**: https://github.com/clawdgtko/filler-tracker
**Stack**: Cloudflare Workers + TMDB API

### Description
Site de guides d'épisodes pour séries TV et anime. Permet de savoir quels épisodes sont essentiels (canon) vs fillers à skip.

### Fonctionnalités
- Multilingue FR/EN
- Notation: must-watch / important / optional / skip
- Intégration TMDB (images réelles)
- Design dark mode avec glassy cards
- 300+ épisodes guidés

### Contenu actuel
- **Naruto**: 220 épisodes complets classés
- **Breaking Bad**: 5 saisons complètes
- **Stargate**: SG-1 + Atlantis
- **Anime**: 12 séries (One Piece, Bleach, AOT, etc.)

### Outils créés
- Scripts de recherche de guides (`/scripts/`)
- Convertisseur CSV → JavaScript
- Structure pour ajouter facilement de nouvelles séries

### Clés API (Cloudflare Secrets)
- TMDB_API_KEY: 942344805f0f477ddeb1e186bddfe435
- TVDB_API_KEY: db1bd8ce-aab6-4602-a6e5-cb25f79b7498

---

## 🚀 Apps Portal (Portail)

**URL**: https://apps-gtworkspace.clawdgtko-2a7.workers.dev
**Local**: `/home/gtko/.openclaw/workspace/apps-worker/`
**Stack**: Cloudflare Workers

### Description
Portail personnel regroupant toutes les apps déployées. Design glassy cards, recherche intégrée, responsive.

### Apps déployées (8 total)

**🎬 Entertainment (5):**
- **Puissance 4** - Jeu stratégie 2 joueurs (D1 Database)
- **TicTacToe** - Morpion moderne avec animations
- **Stargate Atlantis Guide** - 5 saisons, filtres multi-sélection
- **Stargate SG-1 Guide** - 10 saisons (214 épisodes)
- **Stargate Universe Guide** - 2 saisons, ton sombre

**⚡ Productivité (2):**
- **Calc SaaS** - Métriques MRR/ARR/Churn/LTV/CAC
- **Config Editor** - Éditeur SOUL.md/HEARTBEAT.md avec versioning

**🎬 Lié au portail:**
- **Filler Tracker** - Guide épisodes TV/anime (séparé mais référencé)

### Déploiement
```bash
cd /home/gtko/.openclaw/workspace/apps-worker
wrangler deploy
```

### Config
- Token Cloudflare dans `.env` local
- Compte: gtome (Cloudflare dashboard)
