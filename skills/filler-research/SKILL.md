# Filler Research Agent

Skill pour rechercher et générer des guides de fillers pour Filler Tracker.

## Utilisation

### Lancer une recherche

```bash
# Recherche manuelle avec template
node scripts/filler-research.js "nom de la série" [saison] [episodes]

# Générer un rapport de recherche
node scripts/auto-research.js "nom de la série" [saison]
```

### Exemples

```bash
# Naruto saison 1 (100 épisodes)
node scripts/filler-research.js "naruto" 1 100

# One Piece saison 1
node scripts/filler-research.js "one piece" 1 61

# Bleach saison 2
node scripts/auto-research.js "bleach" 2
```

### Convertir CSV en JavaScript

```bash
node scripts/csv-to-js.js data/guides/naruto-s1.csv
```

## Workflow complet

1. **Créer la recherche**:
   ```bash
   node scripts/filler-research.js "attack on titan" 1 25
   ```

2. **Ouvrir le fichier .md** généré dans `data/guides/`

3. **Visiter les sites listés**:
   - animefillerlist.com
   - reddit.com/r/anime
   - fillerlist.com

4. **Remplir le CSV** avec les données trouvées

5. **Convertir en JS**:
   ```bash
   node scripts/csv-to-js.js data/guides/mon-fichier.csv
   ```

6. **Copier-coller** dans `SHOWS_DB` dans `worker.js`

7. **Déployer**:
   ```bash
   wrangler deploy
   ```

## Structure des données

### Format CSV
```csv
episode,title,type,note,source
1,Pilote,must-watch,Introduction,animefillerlist
2,Suite,must-watch,Essentiel,
3,Filler,skip,À éviter,
```

### Types valides
- `must-watch`: Canon essentiel
- `important`: Développement personnage
- `optional`: Filler acceptable
- `skip`: Filler à éviter

## Fichiers

- `scripts/filler-research.js`: Recherche manuelle
- `scripts/auto-research.js`: Recherche auto (rapport)
- `scripts/csv-to-js.js`: Conversion CSV → JS
- `data/guides/`: Dossier de sortie

## Exemple: Naruto S1 déjà créé

Le fichier `data/guides/naruto-s1.csv` contient déjà les 100 épisodes de Naruto S1 avec leurs classifications.

Pour l'intégrer:
```bash
node scripts/csv-to-js.js data/guides/naruto-s1.csv
```

Puis copier-coller la sortie dans `SHOWS_DB['naruto'].guides.fr.s1`.
