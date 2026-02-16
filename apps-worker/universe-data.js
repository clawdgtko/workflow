// Stargate Universe Guide - 2 saisons
const UNIVERSE_HTML = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Stargate Universe - Guide des Épisodes</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', system-ui, sans-serif;
            background: linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 100%);
            min-height: 100vh;
            color: #e0e0e0;
            padding: 20px;
        }
        .container { max-width: 900px; margin: 0 auto; }
        .nav { margin-bottom: 20px; }
        .nav a { color: #7b68ee; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }
        h1 {
            text-align: center;
            font-size: 2rem;
            margin-bottom: 10px;
            background: linear-gradient(90deg, #7b68ee, #00d4ff);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .subtitle { text-align: center; color: #888; margin-bottom: 30px; font-size: 0.9rem; }
        .legend { display: flex; gap: 20px; justify-content: center; flex-wrap: wrap; margin-bottom: 20px; font-size: 0.8rem; }
        .legend-item { display: flex; align-items: center; gap: 6px; }
        .dot { width: 12px; height: 12px; border-radius: 50%; }
        .dot.must-watch { background: #00ff88; box-shadow: 0 0 10px #00ff88; }
        .dot.important { background: #ffd700; box-shadow: 0 0 10px #ffd700; }
        .dot.optional { background: #ff6b6b; }
        .filters { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; margin-bottom: 25px; }
        .filter-btn { padding: 8px 16px; border: 1px solid #333; background: rgba(255,255,255,0.05); color: #aaa; border-radius: 20px; cursor: pointer; transition: all 0.3s; font-size: 0.85rem; user-select: none; }
        .filter-btn:hover { background: rgba(255,255,255,0.1); }
        .filter-btn.active { background: rgba(0,212,255,0.2); border-color: #00d4ff; color: #00d4ff; }
        .filter-btn.active[data-type="must-watch"] { background: rgba(0,255,136,0.2); border-color: #00ff88; color: #00ff88; }
        .filter-btn.active[data-type="important"] { background: rgba(255,215,0,0.2); border-color: #ffd700; color: #ffd700; }
        .filter-btn.active[data-type="optional"] { background: rgba(255,107,107,0.2); border-color: #ff6b6b; color: #ff6b6b; }
        .season { margin-bottom: 30px; }
        .season-title { font-size: 1.3rem; margin-bottom: 15px; padding-left: 10px; border-left: 4px solid #7b68ee; }
        .episodes { display: grid; gap: 8px; }
        .episode { display: grid; grid-template-columns: 50px 1fr auto; align-items: center; padding: 12px 15px; background: rgba(255,255,255,0.03); border-radius: 10px; border-left: 4px solid transparent; transition: all 0.3s; }
        .episode:hover { background: rgba(255,255,255,0.08); transform: translateX(5px); }
        .episode.must-watch { border-left-color: #00ff88; background: linear-gradient(90deg, rgba(0,255,136,0.1) 0%, rgba(255,255,255,0.03) 100%); }
        .episode.important { border-left-color: #ffd700; background: linear-gradient(90deg, rgba(255,215,0,0.1) 0%, rgba(255,255,255,0.03) 100%); }
        .episode.optional { border-left-color: #ff6b6b; opacity: 0.7; }
        .episode.optional:hover { opacity: 1; }
        .ep-num { font-weight: bold; color: #7b68ee; font-size: 0.9rem; }
        .ep-info { padding: 0 10px; }
        .ep-title { font-weight: 500; margin-bottom: 3px; }
        .ep-note { font-size: 0.75rem; color: #888; }
        .ep-badge { padding: 4px 10px; border-radius: 12px; font-size: 0.7rem; font-weight: 600; text-transform: uppercase; }
        .badge-must { background: rgba(0,255,136,0.2); color: #00ff88; }
        .badge-important { background: rgba(255,215,0,0.2); color: #ffd700; }
        .badge-skip { background: rgba(255,107,107,0.2); color: #ff6b6b; }
        .hidden { display: none !important; }
        .stats { text-align: center; margin-top: 30px; padding: 20px; background: rgba(255,255,255,0.03); border-radius: 15px; }
        .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-top: 15px; }
        .stat { text-align: center; }
        .stat-num { font-size: 2rem; font-weight: bold; }
        .stat-label { font-size: 0.8rem; color: #888; }
        .stat-must { color: #00ff88; }
        .stat-important { color: #ffd700; }
        .stat-skip { color: #ff6b6b; }
        .notice { background: rgba(123,104,238,0.1); border: 1px solid rgba(123,104,238,0.3); border-radius: 10px; padding: 15px; margin-bottom: 30px; text-align: center; font-size: 0.9rem; color: #a0a0b0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="nav"><a href="/">← Retour au portail</a></div>
        <h1>🌌 Stargate Universe</h1>
        <p class="subtitle">Guide des épisodes - Le Stargate le plus sombre</p>
        
        <div class="notice">
            💡 Conseil : SGU est très différent des autres Stargate. C'est plus sombre, plus réaliste, avec beaucoup de drames personnels. 
            Si tu cherches de l'action façon SG-1, c'est pas ici. Mais l'histoire du Destiny vaut vraiment le coup !
        </div>
        
        <div class="legend">
            <div class="legend-item"><div class="dot must-watch"></div><span>À voir absolument</span></div>
            <div class="legend-item"><div class="dot important"></div><span>Important</span></div>
            <div class="legend-item"><div class="dot optional"></div><span>Optionnel</span></div>
        </div>
        <div class="filters">
            <button class="filter-btn active" data-type="all" onclick="toggleFilter('all')">Tous</button>
            <button class="filter-btn" data-type="must-watch" onclick="toggleFilter('must-watch')">À voir</button>
            <button class="filter-btn" data-type="important" onclick="toggleFilter('important')">Importants</button>
            <button class="filter-btn" data-type="optional" onclick="toggleFilter('optional')">Optionnels</button>
        </div>
        
        <div class="season"><h2 class="season-title">Saison 1 (2009-2010)</h2><div class="episodes">
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">1-2</span><div class="ep-info"><div class="ep-title">Air (Part 1 & 2)</div><div class="ep-note">Le début ! Attaque sur Icare, évacuation sur Destiny, crise air</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">03</span><div class="ep-info"><div class="ep-title">Air (Part 3)</div><div class="ep-note">Suite crise, découverte planète, mission suicide</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">04</span><div class="ep-info"><div class="ep-title">Darkness</div><div class="ep-note">Destiny perd toute énergie, panique à bord</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">05</span><div class="ep-info"><div class="ep-title">Light</div><div class="ep-note">Le Destiny vole dans une étoile ! Magnifique épisode</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">06</span><div class="ep-info"><div class="ep-title">Water</div><div class="ep-info"><div class="ep-note">Crise eau, créature aquatique, filler</div></div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">07</span><div class="ep-info"><div class="ep-title">Earth</div><div class="ep-note">Premier contact Terre via pierres, conflits personnels</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">08</span><div class="ep-info"><div class="ep-title">Time</div><div class="ep-note">Boucle temporelle sur planète, épisode excellent</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">09</span><div class="ep-info"><div class="ep-title">Life</div><div class="ep-note">Retour sur Terre temporaire, drames persos</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">10</span><div class="ep-info"><div class="ep-title">Justice</div><div class="ep-note">Meurtre à bord, procès, moyen</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">11</span><div class="ep-info"><div class="ep-title">Space</div><div class="ep-note">Première rencontre aliens ! Combat spatial</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">12</span><div class="ep-info"><div class="ep-title">Divided</div><div class="ep-note">Mutinerie civils vs militaires, tension max</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">13</span><div class="ep-info"><div class="ep-title">Faith</div><div class="ep-note">Planète habitable miraculeuse, dilemme moral</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">14</span><div class="ep-info"><div class="ep-title">Human</div><div class="ep-note">Flashback Rush sur Terre, backstory</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">15</span><div class="ep-info"><div class="ep-title">Lost</div><div class="ep-note">Équipe coincée sur planète, éprouvant</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">16</span><div class="ep-info"><div class="ep-title">Sabotage</div><div class="ep-note">Traître à bord, chasse à l'homme</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">17</span><div class="ep-info"><div class="ep-title">Pain</div><div class="ep-note">Alien parasite douleur, filler stressant</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">18</span><div class="ep-info"><div class="ep-title">Subversion</div><div class="ep-note">Traître révélé, alliance Lucian</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">19-20</span><div class="ep-info"><div class="ep-title">Incursion (Part 1 & 2)</div><div class="ep-note">FINALE - Attaque Lucian sur Destiny, invasion</div></div><span class="ep-badge badge-must">Essentiel</span></div>
        </div></div>
        
        <div class="season"><h2 class="season-title">Saison 2 (2010)</h2><div class="episodes">
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">01-02</span><div class="ep-info"><div class="ep-title">Intervention / Aftermath</div><div class="ep-note">Suite invasion Lucian, nouveaux personnages</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">03</span><div class="ep-info"><div class="ep-title">Awakening</div><div class="ep-note">Vaisseau alien trouvé, moyen</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">04</span><div class="ep-info"><div class="ep-title">Pathogen</div><div class="ep-note">Chloe infectée, transformation</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">05</span><div class="ep-info"><div class="ep-title">Cloverdale</div><div class="ep-note">Scott hallucine vie idyllique, super épisode</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">06</span><div class="ep-info"><div class="ep-title">Trial and Error</div><div class="ep-note">Young testé par le Destiny, psychologique</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">07</span><div class="ep-info"><div class="ep-title">The Greater Good</div><div class="ep-note">Rush cache secrets, conflit autorité</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">08</span><div class="ep-info"><div class="ep-title">Malice</div><div class="ep-note">Simeon s'évade, vengeance sanglante</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">09</span><div class="ep-info"><div class="ep-title">Visitation</div><div class="ep-note">Équipage réapparaît mystérieusement</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">10</span><div class="ep-info"><div class="ep-title">Resurgence</div><div class="ep-note">Drones attaquent, bataille spatiale</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">11</span><div class="ep-info"><div class="ep-title">Deliverance</div><div class="ep-note">Suite bataille drones, sauvetage</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">12</span><div class="ep-info"><div class="ep-title">Twin Destinies</div><div class="ep-note">Destiny dupliqué, paradoxe temporel</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">13</span><div class="ep-info"><div class="ep-title">Alliances</div><div class="ep-note">Aliens inconnus, premiers contacts</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">14</span><div class="ep-info"><div class="ep-title">Hope</div><div class="ep-note">Gestation accélérée, drame</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">15</span><div class="ep-info"><div class="ep-title">Seizure</div><div class="ep-note">Prise contrôle corps, filler</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">16</span><div class="ep-info"><div class="ep-title">The Hunt</div><div class="ep-note">Planète dangereuse, chasse aux créatures</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">17</span><div class="ep-info"><div class="ep-title">Common Descent</div><div class="ep-note">Découverte civilisation descendantes</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">18</span><div class="ep-info"><div class="ep-title">Epilogue</div><div class="ep-note">Suite civilisation, exploration passé</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">19</span><div class="ep-info"><div class="ep-title">Blockade</div><div class="ep-note">Destiny piégé par drones, plan audacieux</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">20</span><div class="ep-info"><div class="ep-title">Gauntlet</div><div class="ep-note">FINALE - Dernier voyage en statis, fin ouverte 😭</div></div><span class="ep-badge badge-must">Essentiel</span></div>
        </div></div>
        
        <div class="stats">
            <p>Résumé Stargate Universe</p>
            <div class="stats-grid">
                <div class="stat"><div class="stat-num stat-must" id="count-must">0</div><div class="stat-label">À voir absolument</div></div>
                <div class="stat"><div class="stat-num stat-important" id="count-important">0</div><div class="stat-label">Importants</div></div>
                <div class="stat"><div class="stat-num stat-skip" id="count-optional">0</div><div class="stat-label">Optionnels</div></div>
            </div>
            <p style="margin-top: 15px; font-size: 0.85rem; color: #666;">2 saisons • 40 épisodes • Annulé trop tôt 💔</p>
        </div>
    </div>
    <script>
        let activeFilters = new Set(['all']);
        function toggleFilter(type) {
            const btn = event.target;
            if (type === 'all') {
                activeFilters.clear(); activeFilters.add('all');
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            } else {
                if (activeFilters.has('all')) { activeFilters.delete('all'); document.querySelector('.filter-btn[data-type="all"]').classList.remove('active'); }
                if (activeFilters.has(type)) { activeFilters.delete(type); btn.classList.remove('active'); if (activeFilters.size === 0) { activeFilters.add('all'); document.querySelector('.filter-btn[data-type="all"]').classList.add('active'); }}
                else { activeFilters.add(type); btn.classList.add('active'); }
            }
            applyFilters();
        }
        function applyFilters() {
            document.querySelectorAll('.episode').forEach(ep => {
                if (activeFilters.has('all') || activeFilters.has(ep.dataset.type)) ep.classList.remove('hidden');
                else ep.classList.add('hidden');
            });
        }
        function updateStats() {
            document.getElementById('count-must').textContent = document.querySelectorAll('.episode.must-watch').length;
            document.getElementById('count-important').textContent = document.querySelectorAll('.episode.important').length;
            document.getElementById('count-optional').textContent = document.querySelectorAll('.episode.optional').length;
        }
        updateStats();
    </script>
</body>
</html>`;

module.exports = { UNIVERSE_HTML };