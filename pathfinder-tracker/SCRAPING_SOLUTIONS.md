# Solutions de Scraping Automobile pour Pathfinder

Rapport de recherche sur les APIs gratuites et sites ouverts pour le scraping d'annonces automobiles (Nissan Pathfinder).

---

## APIs Gratuites (free tier disponible)

| API | Limites | Coût | Qualité |
|-----|---------|------|---------|
| **ScrapingBee** | 1,000 appels gratuits (sans CB) | Gratuit puis $49/mois | ⭐⭐⭐⭐ Excellente - Rotation proxies, géociblage |
| **ScrapingAnt** | 10,000 crédits API/mois | Gratuit puis $19/mois | ⭐⭐⭐⭐⭐ Meilleur rapport qualité/prix - Anti-bot 85.5% |
| **ScraperAPI** | Free tier disponible | Gratuit puis payant | ⭐⭐⭐⭐ Bon - 10,000+ clients, 11B requêtes/mois |
| **ScrapFly** | 1,000 crédits gratuits | Gratuit puis $30/mois | ⭐⭐⭐⭐ Très bon - Anti-bot inclus |
| **Apify** | $5/mois crédits inclus | Free tier + pay as you go | ⭐⭐⭐⭐ Plateforme complète avec Actors préconstruits |
| **Bright Data** | Essai gratuit | Payant (enterprise) | ⭐⭐⭐⭐⭐ Premium - Rotating proxies, CAPTCHA solving |
| **Oxylabs** | Essai gratuit | Payant | ⭐⭐⭐⭐⭐ Entreprise - Proxies résidentiels |
| **ProxyMesh** | Essai gratuit | $10/mois starter | ⭐⭐⭐⭐ Rotating IPs, 17 locations, elite anonymity |
| **Google Custom Search** | 100 requêtes/jour | Gratuit puis $5/1000 req | ⭐⭐⭐ Limité mais fiable - Bon pour compléter |

### Détails des APIs de scraping:

**🏆 ScrapingAnt (Recommandé gratuit)**
- 10,000 crédits/mois gratuits
- JavaScript rendering inclus
- Proxies standards inclus
- 99.99% uptime
- Anti-scraping avoidance: 85.5%
- Pas de carte bancaire pour démarrer

**ScrapingBee**
- 1,000 appels gratuits (test)
- Proxies premium disponibles
- Géociblage (50+ pays)
- Screenshots et extraction rules

**ScrapFly**
- 1,000 crédits gratuits
- Screenshot API inclus
- Anti-scraping protection
- Residential proxies inclus

---

## Sites ouverts / API officielle

| Site | API dispo? | Niveau d'ouverture | Notes |
|------|------------|-------------------|-------|
| **AutoScout24** | ❌ Non | 🔒 Fermé | Site web crawlable mais pas d'API publique. ~1.5M annonces Europe. Blocage agressif. |
| **Mobile.de** | ❌ Non | 🔒 Fermé | Bloque tout accès automatisé (403). API uniquement pour partenaires commerciaux. |
| **Leboncoin** | ❌ Non | 🔒 Très fermé | Anti-bot très agressif. CAPTCHA fréquents. Interdit par CGU. |
| **La Centrale** | ❌ Non | 🔒 Fermé | Bloque les crawlers. Pas d'API publique. |
| **Otomoto.pl** | ❌ Non | 🔒 Fermé | Même groupe qu'AutoScout24 (Scout24). Blocage similaire. |
| **CarQuery API** | ✅ Oui | 🔓 Ouvert | API données techniques véhicules (année, marque, modèle, specs). GRATUIT. |
| **NHTSA API** | ✅ Oui | 🔓 Ouvert | Données sécurité véhicules USA. Limité (pas de bulk VIN). GRATUIT. |
| **API-Auto (France)** | ⚠️ Partielle | 🔶 Business | API pour professionnels. Tarification sur demande. |
| **Autobiz** | ⚠️ Partielle | 🔶 Business | API B2B pour professionnels automobiles. |
| **JATO Dynamics** | ❌ Non | 💰 Payant | Données techniques premium. Très cher (enterprise). |
| **Annuaire-automobile** | ❌ Non | 🔒 Fermé | Pas d'API identifiée. |

### Détails des sources de données:

**CarQuery API** (Données techniques)
- URL: http://www.carqueryapi.com/
- Gratuit, JSON-based
- Données: années, marques, modèles, versions, spécifications
- Pas d'annonces mais données techniques complètes
- Idéal pour enrichir les données scrapées

**NHTSA API** (Données sécurité USA)
- URL: https://api.nhtsa.gov/
- Gratuit, REST API
- Données: rappels, notes de sécurité, spécifications
- Limitation: pas de recherches massives (rate limiting)

