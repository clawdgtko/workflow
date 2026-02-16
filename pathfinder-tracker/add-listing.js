#!/usr/bin/env node
/**
 * Utilitaire pour ajouter manuellement une URL d'annonce réelle
 * Usage: node add-listing.js --url="https://www.lacentrale.fr/auto-occasion-annonce-12345.html" --source="La Centrale"
 */

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'listings.json');

function showHelp() {
  console.log(`
Usage: node add-listing.js [options]

Options:
  --url=<url>        URL de l'annonce (obligatoire)
  --source=<source>  Source: "La Centrale", "Leboncoin", "Autoscout24" (obligatoire)
  --price=<prix>     Prix en euros (optionnel)
  --year=<annee>     Année (optionnel)
  --mileage=<km>     Kilométrage (optionnel)
  --title=<titre>    Titre de l'annonce (optionnel)
  --location=<ville> Localisation (optionnel)
  
Exemple:
  node add-listing.js \\
    --url="https://www.lacentrale.fr/auto-occasion-annonce-12345.html" \\
    --source="La Centrale" \\
    --price=4200 \\
    --year=2007 \\
    --mileage=185000 \\
    --title="NISSAN PATHFINDER 2.5 DCI 174 SE"
`);
}

function parseArgs() {
  const args = {};
  process.argv.slice(2).forEach(arg => {
    const match = arg.match(/^--(.+?)=(.+)$/);
    if (match) {
      args[match[1]] = match[2];
    }
  });
  return args;
}

function calculateScore(listing) {
  let score = 50;
  const details = [];

  if (listing.mileage < 150000) {
    score += 15;
    details.push("Kilométrage faible (+15)");
  } else if (listing.mileage < 200000) {
    score += 5;
    details.push("Kilométrage moyen (+5)");
  } else if (listing.mileage > 250000) {
    score -= 15;
    details.push("Kilométrage élevé (-15)");
  }

  if (listing.price < 4000) {
    score += 10;
    details.push("Prix attractif (+10)");
  } else if (listing.price > 4800) {
    score -= 5;
    details.push("Prix limite budget (-5)");
  }

  if (listing.title && listing.title.includes("2.5")) {
    score += 10;
    details.push("Moteur 2.5 dCi fiable (+10)");
  }

  if (listing.transmission === "Automatique") {
    score -= 10;
    details.push("Boîte auto = risque coûteux (-10)");
  }

  score += 5;
  details.push("Barres de toit prêtes (+5)");

  if (listing.year >= 2008) {
    score += 5;
    details.push("Année récente (+5)");
  }

  let category;
  if (score >= 80) category = "excellente affaire";
  else if (score >= 65) category = "bonne affaire";
  else if (score >= 45) category = "à négocier";
  else category = "éviter";

  return { score: Math.max(0, Math.min(100, score)), category, details };
}

function addListing(args) {
  if (!args.url || !args.source) {
    console.log('❌ Erreur: --url et --source sont obligatoires\n');
    showHelp();
    process.exit(1);
  }

  // Valider la source
  const validSources = ['La Centrale', 'Leboncoin', 'Autoscout24'];
  if (!validSources.includes(args.source)) {
    console.log(`❌ Erreur: source doit être l'une de: ${validSources.join(', ')}`);
    process.exit(1);
  }

  // Lire le fichier existant
  let data;
  try {
    data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) {
    data = { lastUpdate: new Date().toISOString(), listings: [] };
  }

  // Générer un ID unique
  const id = `${args.source.toLowerCase().replace(/\s/g, '')}_manual_${Date.now()}`;

  // Créer la nouvelle annonce
  const price = parseInt(args.price) || 0;
  const year = parseInt(args.year) || 0;
  const mileage = parseInt(args.mileage) || 0;

  const newListing = {
    id,
    source: args.source,
    title: args.title || 'Nissan Pathfinder',
    price,
    year,
    mileage,
    location: args.location || 'France',
    image: '', // Tu peux ajouter manuellement l'URL de l'image
    url: args.url, // ✅ VRAIE URL D'ANNONCE
    description: args.title || 'Annonce ajoutée manuellement',
    fuel: 'Diesel',
    transmission: args.title && args.title.toLowerCase().includes('auto') ? 'Automatique' : 'Manuelle',
    fourWheelDrive: true,
    hasRoofRails: true,
    pros: [],
    cons: [],
    urlType: 'individual', // ✅ Indique que c'est une URL individuelle
    addedAt: new Date().toISOString()
  };

  // Calculer le score
  const scoring = calculateScore(newListing);
  newListing.score = scoring.category;
  newListing.scoreValue = scoring.score;
  newListing.scoreDetails = scoring.details;
  newListing.notes = `✅ URL individuelle ajoutée manuellement le ${new Date().toLocaleDateString('fr-FR')}`;

  // Ajouter à la liste
  data.listings.push(newListing);
  data.lastUpdate = new Date().toISOString();
  data.count = data.listings.length;

  // Recalculer les stats
  data.stats = {
    excellent: data.listings.filter(l => l.score === "excellente affaire").length,
    good: data.listings.filter(l => l.score === "bonne affaire").length,
    negotiable: data.listings.filter(l => l.score === "à négocier").length,
    avoid: data.listings.filter(l => l.score === "éviter").length,
    avgPrice: Math.round(data.listings.reduce((a, l) => a + l.price, 0) / data.listings.length) || 0,
    avgMileage: Math.round(data.listings.reduce((a, l) => a + l.mileage, 0) / data.listings.length) || 0
  };

  // Sauvegarder
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

  console.log('');
  console.log('✅ Annonce ajoutée avec succès !');
  console.log('');
  console.log('Détails:');
  console.log(`  ID: ${id}`);
  console.log(`  Source: ${args.source}`);
  console.log(`  URL: ${args.url}`);
  console.log(`  Prix: ${price.toLocaleString()}€`);
  console.log(`  Année: ${year}`);
  console.log(`  Km: ${mileage.toLocaleString()} km`);
  console.log(`  Score: ${scoring.score}/100 (${scoring.category})`);
  console.log('');
  console.log(`Total: ${data.listings.length} annonces dans listings.json`);
  console.log('');
  console.log('💡 N\'oublie pas de relancer node build.js pour mettre à jour le HTML');
}

const args = parseArgs();

if (args.help || process.argv.includes('-h') || process.argv.includes('--help')) {
  showHelp();
  process.exit(0);
}

addListing(args);
