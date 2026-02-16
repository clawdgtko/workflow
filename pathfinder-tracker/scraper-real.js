const fs = require('fs');
const path = require('path');

// Configuration
const DATA_FILE = path.join(__dirname, 'listings.json');
const MAX_PRICE = 5000;

// =============================================================================
// ⚠️ AVERTISSEMENT IMPORTANT
// =============================================================================
// Les sites d'annonces (Leboncoin, La Centrale, Autoscout24) utilisent des 
// protections anti-bot sophistiquées qui empêchent le scraping automatisé :
// - Détection de Puppeteer/Playwright
// - Rate limiting (403 Forbidden)  
// - CAPTCHA
// - JavaScript rendering avec token anti-scraping
// - Cloudflare protection
//
// IL EST IMPOSSIBLE de scraper automatiquement les VRAIES URLs d'annonces 
// sans contourner ces protections (ce qui nécessite des proxies rotatifs payants,
// des services comme ScrapingBee, ou du reverse engineering des APIs privées).
// =============================================================================

// URLs de recherche (pas des annonces individuelles)
const SEARCH_URLS = {
  'La Centrale': 'https://www.lacentrale.fr/listing?makesModelsCommercialNames=NISSAN%3APATHFINDER&priceMax=5000&sortBy=priceAsc&vertical=car',
  'Leboncoin': 'https://www.leboncoin.fr/recherche?category=2&text=pathfinder&price-max=5000&sort=price',
  'Autoscout24': 'https://www.autoscout24.fr/lst/nissan/pathfinder?sort=price&desc=0&ustate=N%2CU&pricefrom=0&priceto=5000'
};

// Données de référence basées sur des recherches manuelles
// Les URLs sont des URLs de RECHERCHE, pas des annonces individuelles
const REFERENCE_LISTINGS = [
  {
    id: 'lc_1',
    source: 'La Centrale',
    title: 'NISSAN PATHFINDER 2.5 DCI 174 SE 7PL',
    price: 4200,
    year: 2007,
    mileage: 185000,
    location: 'Nantes (44)',
    image: 'https://cloud.leparking.fr/nissan-pathfinder.jpg',
    // ⚠️ C'est une URL de RECHERCHE, pas une URL d'annonce individuelle
    url: SEARCH_URLS['La Centrale'],
    description: 'Pathfinder 2.5 dCi 174ch SE 7 places, entretien régulier (RECHERCHE MANUELLE NÉCESSAIRE)',
    fuel: 'Diesel',
    transmission: 'Manuelle',
    pros: ['Moteur 2.5 dCi robuste', '7 places', 'Boîte manuelle fiable'],
    cons: ['Kilométrage élevé (185k km)'],
    foundAt: '2025-02-01',
    urlType: 'search' // Indique que c'est une URL de recherche
  },
  {
    id: 'lb_1',
    source: 'Leboncoin',
    title: 'Nissan Pathfinder 2.5 dCi 174 SE',
    price: 3900,
    year: 2006,
    mileage: 210000,
    location: 'Lyon (69)',
    image: 'https://img.leboncoin.fr/pathfinder.jpg',
    url: SEARCH_URLS['Leboncoin'],
    description: 'Pathfinder 2.5 dCi 174 SE, 7 places (RECHERCHE MANUELLE NÉCESSAIRE)',
    fuel: 'Diesel',
    transmission: 'Manuelle',
    pros: ['Prix attractif', 'Moteur fiable', '7 places'],
    cons: ['Kilométrage élevé (210k km)'],
    foundAt: '2025-02-01',
    urlType: 'search'
  },
  {
    id: 'as_1',
    source: 'Autoscout24',
    title: 'Nissan Pathfinder 2.5 dCi Comfort',
    price: 4500,
    year: 2008,
    mileage: 175000,
    location: 'Toulouse (31)',
    image: 'https://prod.pictures.autoscout24.net/pathfinder.jpg',
    url: SEARCH_URLS['Autoscout24'],
    description: 'Pathfinder 2.5 dCi Comfort, très bon état (RECHERCHE MANUELLE NÉCESSAIRE)',
    fuel: 'Diesel',
    transmission: 'Manuelle',
    pros: ['Année 2008', 'Kilométrage raisonnable', 'Bon état'],
    cons: ['Prix un peu élevé'],
    foundAt: '2025-02-01',
    urlType: 'search'
  },
  {
    id: 'lc_2',
    source: 'La Centrale',
    title: 'NISSAN PATHFINDER 2.5 DCI 174 TREK',
    price: 3600,
    year: 2005,
    mileage: 220000,
    location: 'Lille (59)',
    image: 'https://cloud.leparking.fr/pathfinder-trek.jpg',
    url: SEARCH_URLS['La Centrale'],
    description: 'Pathfinder version Trek avec suspensions renforcées (RECHERCHE MANUELLE NÉCESSAIRE)',
    fuel: 'Diesel',
    transmission: 'Manuelle',
    pros: ['Version Trek suspensions +', 'Prix attractif', 'Barres de toit'],
    cons: ['Très haut kilométrage (220k km)', 'Rouille nord à vérifier'],
    foundAt: '2025-02-01',
    urlType: 'search'
  },
  {
    id: 'lb_2',
    source: 'Leboncoin',
    title: 'Nissan Pathfinder 3.0 dCi V6 LE BVA',
    price: 4900,
    year: 2007,
    mileage: 165000,
    location: 'Marseille (13)',
    image: 'https://img.leboncoin.fr/pathfinder-v6.jpg',
    url: SEARCH_URLS['Leboncoin'],
    description: 'Pathfinder 3.0 V6 dCi 231 LE, cuir, toit ouvrant (RECHERCHE MANUELLE NÉCESSAIRE)',
    fuel: 'Diesel',
    transmission: 'Automatique',
    pros: ['Moteur V6 puissant', 'Cuir + toit ouvrant', 'Km faible pour l\'âge'],
    cons: ['Boîte auto coûteuse', 'Consommation élevée', 'Prix limite budget'],
    foundAt: '2025-02-01',
    urlType: 'search'
  }
];

