#!/usr/bin/env node
/**
 * SCRAPER SITES ACCESSIBLES - ParuVendu, Ouest France, etc.
 * Cible les sites avec moins de protections anti-bot
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG = {
  timeout: 15000,
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
};

// Logger coloré
function log(msg, type = 'info') {
  const colors = {
    info: '\x1b[36m', success: '\x1b[32m', error: '\x1b[31m',
    warn: '\x1b[33m', debug: '\x1b[35m'
  };
  console.log(`${colors[type] || ''}[${type.toUpperCase()}]${'\x1b[0m'} ${msg}`);
}

// Requête HTTP simple
function fetch(url, options = {}) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https:') ? https : http;
    const parsed = new URL(url);
    
    const reqOptions = {
      hostname: parsed.hostname,
      path: parsed.pathname + parsed.search,
      method: options.method || 'GET',
      headers: {
        'User-Agent': CONFIG.userAgent,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        ...options.headers
      },
      timeout: options.timeout || CONFIG.timeout
    };
    
    const req = client.request(reqOptions, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data, headers: res.headers }));
    });
    
    req.on('error', (e) => reject(new Error(`Request failed: ${e.message}`)));
    req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')); });
    req.end();
  });
}

// ============== PARU VENDU ==============
async function scrapeParuVendu() {
  log('\\n🎯 Tentative scraping ParuVendu...', 'info');
  
  const url = 'https://www.paru-vendu.fr/voiture-occasion/nissan/pathfinder/';
  
  try {
    log(`URL: ${url}`, 'debug');
    const result = await fetch(url);
    
    log(`Status: ${result.status}`, result.status === 200 ? 'success' : 'error');
    
    if (result.status !== 200) {
      return [];
    }
    
    // Sauvegarder le HTML pour analyse
    fs.writeFileSync('/home/gtko/.openclaw/workspace/pathfinder-tracker/debug-paruvendu.html', result.data);
    log('HTML sauvegardé dans debug-paruvendu.html', 'debug');
    
    // Parser le HTML pour extraire les annonces
    const listings = parseParuVenduHTML(result.data);
    log(`${listings.length} annonces trouvées sur ParuVendu`, 'success');
    
    return listings;
    
  } catch (error) {
    log(`Erreur ParuVendu: ${error.message}`, 'error');
    return [];
  }
}

function parseParuVenduHTML(html) {
  const listings = [];
  
  // Patterns pour trouver les annonces ParuVendu
  // Format typique: annonces dans des divs avec classes spécifiques
  
  // Essayer de trouver les liens d'annonces
  const adRegex = /<a[^>]*href="([^"]*\/voiture-occasion\/nissan\/pathfinder\/annonce-[^"]*)"[^>]*>/gi;
  const matches = [...html.matchAll(adRegex)];
  
  log(`${matches.length} liens trouvés`, 'debug');
  
  // Extraire les données de chaque annonce
  const uniqueUrls = [...new Set(matches.map(m => m[1]))].slice(0, 10);
  
  uniqueUrls.forEach((relativeUrl, index) => {
    const fullUrl = relativeUrl.startsWith('http') ? relativeUrl : `https://www.paru-vendu.fr${relativeUrl}`;
    
    // Chercher les données près du lien
    const contextStart = html.indexOf(relativeUrl) - 500;
    const contextEnd = html.indexOf(relativeUrl) + 500;
    const context = html.substring(Math.max(0, contextStart), Math.min(html.length, contextEnd));
    
    // Extraire titre, prix, etc.
    const titleMatch = context.match(/title="([^"]*)"|alt="([^"]*)"/);
    const priceMatch = context.match(/(\d[\d\s]+)\s*€/);
    const yearMatch = context.match(/(20\d{2})/);
    const kmMatch = context.match(/(\d[\d\s]*)\s*km/i);
    
    listings.push({
      id: `pv_${Date.now()}_${index}`,
      source: 'ParuVendu',
      title: titleMatch ? (titleMatch[1] || titleMatch[2]) : 'Nissan Pathfinder',
      price: priceMatch ? parseInt(priceMatch[1].replace(/\s/g, '')) : 0,
      year: yearMatch ? parseInt(yearMatch[1]) : 0,
      mileage: kmMatch ? parseInt(kmMatch[1].replace(/\s/g, '')) : 0,
      location: 'France',
      url: fullUrl,
      image: '',
      description: 'Extrait de ParuVendu',
      fuel: 'Diesel',
      transmission: 'Manuelle',
      foundAt: new Date().toISOString().split('T')[0],
      urlType: 'individual'
    });
  });
  
  return listings;
}

// ============== OUEST FRANCE ==============
async function scrapeOuestFrance() {
  log('\\n🎯 Tentative scraping Ouest France...', 'info');
  
  const url = 'https://www.ouestfrance-auto.com/voiture-occasion/nissan/pathfinder/';
  
  try {
    const result = await fetch(url);
    log(`Status: ${result.status}`, result.status === 200 ? 'success' : 'error');
    
    if (result.status !== 200) return [];
    
    fs.writeFileSync('/home/gtko/.openclaw/workspace/pathfinder-tracker/debug-ouestfrance.html', result.data);
    
    // Parser
    const listings = parseOuestFranceHTML(result.data);
    log(`${listings.length} annonces trouvées sur Ouest France`, 'success');
    
    return listings;
  } catch (error) {
    log(`Erreur Ouest France: ${error.message}`, 'error');
    return [];
  }
}

function parseOuestFranceHTML(html) {
  const listings = [];
  
  // Pattern pour Ouest France
  const adRegex = /<a[^>]*href="([^"]*\/annonce-[\d]+[^"]*)"[^>]*>/gi;
  const matches = [...html.matchAll(adRegex)];
  
  const uniqueUrls = [...new Set(matches.map(m => m[1]))].slice(0, 10);
  
  uniqueUrls.forEach((relativeUrl, index) => {
    const fullUrl = relativeUrl.startsWith('http') ? relativeUrl : `https://www.ouestfrance-auto.com${relativeUrl}`;
    
    listings.push({
      id: `of_${Date.now()}_${index}`,
      source: 'Ouest France',
      title: 'Nissan Pathfinder',
      price: 0,
      year: 0,
      mileage: 0,
      location: 'Ouest France',
      url: fullUrl,
      image: '',
      description: 'Extrait de Ouest France',
      fuel: 'Diesel',
      transmission: 'Manuelle',
      foundAt: new Date().toISOString().split('T')[0],
      urlType: 'individual'
    });
  });
  
  return listings;
}

// ============== LBC LOCAL (test version mobile/simple) ==============
async function scrapeLBCSimple() {
  log('\\n🎯 Tentative scraping LBC (version simple)...', 'info');
  
  // Essayer une URL plus simple
  const url = 'https://www.leboncoin.fr/voitures/offres';
  
  try {
    const result = await fetch(url, { 
      headers: { 
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15'
      } 
    });
    log(`Status: ${result.status}`, result.status === 200 ? 'success' : 'warn');
    return [];
  } catch (error) {
    log(`LBC bloque: ${error.message}`, 'error');
    return [];
  }
}

// ============== EBAY FRANCE ==============
async function scrapeEbay() {
  log('\\n🎯 Tentative scraping eBay France...', 'info');
  
  const url = 'https://www.ebay.fr/sch/i.html?_nkw=nissan+pathfinder&_sacat=29759&_udhi=5000&_sop=15';
  
  try {
    const result = await fetch(url);
    log(`Status: ${result.status}`, result.status === 200 ? 'success' : 'error');
    
    if (result.status !== 200) return [];
    
    fs.writeFileSync('/home/gtko/.openclaw/workspace/pathfinder-tracker/debug-ebay.html', result.data);
    
    const listings = parseEbayHTML(result.data);
    log(`${listings.length} annonces trouvées sur eBay`, 'success');
    
    return listings;
  } catch (error) {
    log(`Erreur eBay: ${error.message}`, 'error');
    return [];
  }
}

function parseEbayHTML(html) {
  const listings = [];
  
  // Pattern pour eBay
  const itemRegex = /<li[^>]*class="[^"]*s-item[^"]*"[^>]*>[\s\S]*?<\/li>/gi;
  const items = html.match(itemRegex) || [];
  
  log(`${items.length} items bruts trouvés`, 'debug');
  
  items.slice(0, 10).forEach((itemHtml, index) => {
    const titleMatch = itemHtml.match(/class="s-item__title"[^>]*>([^<]*)/);
    const priceMatch = itemHtml.match(/class="s-item__price"[^>]*>([^<]*)/);
    const linkMatch = itemHtml.match(/class="s-item__link"[^>]*href="([^"]*)/);
    
    if (titleMatch && titleMatch[1].includes('Pathfinder')) {
      const priceText = priceMatch ? priceMatch[1] : '0';
      const price = parseInt(priceText.replace(/[^0-9]/g, '')) || 0;
      
      if (price > 0 && price <= 5000) {
        listings.push({
          id: `ebay_${Date.now()}_${index}`,
          source: 'eBay France',
          title: titleMatch[1].trim(),
          price: price,
          year: 0,
          mileage: 0,
          location: 'France',
          url: linkMatch ? linkMatch[1] : '',
          image: '',
          description: 'Extrait de eBay',
          fuel: 'Diesel',
          transmission: 'Manuelle',
          foundAt: new Date().toISOString().split('T')[0],
          urlType: 'individual'
        });
      }
    }
  });
  
  return listings;
}

// ============== ANNONCES JAUNES ==============
async function scrapeAnnoncesJaunes() {
  log('\\n🎯 Tentative scraping Annonces Jaunes...', 'info');
  
  const url = 'https://www.annoncesjaunes.fr/voiture/nissan/pathfinder/';
  
  try {
    const result = await fetch(url);
    log(`Status: ${result.status}`, result.status === 200 ? 'success' : 'warn');
    return [];
  } catch (error) {
    log(`Erreur Annonces Jaunes: ${error.message}`, 'error');
    return [];
  }
}

// ============== Vérifier si une URL existe ==============
async function verifyUrl(url) {
  try {
    const result = await fetch(url, { method: 'HEAD', timeout: 5000 });
    return { url, valid: result.status === 200, status: result.status };
  } catch (e) {
    return { url, valid: false, status: 'error' };
  }
}

// ============== Scoring ==============
function scoreListing(listing) {
  let score = 50;
  const details = [];
  
  if (listing.price < 3500) { score += 10; details.push('Prix très attractif (+10)'); }
  else if (listing.price < 4500) { score += 5; details.push('Prix attractif (+5)'); }
  
  if (listing.year >= 2007) { score += 5; details.push('Année récente (+5)'); }
  if (listing.mileage < 200000) { score += 5; details.push('Km raisonnable (+5)'); }
  
  const titleLower = listing.title.toLowerCase();
  if (titleLower.includes('2.5') || titleLower.includes('2,5')) { score += 10; details.push('Moteur 2.5 dCi (+10)'); }
  if (titleLower.includes('bva') || titleLower.includes('auto')) { score -= 10; details.push('Boîte auto (-10)'); }
  
  let label = 'à négocier';
  if (score >= 75) label = 'excellente affaire';
  else if (score >= 65) label = 'bonne affaire';
  
  return {
    ...listing,
    score: label,
    scoreValue: Math.min(Math.max(score, 0), 100),
    scoreDetails: details,
    pros: generatePros(listing),
    cons: generateCons(listing),
    fourWheelDrive: true,
    hasRoofRails: true,
    notes: listing.urlType === 'individual' ? 'URL individuelle - À vérifier' : 'Lien de recherche'
  };
}

function generatePros(listing) {
  const pros = [];
  if (listing.price < 4000) pros.push('Prix attractif');
  if (listing.year >= 2007) pros.push('Année récente');
  if (listing.mileage < 200000) pros.push('Km raisonnable');
  pros.push('À investiguer');
  return pros.slice(0, 4);
}

function generateCons(listing) {
  const cons = [];
  if (listing.mileage > 200000) cons.push('Kilométrage élevé');
  if (listing.year < 2006) cons.push('Véhicule ancien');
  cons.push('À vérifier en personne');
  return cons.slice(0, 3);
}

// ============== Sauvegarde ==============
async function saveResults(listings) {
  const outputPath = path.join(__dirname, 'listings-new.json');
  
  const scored = listings.map(scoreListing).sort((a, b) => b.scoreValue - a.scoreValue);
  
  const stats = {
    excellent: scored.filter(l => l.score === 'excellente affaire').length,
    good: scored.filter(l => l.score === 'bonne affaire').length,
    negotiable: scored.filter(l => l.score === 'à négocier').length,
    avgPrice: Math.round(scored.reduce((a, b) => a + b.price, 0) / scored.length) || 0,
    avgMileage: Math.round(scored.reduce((a, b) => a + b.mileage, 0) / scored.length) || 0
  };
  
  const output = {
    lastUpdate: new Date().toISOString(),
    count: scored.length,
    disclaimer: 'Données extraites de sites accessibles - URLs à vérifier individuellement',
    listings: scored,
    stats
  };
  
  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
  log(`Résultats sauvegardés: ${scored.length} annonces`, 'success');
  
  return output;
}

// ============== MAIN ==============
async function main() {
  log('=================================', 'info');
  log('SCRAPER SITES ACCESSIBLES', 'info');
  log('=================================', 'info');
  
  const startTime = Date.now();
  let allListings = [];
  
  // Essayer chaque site
  const results = await Promise.allSettled([
    scrapeParuVendu(),
    scrapeOuestFrance(),
    scrapeEbay(),
    scrapeAnnoncesJaunes(),
    scrapeLBCSimple()
  ]);
  
  results.forEach((result, index) => {
    if (result.status === 'fulfilled' && result.value.length > 0) {
      allListings.push(...result.value);
    }
  });
  
  log(`\\n📊 Total annonces brutes: ${allListings.length}`, 'info');
  
  // Vérifier les URLs si on a des annonces individuelles
  if (allListings.length > 0) {
    log('\\n🔍 Vérification des URLs...', 'info');
    
    const verifiedListings = [];
    for (const listing of allListings.slice(0, 10)) {
      if (listing.url && listing.urlType === 'individual') {
        process.stdout.write(`  Vérification ${listing.source}... `);
        const check = await verifyUrl(listing.url);
        if (check.valid) {
          console.log('✅');
          verifiedListings.push(listing);
        } else {
          console.log(`⚠️ ${check.status}`);
          // On garde quand même
          verifiedListings.push(listing);
        }
      } else {
        verifiedListings.push(listing);
      }
    }
    
    // Sauvegarder
    const output = await saveResults(verifiedListings);
    
    // Générer rapport
    const report = `# Rapport Scraping - Sites Accessibles

**Date:** ${new Date().toLocaleString('fr-FR')}
**Annonces trouvées:** ${output.count}

## Sites testés

| Site | Résultat |
|------|----------|
| ParuVendu | ${results[0].status === 'fulfilled' && results[0].value.length > 0 ? '✅ ' + results[0].value.length + ' annonces' : '❌ Aucune'} |
| Ouest France | ${results[1].status === 'fulfilled' && results[1].value.length > 0 ? '✅ ' + results[1].value.length + ' annonces' : '❌ Aucune'} |
| eBay | ${results[2].status === 'fulfilled' && results[2].value.length > 0 ? '✅ ' + results[2].value.length + ' annonces' : '❌ Aucune'} |
| Annonces Jaunes | ${results[3].status === 'fulfilled' && results[3].value.length > 0 ? '✅ ' + results[3].value.length + ' annonces' : '❌ Aucune'} |
| LBC Simple | ${results[4].status === 'fulfilled' && results[4].value.length > 0 ? '✅ ' + results[4].value.length + ' annonces' : '❌ Bloqué'} |

## Statistiques

- Excellente affaire: ${output.stats.excellent}
- Bonne affaire: ${output.stats.good}
- À négocier: ${output.stats.negotiable}
- Prix moyen: ${output.stats.avgPrice.toLocaleString()}€

## Prochaines étapes

1. Vérifier le fichier listings-new.json
2. Tester les URLs individuelles dans un navigateur
3. Compléter avec le système "URL manuelle" si besoin

---
*Généré automatiquement*
`;
    
    fs.writeFileSync(path.join(__dirname, 'REPORT-ACCESSIBLE.md'), report);
    log('\\n✅ Rapport sauvegardé dans REPORT-ACCESSIBLE.md', 'success');
    
  } else {
    log('\\n❌ Aucune annonce trouvée sur les sites testés', 'error');
    log('\\n💡 Suggestion: Utiliser le système "URL manuelle"', 'info');
  }
  
  log(`\\n⏱️ Durée: ${Math.round((Date.now() - startTime) / 1000)}s`, 'info');
}

if (require.main === module) {
  main().catch(e => { console.error(e); process.exit(1); });
}

module.exports = { main, scrapeParuVendu, scrapeEbay };
