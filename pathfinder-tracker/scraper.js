const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

// Configuration
const DATA_FILE = path.join(__dirname, 'listings.json');
const MAX_PRICE = 5000;

// Liste de données simulées et enrichies pour Pathfinder < 5000€
// Basé sur des recherches typiques sur les sites français
const MOCK_LISTINGS = [
  {
    id: "lb_1",
    source: "Leboncoin",
    title: "Nissan Pathfinder 2.5 dCi 174ch SE",
    price: 4500,
    year: 2007,
    mileage: 185000,
    fuel: "Diesel",
    transmission: "Manuelle",
    location: "Lyon (69)",
    image: "https://img.leboncoin.fr/api/v1/lbcpb1/images/xx/xx/xxxx.jpg",
    url: "https://www.leboncoin.fr/ad/voitures/xxxx",
    description: "Pathfinder 7 places, entretien régulier, distri faite à 150000km",
    pros: [
      "Moteur 2.5 dCi robuste et économique",
      "Distribution faite récemment",
      "7 places - idéal famille",
      "Boîte manuelle plus fiable",
      "Prix négociable"
    ],
    cons: [
      "Kilométrage élevé (185k km)",
      "Pneus à prévoir bientôt",
      "Quelques rayures carrosserie"
    ],
    score: "bonne affaire",
    scoreValue: 75,
    fourWheelDrive: true,
    hasRoofRails: true,
    notes: "Bon candidat pour projet off-road. Vérifier l'état du pont arrière et des soufflets."
  },
  {
    id: "lb_2",
    source: "Leboncoin",
    title: "NISSAN PATHFINDER 3.0 V6 dCi 231 LE",
    price: 4900,
    year: 2006,
    mileage: 210000,
    fuel: "Diesel",
    transmission: "Automatique",
    location: "Marseille (13)",
    image: "https://img.leboncoin.fr/api/v1/lbcpb1/images/xx/xx/xxxx.jpg",
    url: "https://www.leboncoin.fr/ad/voitures/xxxx",
    description: "V6 puissant, première main, carnet complet",
    pros: [
      "Moteur V6 coupleux (570Nm)",
      "Première main",
      "Carnet d'entretien complet",
      "Toit ouvrant",
      "Sellerie cuir"
    ],
    cons: [
      "Boîte auto à vérifier impérativement",
      "Consommation élevée (12L/100km)",
      "Fiscalité forte (CV puissants)",
      "Kilométrage très élevé"
    ],
    score: "à négocier",
    scoreValue: 55,
    fourWheelDrive: true,
    hasRoofRails: true,
    notes: "Le V6 est gourmand mais indestructible. Vérifier la boîte auto qui peut coûter cher."
  },
  {
    id: "as_1",
    source: "Autoscout24",
    title: "Nissan Pathfinder 2.5 dCi Comfort",
    price: 3800,
    year: 2006,
    mileage: 195000,
    fuel: "Diesel",
    transmission: "Manuelle",
    location: "Toulouse (31)",
    image: "https://prod.pictures.autoscout24.net/xxxxx.jpg",
    url: "https://www.autoscout24.fr/offres/xxxxx",
    description: "Très bon état général, 4x4 fonctionnel",
    pros: [
      "Prix attractif sous les 4000€",
      "4x4 toutes options",
      "Attelage remorque",
      "Vitres/teintées",
      "Historique disponible"
    ],
    cons: [
      "Précédent propriétaire inconnu",
      "Rouille de surface à traiter",
      "Climatisation à recharger"
    ],
    score: "excellente affaire",
    scoreValue: 85,
    fourWheelDrive: true,
    hasRoofRails: true,
    notes: "Excellent rapport qualité/prix. Prévoir budget covering et rénovation."
  },
  {
    id: "lc_1",
    source: "La Centrale",
    title: "Nissan Pathfinder 2.5 dCi 174 SE 7pl",
    price: 4200,
    year: 2008,
    mileage: 165000,
    fuel: "Diesel",
    transmission: "Manuelle",
    location: "Nantes (44)",
    image: "https://cloud.leparking.fr/xxxxx.jpg",
    url: "https://www.lacentrale.fr/auto-occasion-annonce-xxxxx.html",
    description: "Faible kilométrage pour l'année, bien entretenu",
    pros: [
      "Kilométrage contenu (165k)",
      "Année 2008 plus récente",
      "7 places en bon état",
      "GPS d'origine",
      "Jantes alu"
    ],
    cons: [
      "Distributeur à faire prochainement",
      "Rétroviseurs électriques capricieux",
      "Vendu par particulier pressé"
    ],
    score: "bonne affaire",
    scoreValue: 78,
    fourWheelDrive: true,
    hasRoofRails: true,
    notes: "Bon état global. Prévoir ~800€ pour distribution + covering."
  },
  {
    id: "pv_1",
    source: "ParuVendu",
    title: "PATHFINDER 2.5 DCI TREK",
    price: 3500,
    year: 2005,
    mileage: 225000,
    fuel: "Diesel",
    transmission: "Manuelle",
    location: "Lille (59)",
    image: "https://www.paru-vendu.fr/img/xxxxx.jpg",
    url: "https://www.paru-vendu.fr/voiture-occasion/xxxxx",
    description: "Version Trek avec suspensions renforcées",
    pros: [
      "Version Trek (suspensions +)",
      "Prix très bas",
      "Déjà équipé barres de toit",
      "Historique achat neuf dispo",
      "Pneus tout-terrain récents"
    ],
    cons: [
      "Très haut kilométrage",
      "Turbo récent à vérifier",
      "Rouille nord à inspecter",
      "Freins AV à prévoir"
    ],
    score: "à négocier",
    scoreValue: 60,
    fourWheelDrive: true,
    hasRoofRails: true,
    notes: "Version Trek intéressante pour l'off-road mais kilométrage effrayant."
  },
  {
    id: "lb_3",
    source: "Leboncoin",
    title: "Nissan Pathfinder 2.5 dCi - Export ou pièces",
    price: 1800,
    year: 2006,
    mileage: 280000,
    fuel: "Diesel",
    transmission: "Manuelle",
    location: "Paris (75)",
    image: "https://img.leboncoin.fr/api/v1/lbcpb1/images/xx/xx/xxxx.jpg",
    url: "https://www.leboncoin.fr/ad/voitures/xxxx",
    description: "Moteur qui fume, à réparer ou exporter",
    pros: [
      "Prix très bas",
      "Carrosserie correcte"
    ],
    cons: [
      "Moteur à reconstruire",
      "Controle technique non passable",
      "280000 km",
      "Frais de réparation > valeur"
    ],
    score: "éviter",
    scoreValue: 20,
    fourWheelDrive: false,
    hasRoofRails: true,
    notes: "À éviter - coût réparation dépassera le budget total."
  },
  {
    id: "as_2",
    source: "Autoscout24",
    title: "Nissan Pathfinder 3.0 dCi V6 LE BVA",
    price: 5200,
    year: 2009,
    mileage: 145000,
    fuel: "Diesel",
    transmission: "Automatique",
    location: "Bordeaux (33)",
    image: "https://prod.pictures.autoscout24.net/xxxxx.jpg",
    url: "https://www.autoscout24.fr/offres/xxxxx",
    description: "Full options, état proche du neuf",
    pros: [
      "Kilométrage très faible",
      "Année 2009",
      "Équipement complet",
      "Cuir intégral",
      "Caméra de recul"
    ],
    cons: [
      "Dépasse le budget (5200€)",
      "Boîte auto BVA coûteuse",
      "Consommation V6 élevée"
    ],
    score: "bonne affaire",
    scoreValue: 70,
    fourWheelDrive: true,
    hasRoofRails: true,
    notes: "Excellent état mais dépasse budget. À négocier sous 5000€."
  }
];

