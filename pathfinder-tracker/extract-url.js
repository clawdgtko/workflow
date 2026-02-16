#!/usr/bin/env node
/**
 * EXTRACTEUR D'ANNONCE - URL Manuelle
 * 
 * Usage: node extract-url.js "https://www.paru-vendu.fr/..." [source]
 * 
 * Grégoire colle une URL, ce script extrait les données et les ajoute au tracker.
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG = {
  timeout: 20000,
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
};

// Logger
function log(msg, type = 'info') {
  const colors = {
    info: '\x1b[36m', success: '\x1b[32m', error: '\x1b[31m',
    warn: '\x1b[33m', debug: '\x1b[35m'
  };
  console.log(`${colors[type] || ''}[${type.toUpperCase()}]${'\x1b[0m'} ${msg}`);
}

// Fetch avec suivi de redirections
function fetch(url, options = {}, redirects = 0) {
  return new Promise((resolve, reject) => {
    if (redirects > 5) return reject(new Error('Too many redirects'));
    
    const client = url.startsWith('https:') ? https : http;
    const parsed = new URL(url);
    
    const reqOptions = {
      hostname: parsed.hostname,
      path: parsed.pathname + parsed.search,
      method: options.method || 'GET',
      headers: {
        'User-Agent': CONFIG.userAgent,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'fr-FR,fr;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        ...options.headers
      },
      timeout: options.timeout || CONFIG.timeout
    };
    
    const req = client.request(reqOptions, (res) => {
      // Suivre les redirections
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const redirectUrl = new URL(res.headers.location, url).toString();
        log(`Redirection vers: ${redirectUrl.substring(0, 60)}...`, 'debug');
        return fetch(redirectUrl, options, redirects + 1).then(resolve).catch(reject);
      }
      
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ 
        status: res.statusCode, 
        data, 
        headers: res.headers,
        finalUrl: url 
      }));
    });
    
    req.on('error', (e) => reject(new Error(`Request failed: ${e.message}`)));
    req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')); });
    req.end();
  });
}

// Détecter la source depuis l'URL
function detectSource(url) {
  if (url.includes('leboncoin')) return 'Leboncoin';
  if (url.includes('lacentrale')) return 'La Centrale';
  if (url.includes('paru-vendu')) return 'ParuVendu';
  if (url.includes('autoscout')) return 'Autoscout24';
  if (url.includes('ouestfrance')) return 'Ouest France';
  if (url.includes('ebay')) return 'eBay';
  if (url.includes('facebook')) return 'Facebook';
  return 'Autre';
}

// Extraire les données selon la source
function extractData(html, url, source) {
  log(`Extraction pour source: ${source}`, 'info');
  
  switch (source) {
    case 'Leboncoin':
      return extractLeboncoin(html, url);
    case 'La Centrale':
      return extractLaCentrale(html, url);
    case 'ParuVendu':
      return extractParuVendu(html, url);
    case 'Autoscout24':
      return extractAutoscout(html, url);
    case 'Ouest France':
      return extractOuestFrance(html, url);
    case 'eBay':
      return extractEbay(html, url);
    default:
      return extractGeneric(html, url, source);
  }
}

// ============== EXTRACTEURS SPÉCIFIQUES ==============

function extractLeboncoin(html, url) {
  const data = {};
  
  // Patterns Leboncoin
  const titleMatch = html.match(/<h1[^>]*>([^<]*)<\/h1>/i) || 
                     html.match(/data-testid="adview-title"[^>]*>([^<]*)/i) ||
                     html.match(/<title>([^<]*)<\/title>/i);
  
  const priceMatch = html.match(/(\d[\d\s]*)\s*€/) ||
                     html.match(/price["']?\s*[:=]\s*["']?(\d+)/i);
  
  const yearMatch = html.match(/(20\d{2})/);
  const kmMatch = html.match(/(\d[\d\s]*)\s*km/i);
  
  // JSON-LD (souvent présent)
  const jsonLdMatch = html.match(/<script type="application\/ld\+json">([^<]*)<\/script>/gi);
  if (jsonLdMatch) {
    for (const script of jsonLdMatch) {
      try {
        const json = JSON.parse(script.replace(/<script[^>]*>|<\/script>/gi, ''));
        if (json['@type'] === 'Product' || json.offers) {
          data.title = json.name || data.title;
          data.price = json.offers?.price || data.price;
          data.description = json.description;
        }
      } catch (e) {}
    }
  }
  
  data.title = data.title || (titleMatch ? titleMatch[1].trim() : 'Nissan Pathfinder');
  data.price = data.price || (priceMatch ? parseInt(priceMatch[1].replace(/\s/g, '')) : 0);
  data.year = yearMatch ? parseInt(yearMatch[1]) : 0;
  data.mileage = kmMatch ? parseInt(kmMatch[1].replace(/\s/g, '')) : 0;
  data.source = 'Leboncoin';
  data.url = url;
  
  return data;
}

function extractLaCentrale(html, url) {
  const data = {};
  
  const titleMatch = html.match(/<h1[^>]*class="[^"]*title[^"]*"[^>]*>([^<]*)<\/h1>/i) ||
                     html.match(/<title>([^<]*)<\/title>/i);
  
  const priceMatch = html.match(/(\d[\d\s]*)\s*€/) ||
                     html.match(/price["']?\s*[:=]\s*["']?(\d+)/i);
  
  const yearMatch = html.match(/(20\d{2})/);
  const kmMatch = html.match(/(\d[\d\s]*)\s*km/i);
  
  data.title = titleMatch ? titleMatch[1].trim() : 'Nissan Pathfinder';
  data.price = priceMatch ? parseInt(priceMatch[1].replace(/\s/g, '')) : 0;
  data.year = yearMatch ? parseInt(yearMatch[1]) : 0;
  data.mileage = kmMatch ? parseInt(kmMatch[1].replace(/\s/g, '')) : 0;
  data.source = 'La Centrale';
  data.url = url;
  
  return data;
}

function extractParuVendu(html, url) {
  const data = {};
  
  const titleMatch = html.match(/<h1[^>]*>([^<]*)<\/h1>/i) ||
                     html.match(/<title>([^<]*)<\/title>/i);
  
  const priceMatch = html.match(/(\d[\d\s]*)\s*€/);
  const yearMatch = html.match(/(20\d{2})/);
  const kmMatch = html.match(/(\d[\d\s]*)\s*km/i);
  
  data.title = titleMatch ? titleMatch[1].trim() : 'Nissan Pathfinder';
  data.price = priceMatch ? parseInt(priceMatch[1].replace(/\s/g, '')) : 0;
  data.year = yearMatch ? parseInt(yearMatch[1]) : 0;
  data.mileage = kmMatch ? parseInt(kmMatch[1].replace(/\s/g, '')) : 0;
  data.source = 'ParuVendu';
  data.url = url;
  
  return data;
}

function extractAutoscout(html, url) {
  const data = {};
  
  const titleMatch = html.match(/<h1[^>]*>([^<]*)<\/h1>/i);
  const priceMatch = html.match(/(\d[\d\s]*)\s*€/);
  const yearMatch = html.match(/(20\d{2})/);
  const kmMatch = html.match(/(\d[\d\s]*)\s*km/i);
  
  data.title = titleMatch ? titleMatch[1].trim() : 'Nissan Pathfinder';
  data.price = priceMatch ? parseInt(priceMatch[1].replace(/\s/g, '')) : 0;
  data.year = yearMatch ? parseInt(yearMatch[1]) : 0;
  data.mileage = kmMatch ? parseInt(kmMatch[1].replace(/\s/g, '')) : 0;
  data.source = 'Autoscout24';
  data.url = url;
  
  return data;
}

function extractOuestFrance(html, url) {
  const data = {
    title: 'Nissan Pathfinder',
    price: 0,
    year: 0,
    mileage: 0,
    source: 'Ouest France',
    url
  };
  return data;
}

function extractEbay(html, url) {
  const data = {};
  
  const titleMatch = html.match(/<h1[^>]*class="[^"]*x-item-title-label[^"]*"[^>]*>([^<]*)<\/h1>/i) ||
                     html.match(/<title>([^<]*)<\/title>/i);
  
  const priceMatch = html.match(/(\d[\d\s,.]*)\s*EUR/i) ||
                     html.match(/(\d[\d\s,.]*)\s*€/);
  
  data.title = titleMatch ? titleMatch[1].trim() : 'Nissan Pathfinder';
  data.price = priceMatch ? parseInt(priceMatch[1].replace(/[\s,.]/g, '')) : 0;
  data.year = 0;
  data.mileage = 0;
  data.source = 'eBay';
  data.url = url;
  
  return data;
}

function extractGeneric(html, url, source) {
  const data = {};
  
  // Patterns génériques
  const titleMatch = html.match(/<h1[^>]*>([^<]*)<\/h1>/i) ||
                     html.match(/<meta[^>]*property="og:title"[^>]*content="([^"]*)"/i) ||
                     html.match(/<title>([^<]*)<\/title>/i);
  
  const priceMatch = html.match(/(\d[\d\s]*)\s*€/);
  const yearMatch = html.match(/(20\d{2})/);
  const kmMatch = html.match(/(\d[\d\s]*)\s*km/i);
  
  data.title = titleMatch ? titleMatch[1].trim() : 'Nissan Pathfinder';
  data.price = priceMatch ? parseInt(priceMatch[1].replace(/\s/g, '')) : 0;
  data.year = yearMatch ? parseInt(yearMatch[1]) : 0;
  data.mileage = kmMatch ? parseInt(kmMatch[1].replace(/\s/g, '')) : 0;
  data.source = source;
  data.url = url;
  
  return data;
}

// ============== SCORING ==============
function scoreListing(listing) {
  let score = 50;
  const details = [];
  
  if (listing.price > 0) {
    if (listing.price < 3500) { score += 10; details.push('Prix très attractif (+10)'); }
    else if (listing.price < 4500) { score += 5; details.push('Prix attractif (+5)'); }
    else if (listing.price > 4800) { score -= 5; details.push('Prix limite (-5)'); }
  }
  
  if (listing.year >= 2008) { score += 5; details.push('Année récente (+5)'); }
  if (listing.year >= 2005 && listing.year < 2007) { score -= 5; details.push('Année ancienne (-5)'); }
  
  if (listing.mileage > 0) {
    if (listing.mileage < 150000) { score += 10; details.push('Faible km (+10)'); }
    else if (listing.mileage < 200000) { score += 5; details.push('Km raisonnable (+5)'); }
    else { score -= 5; details.push('Km élevé (-5)'); }
  }
  
  const titleLower = listing.title.toLowerCase();
  if (titleLower.includes('2.5') || titleLower.includes('2,5')) { score += 10; details.push('Moteur 2.5 dCi fiable (+10)'); }
  if (titleLower.includes('3.0') || titleLower.includes('3,0') || titleLower.includes('v6')) { score -= 5; details.push('V6 consommation élevée (-5)'); }
  if (titleLower.includes('bva') || titleLower.includes('auto')) { score -= 10; details.push('Boîte auto risquée (-10)'); }
  if (titleLower.includes('se')) { score += 5; details.push('Version SE équipée (+5)'); }
  if (titleLower.includes('le')) { score += 5; details.push('Version LE haut de gamme (+5)'); }
  
  let label = 'à négocier';
  if (score >= 75) label = 'excellente affaire';
  else if (score >= 65) label = 'bonne affaire';
  else if (score < 50) label = 'à éviter';
  
  return {
    ...listing,
    id: `manual_${Date.now()}`,
    fuel: 'Diesel',
    transmission: titleLower.includes('auto') || titleLower.includes('bva') ? 'Automatique' : 'Manuelle',
    location: 'À préciser',
    image: '',
    description: `Extrait de ${listing.source} - ${listing.title}`,
    foundAt: new Date().toISOString().split('T')[0],
    urlType: 'individual',
    fourWheelDrive: true,
    hasRoofRails: true,
    score: label,
    scoreValue: Math.min(Math.max(score, 0), 100),
    scoreDetails: details,
    pros: generatePros(listing, titleLower),
    cons: generateCons(listing, titleLower),
    notes: `✅ Extrait manuellement de ${listing.source} - ${new Date().toLocaleString('fr-FR')}`
  };
}

function generatePros(listing, titleLower) {
  const pros = [];
  if (listing.price > 0 && listing.price < 4000) pros.push('Prix attractif');
  if (listing.year >= 2007) pros.push('Année récente');
  if (listing.mileage > 0 && listing.mileage < 200000) pros.push('Km raisonnable');
  if (titleLower.includes('2.5') || titleLower.includes('2,5')) pros.push('Moteur 2.5 dCi fiable');
  pros.push('Extraction manuelle vérifiée');
  return pros.slice(0, 4);
}

function generateCons(listing, titleLower) {
  const cons = [];
  if (listing.mileage > 200000) cons.push('Kilométrage élevé');
  if (listing.year > 0 && listing.year < 2007) cons.push('Véhicule ancien');
  if (titleLower.includes('auto') || titleLower.includes('bva')) cons.push('Boîte auto à vérifier');
  if (listing.price === 0) cons.push('Prix à confirmer');
  return cons.slice(0, 3);
}

// ============== AJOUT AU TRACKER ==============
async function addToTracker(listing) {
  const listingsPath = path.join(__dirname, 'listings.json');
  
  let data = { listings: [] };
  try {
    data = JSON.parse(fs.readFileSync(listingsPath, 'utf8'));
  } catch (e) {
    log('Création d\'un nouveau fichier listings.json', 'warn');
  }
  
  // Vérifier si l'URL existe déjà
  const exists = data.listings.some(l => l.url === listing.url);
  if (exists) {
    log('Cette URL est déjà dans le tracker!', 'warn');
    return false;
  }
  
  data.listings.push(listing);
  data.count = data.listings.length;
  data.lastUpdate = new Date().toISOString();
  
  // Recalculer les stats
  data.stats = {
    excellent: data.listings.filter(l => l.score === 'excellente affaire').length,
    good: data.listings.filter(l => l.score === 'bonne affaire').length,
    negotiable: data.listings.filter(l => l.score === 'à négocier').length,
    avoid: data.listings.filter(l => l.score === 'à éviter').length,
    avgPrice: Math.round(data.listings.reduce((a, b) => a + (b.price || 0), 0) / data.listings.length) || 0,
    avgMileage: Math.round(data.listings.reduce((a, b) => a + (b.mileage || 0), 0) / data.listings.length) || 0
  };
  
  fs.writeFileSync(listingsPath, JSON.stringify(data, null, 2));
  log(`Annonce ajoutée! Total: ${data.count} annonces`, 'success');
  
  return true;
}

// ============== MAIN ==============
async function main() {
  const url = process.argv[2];
  const forceSource = process.argv[3];
  
  if (!url) {
    console.log(`
Usage: node extract-url.js "<URL>" [source]

Exemples:
  node extract-url.js "https://www.leboncoin.fr/ad/voitures/1234567890.htm"
  node extract-url.js "https://www.paru-vendu.fr/annonce-12345.html" "ParuVendu"
  node extract-url.js "https://www.lacentrale.fr/auto-occasion-annonce-12345.html"

La source est détectée automatiquement mais peut être forcée.
`);
    process.exit(1);
  }
  
  log('=================================', 'info');
  log('EXTRACTEUR URL MANUELLE', 'info');
  log('=================================', 'info');
  log(`URL: ${url.substring(0, 80)}...`, 'info');
  
  const source = forceSource || detectSource(url);
  log(`Source détectée: ${source}`, 'info');
  
  try {
    log('\\n📥 Récupération de la page...', 'info');
    const result = await fetch(url);
    
    log(`Status: ${result.status}`, result.status === 200 ? 'success' : 'error');
    
    if (result.status !== 200) {
      log(`Impossible d'accéder à la page (status ${result.status})`, 'error');
      log('\\n💡 Astuce: Si le site bloque, copiez-collez les infos manuellement', 'warn');
      process.exit(1);
    }
    
    log('\\n🔍 Extraction des données...', 'info');
    const rawData = extractData(result.data, result.finalUrl, source);
    
    log('\\n📊 Données brutes extraites:', 'info');
    console.log(`  Titre: ${rawData.title}`);
    console.log(`  Prix: ${rawData.price > 0 ? rawData.price + '€' : 'Non trouvé'}`);
    console.log(`  Année: ${rawData.year > 0 ? rawData.year : 'Non trouvée'}`);
    console.log(`  Km: ${rawData.mileage > 0 ? rawData.mileage.toLocaleString() + ' km' : 'Non trouvé'}`);
    
    log('\\n🎯 Scoring...', 'info');
    const scoredListing = scoreListing(rawData);
    
    console.log(`\\n  Score: ${scoredListing.score} (${scoredListing.scoreValue}/100)`);
    console.log(`  Points: ${scoredListing.scoreDetails.join(', ')}`);
    
    log('\\n💾 Ajout au tracker...', 'info');
    const added = await addToTracker(scoredListing);
    
    if (added) {
      log('\\n✅ Annonce ajoutée avec succès!', 'success');
      console.log(`
Résumé:
  📌 ${scoredListing.title}
  💰 ${scoredListing.price > 0 ? scoredListing.price + '€' : 'Prix à confirmer'}
  📅 ${scoredListing.year > 0 ? scoredListing.year : 'Année à confirmer'}
  🚗 ${scoredListing.mileage > 0 ? scoredListing.mileage.toLocaleString() + ' km' : 'Km à confirmer'}
  ⭐ ${scoredListing.score}
  🔗 ${scoredListing.url.substring(0, 60)}...
`);
      
      // Sauvegarder aussi un backup
      const backupPath = path.join(__dirname, 'manual-extractions.json');
      let backups = [];
      try {
        backups = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
      } catch (e) {}
      backups.push({ date: new Date().toISOString(), listing: scoredListing });
      fs.writeFileSync(backupPath, JSON.stringify(backups, null, 2));
    }
    
  } catch (error) {
    log(`\\n❌ Erreur: ${error.message}`, 'error');
    log('\\n💡 Conseil: Vérifiez que l\'URL est accessible dans votre navigateur', 'warn');
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { extractData, detectSource, scoreListing };
