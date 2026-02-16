#!/usr/bin/env node
/**
 * Met à jour index.html à partir de listings.json
 */

const fs = require('fs');
const path = require('path');

console.log('🔄 Mise à jour de l\'interface web...\\n');

// Charger les listings
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'listings.json'), 'utf8'));

// Formater les données pour le HTML
const vehicles = data.listings.map(l => ({
  id: l.id,
  title: l.title,
  price: l.price,
  year: l.year,
  km: l.mileage,
  fuel: l.fuel,
  location: l.location,
  source: l.source,
  image: l.image,
  url: l.url,
  score: l.score === 'excellente affaire' ? 'excellent' : 
         l.score === 'bonne affaire' ? 'good' : 
         l.score === 'à éviter' ? 'avoid' : 'negotiate',
  pros: l.pros,
  cons: l.cons,
  notes: l.notes
}));

// Générer l'HTML
const html = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pathfinder Tracker - Projet Off-Road Grégoire</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        body { font-family: 'Inter', sans-serif; }
        .card-hover { transition: all 0.3s ease; }
        .card-hover:hover { transform: translateY(-4px); box-shadow: 0 20px 40px rgba(0,0,0,0.1); }
        .badge-excellent { background: linear-gradient(135deg, #10b981 0%, #059669 100%); }
        .badge-good { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); }
        .badge-negotiate { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); }
        .badge-avoid { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); }
        .gradient-header { background: linear-gradient(135deg, #1e3a5f 0%, #0f172a 100%); }
    </style>
</head>
<body class="bg-gray-50 min-h-screen">
    <!-- Header -->
    <header class="gradient-header text-white py-8">
        <div class="container mx-auto px-4">
            <div class="flex items-center gap-4 mb-4">
                <i class="fas fa-mountain text-4xl text-amber-400"></i>
                <div>
                    <h1 class="text-3xl font-bold">Pathfinder Tracker</h1>
                    <p class="text-gray-300">Projet Off-Road Familial - Grégoire</p>
                </div>
            </div>
            <div class="flex flex-wrap gap-4 text-sm">
                <span class="bg-white/10 px-3 py-1 rounded-full"><i class="fas fa-euro-sign mr-2"></i>Budget: 7000€ total</span>
                <span class="bg-white/10 px-3 py-1 rounded-full"><i class="fas fa-car mr-2"></i>Véhicule: < 5000€</span>
                <span class="bg-white/10 px-3 py-1 rounded-full"><i class="fas fa-campground mr-2"></i>Usage: Camping + 4x4</span>
                <span class="bg-green-500/20 px-3 py-1 rounded-full text-green-300"><i class="fas fa-check-circle mr-2"></i>${data.count} annonces</span>
            </div>
        </div>
    </header>

    <!-- Search Links -->
    <section class="bg-amber-50 border-b border-amber-200 py-4">
        <div class="container mx-auto px-4">
            <p class="text-amber-800 text-sm mb-2"><i class="fas fa-plus-circle mr-2"></i><strong>Ajouter une annonce:</strong> <code>node extract-url.js "URL"</code></p>
            <div class="flex flex-wrap gap-3">
                <a href="https://www.leboncoin.fr/recherche?category=2&text=pathfinder&price-max=5000&sort=price" target="_blank" class="bg-white border border-amber-300 text-amber-700 px-4 py-2 rounded-lg hover:bg-amber-100 transition text-sm font-medium">
                    <i class="fas fa-search mr-2"></i>Leboncoin
                </a>
                <a href="https://www.lacentrale.fr/listing?makesModelsCommercialNames=NISSAN%3APATHFINDER&priceMax=5000&sortBy=priceAsc&vertical=car" target="_blank" class="bg-white border border-amber-300 text-amber-700 px-4 py-2 rounded-lg hover:bg-amber-100 transition text-sm font-medium">
                    <i class="fas fa-search mr-2"></i>La Centrale
                </a>
            </div>
        </div>
    </section>

    <!-- Filters -->
    <section class="bg-white shadow-md py-6 sticky top-0 z-10">
        <div class="container mx-auto px-4">
            <div class="flex flex-wrap gap-4 items-end">
                <div>
                    <label class="block text-sm font-medium text-gray-600 mb-1">Prix max</label>
                    <select id="filterPrice" class="border rounded-lg px-3 py-2 w-32">
                        <option value="5000">5000€</option>
                        <option value="4500">4500€</option>
                        <option value="4000">4000€</option>
                        <option value="3500">3500€</option>
                    </select>
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-600 mb-1">Score</label>
                    <select id="filterScore" class="border rounded-lg px-3 py-2 w-40">
                        <option value="all">Tous</option>
                        <option value="excellent">⭐ Excellente affaire</option>
                        <option value="good">✓ Bonne affaire</option>
                        <option value="negotiate">⚡ À négocier</option>
                    </select>
                </div>
                <button onclick="applyFilters()" class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
                    <i class="fas fa-filter mr-2"></i>Filtrer
                </button>
                <div class="ml-auto text-sm text-gray-500">
                    MAJ: ${new Date(data.lastUpdate).toLocaleString('fr-FR')}
                </div>
            </div>
        </div>
    </section>

    <!-- Results -->
    <main class="container mx-auto px-4 py-8">
        <div id="vehiclesGrid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <!-- Les véhicules seront injectés ici -->
        </div>
    </main>

    <script>
        const vehicles = ${JSON.stringify(vehicles, null, 2)};
        
        const scoreLabels = {
            excellent: { text: '⭐ Excellente affaire', class: 'badge-excellent' },
            good: { text: '✓ Bonne affaire', class: 'badge-good' },
            negotiate: { text: '⚡ À négocier', class: 'badge-negotiate' },
            avoid: { text: '✗ À éviter', class: 'badge-avoid' }
        };

        function renderVehicles(vehiclesToRender) {
            const grid = document.getElementById('vehiclesGrid');
            grid.innerHTML = vehiclesToRender.map(v => {
                const score = scoreLabels[v.score];
                return \`
                    <div class="bg-white rounded-xl shadow-md overflow-hidden card-hover">
                        <div class="relative h-48 bg-gray-200">
                            <img src="\${v.image || 'https://via.placeholder.com/400x200?text=Pathfinder'}" 
                                 alt="\${v.title}" class="w-full h-full object-cover"
                                 onerror="this.src='https://via.placeholder.com/400x200?text=Pathfinder'">
                            <div class="absolute top-3 right-3 \${score.class} text-white text-xs font-bold px-3 py-1 rounded-full">
                                \${score.text}
                            </div>
                        </div>
                        <div class="p-5">
                            <div class="flex justify-between items-start mb-2">
                                <h3 class="font-bold text-lg text-gray-800 leading-tight">\${v.title}</h3>
                                <span class="text-xl font-bold text-blue-600">\${v.price > 0 ? v.price.toLocaleString() + '€' : 'Prix ?'}</span>
                            </div>
                            <div class="flex gap-3 text-sm text-gray-500 mb-3">
                                <span><i class="fas fa-calendar mr-1"></i>\${v.year > 0 ? v.year : '?'}</span>
                                <span><i class="fas fa-tachometer-alt mr-1"></i>\${v.km > 0 ? v.km.toLocaleString() + ' km' : '?'}</span>
                                <span><i class="fas fa-gas-pump mr-1"></i>\${v.fuel}</span>
                            </div>
                            <div class="mb-3">
                                <span class="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">\${v.source}</span>
                            </div>
                            <div class="mb-3 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                <i class="fas fa-info-circle mr-1"></i>\${v.notes}
                            </div>
                            <div class="space-y-2 mb-4">
                                <div class="text-sm">
                                    <span class="text-green-600 font-medium"><i class="fas fa-plus-circle mr-1"></i>Pour:</span>
                                    <ul class="text-gray-600 text-xs mt-1 ml-4">\${v.pros.map(p => \`<li>• \${p}</li>\`).join('')}</ul>
                                </div>
                                <div class="text-sm">
                                    <span class="text-red-600 font-medium"><i class="fas fa-minus-circle mr-1"></i>Contre:</span>
                                    <ul class="text-gray-600 text-xs mt-1 ml-4">\${v.cons.map(c => \`<li>• \${c}</li>\`).join('')}</ul>
                                </div>
                            </div>
                            <a href="\${v.url}" target="_blank" 
                               class="block w-full bg-gray-800 text-white text-center py-2 rounded-lg hover:bg-gray-900 transition">
                                <i class="fas fa-external-link-alt mr-2"></i>Voir l'annonce
                            </a>
                        </div>
                    </div>
                \`;
            }).join('');
        }

        function applyFilters() {
            const maxPrice = parseInt(document.getElementById('filterPrice').value);
            const scoreFilter = document.getElementById('filterScore').value;
            
            const filtered = vehicles.filter(v => {
                if (v.price > maxPrice) return false;
                if (scoreFilter !== 'all' && v.score !== scoreFilter) return false;
                return true;
            });
            
            renderVehicles(filtered);
        }

        renderVehicles(vehicles);
    </script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('✅ index.html mis à jour!');
console.log(`   ${vehicles.length} annonces affichées`);
