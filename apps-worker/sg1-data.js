// Stargate SG-1 Guide - 10 saisons
const SG1_HTML = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Stargate SG-1 - Guide des Épisodes</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', system-ui, sans-serif;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            min-height: 100vh;
            color: #e0e0e0;
            padding: 20px;
        }
        .container { max-width: 900px; margin: 0 auto; }
        .nav { margin-bottom: 20px; }
        .nav a { color: #ffd700; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }
        h1 {
            text-align: center;
            font-size: 2rem;
            margin-bottom: 10px;
            background: linear-gradient(90deg, #ffd700, #ff6b6b);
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
        .season-title { font-size: 1.3rem; margin-bottom: 15px; padding-left: 10px; border-left: 4px solid #ffd700; }
        .episodes { display: grid; gap: 8px; }
        .episode { display: grid; grid-template-columns: 50px 1fr auto; align-items: center; padding: 12px 15px; background: rgba(255,255,255,0.03); border-radius: 10px; border-left: 4px solid transparent; transition: all 0.3s; }
        .episode:hover { background: rgba(255,255,255,0.08); transform: translateX(5px); }
        .episode.must-watch { border-left-color: #00ff88; background: linear-gradient(90deg, rgba(0,255,136,0.1) 0%, rgba(255,255,255,0.03) 100%); }
        .episode.important { border-left-color: #ffd700; background: linear-gradient(90deg, rgba(255,215,0,0.1) 0%, rgba(255,255,255,0.03) 100%); }
        .episode.optional { border-left-color: #ff6b6b; opacity: 0.7; }
        .episode.optional:hover { opacity: 1; }
        .ep-num { font-weight: bold; color: #ffd700; font-size: 0.9rem; }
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
    </style>
</head>
<body>
    <div class="container">
        <div class="nav"><a href="/">← Retour au portail</a></div>
        <h1>⭕ Stargate SG-1</h1>
        <p class="subtitle">Guide des épisodes - 10 saisons de légende</p>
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
        
        <div class="season"><h2 class="season-title">Saison 1 (1997-1998)</h2><div class="episodes">
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">1-2</span><div class="ep-info"><div class="ep-title">Children of the Gods</div><div class="ep-note">Le pilote ! Introduction SG-1, Apophis, Sha're</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">03</span><div class="ep-info"><div class="ep-title">The Enemy Within</div><div class="ep-note">Kawalsky possédé, classique</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">04</span><div class="ep-info"><div class="ep-title">Emancipation</div><div class="ep-note">Planète tribale sexiste, épisode faible</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">05</span><div class="ep-info"><div class="ep-title">The Broca Divide</div><div class="ep-note">Virus primitives, introduction Janet Fraiser</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">06</span><div class="ep-info"><div class="ep-title">The First Commandment</div><div class="ep-note">Planète où Connor est dieu, moyen</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">07</span><div class="ep-info"><div class="ep-title">Cold Lazarus</div><div class="ep-note">Jack alien découvre sa femme, émouvant</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">08</span><div class="ep-info"><div class="ep-title">The Nox</div><div class="ep-note">Découverte des Nox, race pacifiste</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">09</span><div class="ep-info"><div class="ep-title">Brief Candle</div><div class="ep-note">Vie accélérée, belle histoire</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">10</span><div class="ep-info"><div class="ep-title">Thor's Hammer</div><div class="ep-note">Première apparition Thor !</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">11</span><div class="ep-info"><div class="ep-title">The Torment of Tantalus</div><div class="ep-note">Première porte des étoiles sur Terre</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">12</span><div class="ep-info"><div class="ep-title">Bloodlines</div><div class="ep-note">Teal'c retourne sur Chulak pour sa famille</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">13</span><div class="ep-info"><div class="ep-title">Fire and Water</div><div class="ep-note">Daniel mort/remplacé par alien, bof</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">14</span><div class="ep-info"><div class="ep-title">Hathor</div><div class="ep-note">Déesse Goa'uld en Égypte, mauvais</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">15</span><div class="ep-info"><div class="ep-title">Singularity</div><div class="ep-note">Cassandra, petite fille sauvée, arc important</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">16</span><div class="ep-info"><div class="ep-title">Cor-ai</div><div class="ep-note">Teal'c jugé pour ses crimes, classique</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">17</span><div class="ep-info"><div class="ep-title">Enigma</div><div class="ep-note">Tollans sauvés, intro race avancée</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">18</span><div class="ep-info"><div class="ep-title">Solitudes</div><div class="ep-note">Jack/Sam coincés en Antarctique, début arc</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">19</span><div class="ep-info"><div class="ep-title">Tin Man</div><div class="ep-note">Équipe dupliquée en robots, sympa</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">20</span><div class="ep-info"><div class="ep-title">There But for the Grace of God</div><div class="ep-note">Réalité parallèle, Daniel découvre danger</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">21-22</span><div class="ep-info"><div class="ep-title">Politics / Within the Serpent's Grasp</div><div class="ep-note">FINALE - Attaque Goa'uld sur Terre imminente !</div></div><span class="ep-badge badge-must">Essentiel</span></div>
        </div></div>
        
        <div class="season"><h2 class="season-title">Saison 2 (1998-1999)</h2><div class="episodes">
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">01-02</span><div class="ep-info"><div class="ep-title">The Serpent's Lair / In the Line of Duty</div><div class="ep-note">Suite attaque Terre, sauvetage, mort Kawalsky</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">03</span><div class="ep-info"><div class="ep-title">Prisoners</div><div class="ep-note">Planète prison, introduction Linea</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">04</span><div class="ep-info"><div class="ep-title">The Gamekeeper</div><div class="ep-note">Réalité virtuelle souvenirs, moyen</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">05</span><div class="ep-info"><div class="ep-title">Need</div><div class="ep-note">Daniel accro à sarcophage Goa'uld</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">06</span><div class="ep-info"><div class="ep-title">Thor's Chariot</div><div class="ep-note">Retour Thor, vrai contact Asgard</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">07</span><div class="ep-info"><div class="ep-title">Message in a Bottle</div><div class="ep-note">Alien possession O'Neill, filler</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">08</span><div class="ep-info"><div class="ep-title">Family</div><div class="ep-note">Teal'c sauve son fils Rya'c</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">09</span><div class="ep-info"><div class="ep-title">Secrets</div><div class="ep-note">Apophis cherche son fils, révélations</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">10</span><div class="ep-info"><div class="ep-title">Bane</div><div class="ep-note">Teal'c infecté par insecte alien</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">11</span><div class="ep-info"><div class="ep-title">The Tok'ra (Part 1)</div><div class="ep-note">Introduction Tok'ra !</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">12</span><div class="ep-info"><div class="ep-title">The Tok'ra (Part 2)</div><div class="ep-note">Suite, alliance avec Tok'ra</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">13</span><div class="ep-info"><div class="ep-title">Spirits</div><div class="ep-note">Aliens invisibles type esprits, moyen</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">14</span><div class="ep-info"><div class="ep-title">Touchstone</div><div class="ep-note">Dispositif météo volé, intrigue terre</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">15</span><div class="ep-info"><div class="ep-title">A Matter of Time</div><div class="ep-note">Trou noir menace SGC, épisode intense</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">16</span><div class="ep-info"><div class="ep-title">The Fifth Race</div><div class="ep-note">O'Neill télécharge base Anciens, super épisode</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">17</span><div class="ep-info"><div class="ep-title">Serpent's Song</div><div class="ep-note">Apophis capturé et torturé</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">18</span><div class="ep-info"><div class="ep-title">Holiday</div><div class="ep-note">Échange corps Daniel/Ma'chello, drôle</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">19</span><div class="ep-info"><div class="ep-title">One False Step</div><div class="ep-note">Aliens innocents, erreur de l'équipe</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">20</span><div class="ep-info"><div class="ep-title">Show and Tell</div><div class="ep-note">Alien invisible révèle danger Réplicateurs</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">21-22</span><div class="ep-info"><div class="ep-title">Out of Mind / Into the Fire</div><div class="ep-note">FINALE - Cryogénisés, Hathor revient</div></div><span class="ep-badge badge-must">Essentiel</span></div>
        </div></div>
        
        <div class="stats">
            <p>Résumé SG-1 (Saisons 1-2)</p>
            <div class="stats-grid">
                <div class="stat"><div class="stat-num stat-must" id="count-must">0</div><div class="stat-label">À voir absolument</div></div>
                <div class="stat"><div class="stat-num stat-important" id="count-important">0</div><div class="stat-label">Importants</div></div>
                <div class="stat"><div class="stat-num stat-skip" id="count-optional">0</div><div class="stat-label">Optionnels</div></div>
            </div>
            <p style="margin-top: 15px; font-size: 0.85rem; color: #666;">Saisons 3-10 à venir...</p>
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

module.exports = { SG1_HTML };