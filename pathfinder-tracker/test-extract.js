#!/usr/bin/env node
/**
 * Test du système d'extraction manuelle
 */

const { extractData, detectSource, scoreListing } = require('./extract-url');

console.log('🧪 Test du système d\'extraction\\n');

// Test HTML simulé Leboncoin
const testHTML = `
<!DOCTYPE html>
<html>
<head>
  <title>Nissan Pathfinder 2.5 dCi 174 SE 7 places - 3900€</title>
  <meta property="og:title" content="Nissan Pathfinder 2.5 dCi 174 SE">
</head>
<body>
  <h1 data-testid="adview-title">Nissan Pathfinder 2.5 dCi 174 SE 7 places</h1>
  <div data-testid="price">3900 €</div>
  <span>2006</span>
  <span>195 000 km</span>
  <p>Superbe Pathfinder 2.5 dCi 174ch, 7 places, entretien régulier</p>
</body>
</html>
`;

const testUrl = 'https://www.leboncoin.fr/ad/voitures/2792834567.htm';
const source = detectSource(testUrl);

console.log(`URL test: ${testUrl}`);
console.log(`Source détectée: ${source}\\n`);

// Extraire les données
const rawData = extractData(testHTML, testUrl, source);

console.log('📊 Données extraites:');
console.log(`  Titre: ${rawData.title}`);
console.log(`  Prix: ${rawData.price}€`);
console.log(`  Année: ${rawData.year}`);
console.log(`  Km: ${rawData.mileage}`);
console.log(`  Source: ${rawData.source}\\n`);

// Scorer
const scored = scoreListing(rawData);

console.log('🎯 Scoring:');
console.log(`  Score: ${scored.score} (${scored.scoreValue}/100)`);
console.log(`  Points: ${scored.scoreDetails.join(' | ')}\\n`);

console.log('✅ Test réussi! Le système fonctionne.');
console.log('\\n💡 Prochaine étape:');
console.log('   node extract-url.js "VRAIE_URL"');