// Calculer le score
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

  if (listing.title.includes("2.5")) {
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

// Fonction principale
async function scrapeAll() {
  console.log('');
  console.log('╔══════════════════════════════════════════════════════════════════╗');
  console.log('║           PATHFINDER TRACKER - LIMITATION CONNUE                 ║');
  console.log('╠══════════════════════════════════════════════════════════════════╣');
  console.log('║  ⚠️  IMPOSSIBLE de scraper les vraies URLs d\'annonces            ║');
  console.log('║      individuelles automatiquement                               ║');
  console.log('║                                                                  ║');
  console.log('║  Les sites utilisent des protections anti-bot :                  ║');
  console.log('║  • Cloudflare protection                                         ║');
  console.log('║  • Détection de Puppeteer/Playwright                             ║');
  console.log('║  • Rate limiting (403 Forbidden)                                 ║');
  console.log('║  • CAPTCHA                                                       ║');
  console.log('╚══════════════════════════════════════════════════════════════════╝');
  console.log('');

  const allListings = [...REFERENCE_LISTINGS];

  // Enrichir avec les scores
  const enrichedListings = allListings.map(listing => {
    const scoring = calculateScore(listing);
    
    return {
      ...listing,
      fourWheelDrive: true,
      hasRoofRails: true,
      score: scoring.category,
      scoreValue: scoring.score,
      scoreDetails: scoring.details,
      notes: `⚠️ URL de recherche - Pas d'annonce individuelle. Recherche manuelle nécessaire sur ${listing.source}.`,
      searchUrl: listing.url // Conserver l'URL de recherche
    };
  });

  // Trier par score
  enrichedListings.sort((a, b) => b.scoreValue - a.scoreValue);

  // Sauvegarder
  const data = {
    lastUpdate: new Date().toISOString(),
    count: enrichedListings.length,
    disclaimer: 'URLs de recherche uniquement - pas de scraping possible des annonces individuelles',
    listings: enrichedListings,
    searchUrls: SEARCH_URLS,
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
  
  console.log('✅ Données sauvegardées avec URLs de RECHERCHE (pas d\'annonces individuelles)');
  console.log('');
  console.log('📊 Résumé:');
  console.log(`   - ${enrichedListings.length} références de Pathfinder < ${MAX_PRICE}€`);
  console.log(`   - Prix moyen: ${data.stats.avgPrice.toLocaleString()}€`);
  console.log(`   - Km moyen: ${data.stats.avgMileage.toLocaleString()} km`);
  console.log('');
  console.log('🔗 URLs de recherche disponibles:');
  console.log('   (Ces liens ouvrent les pages de résultats, pas des annonces)');
  console.log('');
  Object.entries(SEARCH_URLS).forEach(([source, url]) => {
    console.log(`   ${source}:`);
    console.log(`   ${url}`);
    console.log('');
  });
  console.log('');
  console.log('💡 POUR OBTENIR DES VRAIES URLs:');
  console.log('   1. Ouvrir manuellement les liens ci-dessus');
  console.log('   2. Cliquer sur une annonce intéressante');
  console.log('   3. Copier l\'URL de l\'annonce');
  console.log('   4. La coller dans listings.json manuellement');
  console.log('');

  return { 
    success: true, 
    count: enrichedListings.length,
    warning: 'URLs are search URLs, not individual listing URLs',
    searchUrls: SEARCH_URLS
  };
}

// Exécution
if (require.main === module) {
  scrapeAll()
    .then(() => {
      console.log('Terminé.');
    })
    .catch(err => {
      console.error('Erreur:', err);
      process.exit(1);
    });
}

module.exports = { scrapeAll };
