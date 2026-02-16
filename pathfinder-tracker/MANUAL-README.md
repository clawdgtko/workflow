# 🚙 Pathfinder Tracker - Système Manuel

## Problème
Les sites (Leboncoin, La Centrale) bloquent les scrapers automatiques.

## Solution
**Système URL Manuel** - Tu colles une URL, j'extrais les données.

---

## 🎯 Comment ajouter une annonce

### 1. Trouver une annonce
Va sur:
- **Leboncoin** → Recherche "Pathfinder" + filtre prix < 5000€
- **La Centrale** → Nissan Pathfinder, prix < 5000€
- **ParuVendu** → Pathfinder occasion
- **Ouest France** → Régionale
- **eBay** → nissan pathfinder

### 2. Copier l'URL
Exemples d'URLs valides:
```
https://www.leboncoin.fr/ad/voitures/2792834567.htm
https://www.lacentrale.fr/auto-occasion-annonce-44123456789.html
https://www.paru-vendu.fr/voiture-occasion/nissan/pathfinder/annonce-12345678.html
```

### 3. Exécuter l'extraction
```bash
cd /home/gtko/.openclaw/workspace/pathfinder-tracker
node extract-url.js "URL_COPIEE"
```

Exemple réel:
```bash
node extract-url.js "https://www.leboncoin.fr/ad/voitures/2792834567.htm"
```

### 4. Vérifier le résultat
Le script affiche:
- ✅ Titre extrait
- ✅ Prix trouvé
- ✅ Année/Kilométrage
- ⭐ Score calculé
- 💾 Sauvegarde dans listings.json

---

## 🧪 Test avec une URL de démo

Testons avec une URL factice pour vérifier que le système fonctionne:

```bash
node test-extract.js
```

---

## 📊 Résultat

Les annonces extraites sont ajoutées à `listings.json` avec:
- **ID unique** (manual_timestamp)
- **Source** (Leboncoin, La Centrale...)
- **Données** (prix, année, km)
- **Score** (excellente/bonne/à négocier)
- **URL** (lien direct cliquable)

---

## 🔄 Regénérer l'interface

Après avoir ajouté des annonces:

```bash
node update-index.js
```

Cela met à jour `index.html` avec les nouvelles annonces.

---

## 💡 Astuces

### Si le site bloque l'extraction:
Le script affichera une erreur. Dans ce cas:
1. Ouvrir l'URL dans le navigateur
2. Copier manuellement:
   - Titre
   - Prix
   - Année
   - Kilométrage
3. Créer l'entrée manuellement (voir template ci-dessous)

### Template pour ajout manuel:

```json
{
  "id": "manual_1234567890",
  "source": "Leboncoin",
  "title": "Nissan Pathfinder 2.5 dCi 174 SE",
  "price": 3900,
  "year": 2006,
  "mileage": 195000,
  "location": "Lyon",
  "url": "https://www.leboncoin.fr/ad/voitures/2792834567.htm",
  "fuel": "Diesel",
  "transmission": "Manuelle",
  "score": "excellente affaire",
  "scoreValue": 80,
  "pros": ["Prix attractif", "Moteur fiable", "7 places"],
  "cons": ["Kilométrage élevé"],
  "notes": "Ajouté manuellement"
}
```

---

## 🌐 URLs de recherche (pour trouver des annonces)

| Site | Lien de recherche |
|------|-------------------|
| **Leboncoin** | https://www.leboncoin.fr/recherche?category=2&text=pathfinder&price-max=5000&sort=price |
| **La Centrale** | https://www.lacentrale.fr/listing?makesModelsCommercialNames=NISSAN%3APATHFINDER&priceMax=5000 |
| **ParuVendu** | https://www.paru-vendu.fr/voiture-occasion/nissan/pathfinder/ |
| **Ouest France** | https://www.ouestfrance-auto.com/voiture-occasion/nissan/pathfinder/ |
| **eBay** | https://www.ebay.fr/sch/i.html?_nkw=nissan+pathfinder&_udhi=5000 |

---

## 📈 Suivi

Chaque extraction est sauvegardée dans:
- `listings.json` - Base de données principale
- `manual-extractions.json` - Backup des extractions manuelles

---

**Prochaine étape:** 
1. Ouvrir [Leboncoin](https://www.leboncoin.fr/recherche?category=2&text=pathfinder&price-max=5000&sort=price)
2. Trouver une annonce intéressante
3. Copier l'URL
4. Exécuter: `node extract-url.js "URL"`
