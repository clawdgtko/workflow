const fs = require('fs');
const path = require('path');

// Charger les données du scraper (listings.json)
const DATA_FILE = path.join(__dirname, 'listings.json');
let listingsData;

try {
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    listingsData = JSON.parse(data);
} catch (e) {
    console.error('❌ Erreur lors du chargement de listings.json:', e.message);
    console.log('   Utilisation des données par défaut...');
    // Fallback sur vehicles.js si listings.json n'existe pas
    listingsData = { listings: require('./vehicles.js') };
}

// Convertir les listings au format attendu par le template
const vehicles = listingsData.listings.map((listing, index) => ({
    id: listing.id || index + 1,
    title: listing.title,
    price: listing.price,
    year: listing.year,
    km: listing.mileage || listing.km || 0,
    fuel: listing.fuel || 'Diesel',
    location: listing.location,
    source: listing.source,
    image: listing.image || 'https://via.placeholder.com/400x200?text=Pathfinder',
    // Utiliser l'URL individuelle si disponible, sinon l'URL de recherche
    url: listing.url || listing.searchUrl || '#',
    score: scoreToKey(listing.score || 'bonne affaire'),
    pros: listing.pros || ['Moteur 2.5 dCi fiable', '4x4 performant'],
    cons: listing.cons || ['Kilométrage à vérifier'],
    urlType: listing.urlType || 'search',
    notes: listing.notes || ''
}));

// Convertir le score texte en clé
function scoreToKey(score) {
    const mapping = {
        'excellente affaire': 'excellent',
        'bonne affaire': 'good',
        'à négocier': 'negotiate',
        'éviter': 'avoid',
        'excellent': 'excellent',
        'good': 'good',
        'negotiate': 'negotiate',
        'avoid': 'avoid'
    };
    return mapping[score] || 'good';
}

// Lire le template HTML
const templatePath = path.join(__dirname, 'template.html');
let template = fs.readFileSync(templatePath, 'utf-8');

// Remplacer le placeholder par les données
const vehiclesJson = JSON.stringify(vehicles, null, 2);
template = template.replace('<!-- VEHICLES_DATA -->', vehiclesJson);

// Écrire le fichier index.html
const outputPath = path.join(__dirname, 'index.html');
fs.writeFileSync(outputPath, template);

console.log('✅ index.html généré avec succès !');
console.log(`📊 ${vehicles.length} véhicules inclus`);
console.log(`💰 Prix moyen: ${Math.round(vehicles.reduce((a,v) => a+v.price,0)/vehicles.length)}€`);

// Afficher le résumé par score
const byScore = {};
vehicles.forEach(v => {
    byScore[v.score] = (byScore[v.score] || 0) + 1;
});
console.log('\n📊 Répartition par score:');
console.log('   ⭐ Excellente affaire:', byScore.excellent || 0);
console.log('   ✓ Bonne affaire:', byScore.good || 0);
console.log('   ⚡ À négocier:', byScore.negotiate || 0);
console.log('   ✗ À éviter:', byScore.avoid || 0);

// Afficher les URLs individuelles
const individualUrls = vehicles.filter(v => v.urlType === 'individual' || v.url.includes('/ad/') || v.url.includes('/auto-occasion-annonce-') || v.url.includes('/offres/'));
console.log(`\n🔗 URLs individuelles: ${individualUrls.length}/${vehicles.length}`);
individualUrls.slice(0, 3).forEach(v => {
    console.log(`   - ${v.source}: ${v.url.substring(0, 50)}...`);
});