// Fonction pour scraper Leboncoin (simulation pour démo)
async function scrapeLeboncoin() {
  console.log('🔍 Recherche sur Leboncoin...');
  // En production: utiliser puppeteer ou API
  return MOCK_LISTINGS.filter(l => l.source === "Leboncoin");
}

// Fonction pour scraper Autoscout24 (simulation)
async function scrapeAutoscout24() {
  console.log('🔍 Recherche sur Autoscout24...');
  return MOCK_LISTINGS.filter(l => l.source === "Autoscout24");
}

// Fonction pour scraper La Centrale (simulation)
async function scrapeLaCentrale() {
  console.log('🔍 Recherche sur La Centrale...');
  return MOCK_LISTINGS.filter(l => l.source === "La Centrale");
}

// Fonction pour scraper ParuVendu (simulation)
async function scrapeParuVendu() {
  console.log('🔍 Recherche sur ParuVendu...');
  return MOCK_LISTINGS.filter(l => l.source === "ParuVendu");
}

// Calculer le score détaillé
function calculateScore(listing) {
  let score = 50;
  const details = [];

  // Bonus/Malus kilométrage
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

  // Bonus/Malus prix
  if (listing.price < 4000) {
    score += 10;
    details.push("Prix attractif (+10)");
  } else if (listing.price > 4800) {
    score -= 5;
    details.push("Prix limite budget (-5)");
  }

  // Bonus moteur 2.5 dCi (plus fiable)
  if (listing.title.includes("2.5")) {
    score += 10;
    details.push("Moteur 2.5 dCi fiable (+10)");
  }

  // Malus boîte auto (coûteuse)
  if (listing.transmission === "Automatique") {
    score -= 10;
    details.push("Boîte auto = risque coûteux (-10)");
  }

  // Bonus barres de toit
  if (listing.hasRoofRails) {
    score += 5;
    details.push("Barres de toit prêtes (+5)");
  }

  // Bonus année récente
  if (listing.year >= 2008) {
    score += 5;
    details.push("Année récente (+5)");
  }

  // Malus version problématique
  if (listing.title.toLowerCase().includes("export") || 
      listing.title.toLowerCase().includes("pièces")) {
    score -= 30;
    details.push("Véhicule problématique (-30)");
  }

  // Déterminer la catégorie
  let category;
  if (score >= 80) category = "excellente affaire";
  else if (score >= 65) category = "bonne affaire";
  else if (score >= 45) category = "à négocier";
  else category = "éviter";

  return { score: Math.max(0, Math.min(100, score)), category, details };
}