---

## Solutions alternatives

| Solution | Type | Ouverture | Utilisation pour Pathfinder |
|----------|------|-----------|----------------------------|
| **Common Crawl** | Dataset ouvert | 🔓 Ouvert | Archive web massive (300B+ pages). Peut contenir des snapshots de sites d'annonces. |
| **Wayback Machine** | Archive web | 🔓 Ouvert | Accès historique aux annonces. Gratuit mais pas temps réel. |
| **RSS Feeds** | Flux de données | 🔶 Variable | Certains sites publient des flux RSS d'annonces. À vérifier site par site. |
| **Sitemaps XML** | Indexation | 🔶 Variable | Peut aider à découvrir les URLs d'annonces. Souvent bloqué sur les sites protégés. |
| **Google Search API** | Search | 🔓 Limité | 100 req/jour gratuites. Peut trouver des annonces indexées. |

### Détails alternatives:

**Common Crawl**
- https://commoncrawl.org/
- Dataset ouvert depuis 2007
- 3-5 milliards nouvelles pages/mois
- Accès via AWS S3 (gratuit)
- Format: WARC, Parquet
- Peut contenir des données historiques d'annonces

**Wayback Machine**
- https://web.archive.org/
- Archive Internet gratuite
- Accès via API: `https://web.archive.org/web/*/{url}`
- Utile pour données historiques, pas temps réel

---

## Solution recommandée pour Gregoire

### Option 1: Solution Gratuite (Recommandée pour démarrer)

**Stack:**
1. **ScrapingAnt** (10,000 crédits gratuits/mois)
   - JavaScript rendering inclus
   - Anti-bot intégré
   - Pas de carte bancaire requise

2. **Cibles prioritaires:**
   - **AutoScout24** (plus d'annonces Pathfinder en Europe)
   - Filtre: Nissan Pathfinder, année, kilométrage, prix

3. **Enrichissement données:**
   - **CarQuery API** pour les specs techniques
   - Fiche technique complète du véhicule

**Avantages:**
- Coût: €0
- Setup rapide
- Anti-bot géré automatiquement
- Suffisant pour tracker quelques annonces/mois

**Limites:**
- 10,000 crédits = ~1,000-2,000 pages scrapées (selon config)
- Si besoin de plus: passage à $19/mois (100,000 crédits)

---

### Option 2: Solution Complète (Budget modéré)

**Stack:**
1. **ScrapFly** ou **ScrapingBee** (plan payant ~$30-49/mois)
2. **ProxyMesh** en complément ($10/mois) pour rotation IPs
3. **Multi-sources:** AutoScout24 + Mobile.de (si accessible) + Leboncoin (via scraping avancé)

**Avantages:**
- Volume illimité
- Résilience aux blocages
- Multi-source pour comparaison prix

---

### Option 3: Solution Data Historique (Alternative)

**Stack:**
1. **Common Crawl** pour récupérer des snapshots historiques
2. **Wayback Machine** pour compléter
3. **Parsing** des WARC files

**Avantages:**
- Totalement gratuit
- Données historiques riches
- Pas de blocage (données déjà crawlées)

**Limites:**
- Pas temps réel
- Traitement technique complexe
- Données potentiellement obsolètes

---

## Notes importantes légales et éthiques

⚠️ **Avertissements:**

1. **Conditions d'utilisation:**
   - Le scraping peut violer les CGU des sites (Leboncoin, La Centrale, etc.)
   - AutoScout24 et Mobile.de interdisent explicitement le scraping
   - Risque de blocage IP ou poursuites (rare mais possible)

2. **Recommandations:**
   - Respecter le `robots.txt`
   - Limiter la fréquence des requêtes (rate limiting)
   - Ne pas revendre les données
   - Usage personnel uniquement

3. **Alternatives légales:**
   - Contacter les sites pour demander un accès API officiel
   - Utiliser les flux RSS si disponibles
   - Scraping manuel ponctuel

---

## Ressources utiles

### Documentation APIs Scraping:
- ScrapingAnt: https://docs.scrapingant.com/
- ScrapingBee: https://www.scrapingbee.com/documentation/
- ScrapFly: https://scrapfly.io/docs

### APIs Données Véhicules:
- CarQuery: http://www.carqueryapi.com/documentation/
- NHTSA: https://api.nhtsa.gov/

### Dataset Ouvert:
- Common Crawl: https://commoncrawl.org/the-data/get-started/
- Wayback CDX API: https://github.com/internetarchive/wayback/tree/master/wayback-cdx-server

---

*Rapport généré le 31/01/2026*
*Pour le projet Pathfinder Tracker*