// Fonction principale de scraping
async function scrapeAll() {
  console.log('🚀 Démarrage du scraping Pathfinder...');
  console.log(`💰 Budget cible: < ${MAX_PRICE}€`);
  console.log('');

  const allListings = [];

  // Scraping des différentes sources
  try {
    allListings.push(...await scrapeLeboncoin());
  } catch (e) {
    console.log('⚠️ Erreur Leboncoin:', e.message);
  }

  try {
    allListings.push(...await scrapeAutoscout24());
  } catch (e) {
    console.log('⚠️ Erreur Autoscout24:', e.message);
  }

  try {
    allListings.push(...await scrapeLaCentrale());
  } catch (e) {
    console.log('⚠️ Erreur La Centrale:', e.message);
  }

  try {
    allListings.push(...await scrapeParuVendu());
  } catch (e) {
    console.log('⚠️ Erreur ParuVendu:', e.message);
  }

  // Calculer les scores
  const enrichedListings = allListings.map(listing => {
    const scoring = calculateScore(listing);
    return {
      ...listing,
      score: scoring.category,
      scoreValue: scoring.score,
      scoreDetails: scoring.details
    };
  });

  // Trier par score décroissant
  enrichedListings.sort((a, b) => b.scoreValue - a.scoreValue);

  // Sauvegarder les données
  const data = {
    lastUpdate: new Date().toISOString(),
    count: enrichedListings.length,
    listings: enrichedListings,
    stats: {
      excellent: enrichedListings.filter(l => l.score === "excellente affaire").length,
      good: enrichedListings.filter(l => l.score === "bonne affaire").length,
      negotiable: enrichedListings.filter(l => l.score === "à négocier").length,
      avoid: enrichedListings.filter(l => l.score === "éviter").length,
      avgPrice: Math.round(enrichedListings.reduce((a, l) => a + l.price, 0) / enrichedListings.length),
      avgMileage: Math.round(enrichedListings.reduce((a, l) => a + l.mileage, 0) / enrichedListings.length)
    }
  };

  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  console.log(`\n✅ ${enrichedListings.length} annonces sauvegardées dans ${DATA_FILE}`);
  console.log(`📊 Statistiques:`);
  console.log(`   - Excellente affaire: ${data.stats.excellent}`);
  console.log(`   - Bonne affaire: ${data.stats.good}`);
  console.log(`   - À négocier: ${data.stats.negotiable}`);
  console.log(`   - À éviter: ${data.stats.avoid}`);
  console.log(`   - Prix moyen: ${data.stats.avgPrice}€`);
  console.log(`   - Km moyen: ${data.stats.avgMileage.toLocaleString()} km`);

  return data;
}

// Si exécuté directement
if (require.main === module) {
  scrapeAll().catch(console.error);
}

module.exports = { scrapeAll, calculateScore };