// Cloudflare Worker - Apps Dashboard + Stargate Guides
// Deploy: wrangler deploy

// ============================================
// DASHBOARD PORTAIL
// ============================================
const HTML_CONTENT = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>🚀 Portail Clawd - Toutes les Apps</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        :root {
            --bg-primary: #0f0f1a;
            --bg-secondary: #1a1a2e;
            --bg-card: rgba(255,255,255,0.03);
            --border: rgba(255,255,255,0.08);
            --text-primary: #ffffff;
            --text-secondary: #a0a0b0;
            --accent: #00d4ff;
            --accent-gradient: linear-gradient(135deg, #00d4ff 0%, #7b68ee 100%);
            --success: #00ff88;
            --warning: #ffd700;
        }
        body {
            font-family: 'Inter', system-ui, sans-serif;
            background: var(--bg-primary);
            min-height: 100vh;
            color: var(--text-primary);
            line-height: 1.6;
        }
        .header {
            background: linear-gradient(180deg, var(--bg-secondary) 0%, var(--bg-primary) 100%);
            padding: 60px 20px 40px;
            text-align: center;
            border-bottom: 1px solid var(--border);
        }
        .header h1 {
            font-size: 3rem;
            font-weight: 700;
            margin-bottom: 10px;
            background: var(--accent-gradient);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .header p {
            color: var(--text-secondary);
            font-size: 1.1rem;
            max-width: 600px;
            margin: 0 auto;
        }
        .search-container {
            max-width: 600px;
            margin: 30px auto 0;
            position: relative;
        }
        .search-input {
            width: 100%;
            padding: 15px 25px 15px 50px;
            background: var(--bg-card);
            border: 1px solid var(--border);
            border-radius: 50px;
            color: var(--text-primary);
            font-size: 1rem;
            outline: none;
            transition: all 0.3s;
        }
        .search-input:focus {
            border-color: var(--accent);
            box-shadow: 0 0 20px rgba(0,212,255,0.2);
        }
        .search-icon {
            position: absolute;
            left: 20px;
            top: 50%;
            transform: translateY(-50%);
            font-size: 1.2rem;
            opacity: 0.5;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 40px 20px;
        }
        .category {
            margin-bottom: 50px;
        }
        .category-header {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 25px;
            padding-bottom: 15px;
            border-bottom: 1px solid var(--border);
        }
        .category-icon {
            font-size: 1.8rem;
        }
        .category-title {
            font-size: 1.5rem;
            font-weight: 600;
        }
        .category-count {
            margin-left: auto;
            background: var(--bg-card);
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 0.85rem;
            color: var(--text-secondary);
        }
        .app-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
            gap: 20px;
        }
        .app-card {
            background: var(--bg-card);
            border: 1px solid var(--border);
            border-radius: 16px;
            padding: 25px;
            transition: all 0.3s ease;
            text-decoration: none;
            color: inherit;
            display: flex;
            flex-direction: column;
            position: relative;
            overflow: hidden;
        }
        .app-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 3px;
            background: var(--accent-gradient);
            opacity: 0;
            transition: opacity 0.3s;
        }
        .app-card:hover {
            transform: translateY(-5px);
            border-color: rgba(0,212,255,0.3);
            box-shadow: 0 20px 40px rgba(0,0,0,0.3);
        }
        .app-card:hover::before {
            opacity: 1;
        }
        .app-card.hidden {
            display: none;
        }
        .app-header {
            display: flex;
            align-items: flex-start;
            gap: 15px;
            margin-bottom: 15px;
        }
        .app-icon {
            width: 50px;
            height: 50px;
            background: linear-gradient(135deg, rgba(0,212,255,0.2) 0%, rgba(123,104,238,0.2) 100%);
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.8rem;
            flex-shrink: 0;
        }
        .app-title-wrap {
            flex: 1;
        }
        .app-title {
            font-size: 1.2rem;
            font-weight: 600;
            margin-bottom: 5px;
        }
        .app-status {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-size: 0.75rem;
            color: var(--success);
        }
        .status-dot {
            width: 6px;
            height: 6px;
            background: var(--success);
            border-radius: 50%;
            animation: pulse 2s infinite;
        }
        @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.4; }
        }
        .app-desc {
            color: var(--text-secondary);
            font-size: 0.9rem;
            line-height: 1.5;
            margin-bottom: 20px;
            flex: 1;
        }
        .app-footer {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding-top: 15px;
            border-top: 1px solid var(--border);
        }
        .app-tags {
            display: flex;
            gap: 8px;
            flex-wrap: wrap;
        }
        .tag {
            padding: 4px 12px;
            background: rgba(0,212,255,0.1);
            border-radius: 20px;
            font-size: 0.75rem;
            color: var(--accent);
        }
        .app-arrow {
            font-size: 1.2rem;
            opacity: 0.5;
            transition: all 0.3s;
        }
        .app-card:hover .app-arrow {
            opacity: 1;
            transform: translateX(5px);
        }
        .empty-state {
            text-align: center;
            padding: 60px 20px;
            color: var(--text-secondary);
        }
        .empty-state .icon {
            font-size: 4rem;
            margin-bottom: 20px;
            opacity: 0.5;
        }
        .footer {
            text-align: center;
            padding: 40px 20px;
            border-top: 1px solid var(--border);
            color: var(--text-secondary);
            font-size: 0.9rem;
        }
        .footer a {
            color: var(--accent);
            text-decoration: none;
        }
        @media (max-width: 768px) {
            .header h1 { font-size: 2rem; }
            .app-grid { grid-template-columns: 1fr; }
            .category-header { flex-wrap: wrap; }
        }
    </style>
</head>
<body>
    <header class="header">
        <h1>🚀 Portail Clawd</h1>
        <p>Toutes les applications en un seul endroit — accessibles partout, tout le temps</p>
        <div class="search-container">
            <span class="search-icon">🔍</span>
            <input type="text" class="search-input" placeholder="Rechercher une app..." id="searchInput">
        </div>
    </header>
    
    <main class="container">
        <section class="category">
            <div class="category-header">
                <span class="category-icon">🎬</span>
                <h2 class="category-title">Entertainment</h2>
                <span class="category-count">5 apps</span>
            </div>
            <div class="app-grid" data-category="entertainment">
                <a href="https://connect4-game.clawdgtko-2a7.workers.dev" class="app-card" data-search="connect4 puissance4 jeu game strategie" target="_blank">
                    <div class="app-header">
                        <div class="app-icon">🔴</div>
                        <div class="app-title-wrap">
                            <div class="app-title">Puissance 4</div>
                            <div class="app-status"><div class="status-dot"></div>En ligne</div>
                        </div>
                    </div>
                    <p class="app-desc">Jeu de stratégie à 2 joueurs. Alignes 4 pions pour gagner ! Scores persistants sur D1.</p>
                    <div class="app-footer">
                        <div class="app-tags">
                            <span class="tag">D1 Database</span>
                            <span class="tag">Stratégie</span>
                        </div>
                        <span class="app-arrow">→</span>
                    </div>
                </a>
                
                <a href="https://tictactoe-game.clawdgtko-2a7.workers.dev" class="app-card" data-search="tictactoe morpion jeu game xo" target="_blank">
                    <div class="app-header">
                        <div class="app-icon">⭕</div>
                        <div class="app-title-wrap">
                            <div class="app-title">TicTacToe</div>
                            <div class="app-status"><div class="status-dot"></div>En ligne</div>
                        </div>
                    </div>
                    <p class="app-desc">Jeu de morpion moderne avec animations. 2 joueurs, scores persistants, déploiement auto via GitHub.</p>
                    <div class="app-footer">
                        <div class="app-tags">
                            <span class="tag">Cloudflare Worker</span>
                            <span class="tag">GitHub Actions</span>
                        </div>
                        <span class="app-arrow">→</span>
                    </div>
                </a>
                
                <a href="/stargate" class="app-card" data-search="stargate atlantis guide séries tv episodes sci-fi">
                    <div class="app-header">
                        <div class="app-icon">🌌</div>
                        <div class="app-title-wrap">
                            <div class="app-title">Stargate Atlantis Guide</div>
                            <div class="app-status"><div class="status-dot"></div>En ligne</div>
                        </div>
                    </div>
                    <p class="app-desc">Guide complet des 5 saisons avec filtres multi-sélection. Sache exactement quels épisodes regarder et lesquels sauter.</p>
                    <div class="app-footer">
                        <div class="app-tags">
                            <span class="tag">100 épisodes</span>
                            <span class="tag">Sci-Fi</span>
                        </div>
                        <span class="app-arrow">→</span>
                    </div>
                </a>
                
                <a href="/sg1" class="app-card" data-search="stargate sg-1 sg1 guide séries tv episodes jack o'neill">
                    <div class="app-header">
                        <div class="app-icon">⭕</div>
                        <div class="app-title-wrap">
                            <div class="app-title">Stargate SG-1 Guide</div>
                            <div class="app-status"><div class="status-dot"></div>En ligne</div>
                        </div>
                    </div>
                    <p class="app-desc">La série culte de 10 saisons. Guide des épisodes essentiels avec Jack O'Neill, Daniel Jackson, Carter et Teal'c.</p>
                    <div class="app-footer">
                        <div class="app-tags">
                            <span class="tag">214 épisodes</span>
                            <span class="tag">Classique</span>
                        </div>
                        <span class="app-arrow">→</span>
                    </div>
                </a>
                
                <a href="/universe" class="app-card" data-search="stargate universe sgu guide séries tv destiny sombre">
                    <div class="app-header">
                        <div class="app-icon">🌠</div>
                        <div class="app-title-wrap">
                            <div class="app-title">Stargate Universe Guide</div>
                            <div class="app-status"><div class="status-dot"></div>En ligne</div>
                        </div>
                    </div>
                    <p class="app-desc">Le Stargate le plus sombre et mature. 2 saisons sur le vaisseau Destiny, perdu dans l'univers lointain.</p>
                    <div class="app-footer">
                        <div class="app-tags">
                            <span class="tag">40 épisodes</span>
                            <span class="tag">Drame</span>
                        </div>
                        <span class="app-arrow">→</span>
                    </div>
                </a>
            </div>
        </section>
        
        <section class="category">
            <div class="category-header">
                <span class="category-icon">⚡</span>
                <h2 class="category-title">Productivité</h2>
                <span class="category-count">2 apps</span>
            </div>
            <div class="app-grid" data-category="productivity">
                <a href="/calc-saas" class="app-card" data-search="calc saas mrr arr churn ltv cac calculatrice revenue business">
                    <div class="app-header">
                        <div class="app-icon">🧮</div>
                        <div class="app-title-wrap">
                            <div class="app-title">Calc SaaS</div>
                            <div class="app-status"><div class="status-dot"></div>En ligne</div>
                        </div>
                    </div>
                    <p class="app-desc">Calculatrice métriques SaaS : MRR, ARR, Churn, LTV, CAC. Projections et ratios pour optimiser ton business.</p>
                    <div class="app-footer">
                        <div class="app-tags">
                            <span class="tag">Business</span>
                            <span class="tag">Métriques</span>
                        </div>
                        <span class="app-arrow">→</span>
                    </div>
                </a>
                
                <a href="/config-editor" class="app-card" data-search="config editor soul heartbeat markdown éditeur configuration">
                    <div class="app-header">
                        <div class="app-icon">⚙️</div>
                        <div class="app-title-wrap">
                            <div class="app-title">Config Editor</div>
                            <div class="app-status"><div class="status-dot"></div>En ligne</div>
                        </div>
                    </div>
                    <p class="app-desc">Éditeur de SOUL.md et HEARTBEAT.md avec historique complet et rollback. Persistance R2/D1.</p>
                    <div class="app-footer">
                        <div class="app-tags">
                            <span class="tag">Config</span>
                            <span class="tag">Versioning</span>
                        </div>
                        <span class="app-arrow">→</span>
                    </div>
                </a>
            </div>
        </section>
        
        <section class="category">
            <div class="category-header">
                <span class="category-icon">🛠️</span>
                <h2 class="category-title">Outils</h2>
                <span class="category-count">0 app</span>
            </div>
            <div class="empty-state">
                <div class="icon">🔧</div>
                <p>Des outils pratiques en développement...</p>
            </div>
        </section>
    </main>
    
    <footer class="footer">
        <p>🚀 Déployé sur <a href="https://workers.cloudflare.com" target="_blank">Cloudflare Workers</a> • Edge Network mondial</p>
        <p style="margin-top: 10px; font-size: 0.8rem;">URL permanente: <code>https://apps-gtworkspace.clawdgtko-2a7.workers.dev</code></p>
    </footer>
    
    <script>
        const searchInput = document.getElementById('searchInput');
        const appCards = document.querySelectorAll('.app-card');
        
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            
            appCards.forEach(card => {
                const searchData = card.dataset.search.toLowerCase();
                const title = card.querySelector('.app-title').textContent.toLowerCase();
                const desc = card.querySelector('.app-desc').textContent.toLowerCase();
                
                if (query === '' || searchData.includes(query) || title.includes(query) || desc.includes(query)) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    </script>
</body>
</html>`;

// ============================================
// STARGATE ATLANTIS GUIDE
// ============================================
const STARGATE_HTML = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Stargate Atlantis - Guide des Épisodes</title>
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
        .nav a { color: #00d4ff; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }
        h1 {
            text-align: center;
            font-size: 2rem;
            margin-bottom: 10px;
            background: linear-gradient(90deg, #00d4ff, #7b68ee);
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
        .season-title { font-size: 1.3rem; margin-bottom: 15px; padding-left: 10px; border-left: 4px solid #00d4ff; }
        .episodes { display: grid; gap: 8px; }
        .episode { display: grid; grid-template-columns: 50px 1fr auto; align-items: center; padding: 12px 15px; background: rgba(255,255,255,0.03); border-radius: 10px; border-left: 4px solid transparent; transition: all 0.3s; }
        .episode:hover { background: rgba(255,255,255,0.08); transform: translateX(5px); }
        .episode.must-watch { border-left-color: #00ff88; background: linear-gradient(90deg, rgba(0,255,136,0.1) 0%, rgba(255,255,255,0.03) 100%); }
        .episode.important { border-left-color: #ffd700; background: linear-gradient(90deg, rgba(255,215,0,0.1) 0%, rgba(255,255,255,0.03) 100%); }
        .episode.optional { border-left-color: #ff6b6b; opacity: 0.7; }
        .episode.optional:hover { opacity: 1; }
        .ep-num { font-weight: bold; color: #00d4ff; font-size: 0.9rem; }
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
        <h1>🌌 Stargate Atlantis</h1>
        <p class="subtitle">Guide des épisodes - Lequel regarder, lequel sauter</p>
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
        <div class="season"><h2 class="season-title">Saison 1</h2><div class="episodes">
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">1-2</span><div class="ep-info"><div class="ep-title">Rising</div><div class="ep-note">Le début de l'aventure, introduction de toute l'équipe</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">03</span><div class="ep-info"><div class="ep-title">Hide and Seek</div><div class="ep-note">Filler avec un fantôme, skipable</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">04</span><div class="ep-info"><div class="ep-title">Thirty-Eight Minutes</div><div class="ep-note">Premier vrai danger, tension max</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">05</span><div class="ep-info"><div class="ep-title">Suspicion</div><div class="ep-note">Premiers Wraiths, découverte ennemie</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">10-11</span><div class="ep-info"><div class="ep-title">The Storm / The Eye</div><div class="ep-note">Double épisode génial, tension + action</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">13</span><div class="ep-info"><div class="ep-title">Hot Zone</div><div class="ep-note">Virus nanite, fondamental pour la suite !</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">16</span><div class="ep-info"><div class="ep-title">The Brotherhood</div><div class="ep-note">ZPM, essentiel pour l'intrigue principale</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">19-20</span><div class="ep-info"><div class="ep-title">The Siege</div><div class="ep-note">FINALE S1 - Bataille épique contre les Wraiths</div></div><span class="ep-badge badge-must">Essentiel</span></div>
        </div></div>
        <div class="stats">
            <p>Résumé S1 (simplifié)</p>
            <div class="stats-grid">
                <div class="stat"><div class="stat-num stat-must" id="count-must">0</div><div class="stat-label">À voir absolument</div></div>
                <div class="stat"><div class="stat-num stat-important" id="count-important">0</div><div class="stat-label">Importants</div></div>
                <div class="stat"><div class="stat-num stat-skip" id="count-optional">0</div><div class="stat-label">Optionnels</div></div>
            </div>
        </div>
    </div>
    <script>
        let activeFilters = new Set(['all']);
        function toggleFilter(type) {
            const btn = event.target;
            if (type === 'all') { activeFilters.clear(); activeFilters.add('all'); document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); }
            else { if (activeFilters.has('all')) { activeFilters.delete('all'); document.querySelector('.filter-btn[data-type="all"]').classList.remove('active'); }
                if (activeFilters.has(type)) { activeFilters.delete(type); btn.classList.remove('active'); if (activeFilters.size === 0) { activeFilters.add('all'); document.querySelector('.filter-btn[data-type="all"]').classList.add('active'); }}
                else { activeFilters.add(type); btn.classList.add('active'); }}
            applyFilters();
        }
        function applyFilters() { document.querySelectorAll('.episode').forEach(ep => { if (activeFilters.has('all') || activeFilters.has(ep.dataset.type)) ep.classList.remove('hidden'); else ep.classList.add('hidden'); }); }
        function updateStats() { document.getElementById('count-must').textContent = document.querySelectorAll('.episode.must-watch').length; document.getElementById('count-important').textContent = document.querySelectorAll('.episode.important').length; document.getElementById('count-optional').textContent = document.querySelectorAll('.episode.optional').length; }
        updateStats();
    </script>
</body>
</html>`;

// ============================================
// STARGATE SG-1 GUIDE
// ============================================
const SG1_HTML = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Stargate SG-1 - Guide</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', system-ui, sans-serif; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); min-height: 100vh; color: #e0e0e0; padding: 20px; }
        .container { max-width: 900px; margin: 0 auto; }
        .nav { margin-bottom: 20px; }
        .nav a { color: #ffd700; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }
        h1 { text-align: center; font-size: 2rem; margin-bottom: 10px; background: linear-gradient(90deg, #ffd700, #ff6b6b); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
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
        
        <div class="season"><h2 class="season-title">Saison 1 (1997-1998) - 21 épisodes</h2><div class="episodes">
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">1-2</span><div class="ep-info"><div class="ep-title">Children of the Gods</div><div class="ep-note">Le pilote ! Introduction SG-1, Apophis enlève Sha're</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">03</span><div class="ep-info"><div class="ep-title">The Enemy Within</div><div class="ep-note">Kawalsky possédé par un Goa'uld, filler</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">04</span><div class="ep-info"><div class="ep-title">Emancipation</div><div class="ep-note">Planète tribale sexiste, épisode faible</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">05</span><div class="ep-info"><div class="ep-title">The Broca Divide</div><div class="ep-note">Virus primitives, introduction Dr Janet Fraiser</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">06</span><div class="ep-info"><div class="ep-title">The First Commandment</div><div class="ep-note">Connor devient dieu d'une tribu, moyen</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">07</span><div class="ep-info"><div class="ep-title">Cold Lazarus</div><div class="ep-note">Jack alien découvre sa femme et son fils</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">08</span><div class="ep-info"><div class="ep-title">The Nox</div><div class="ep-note">Découverte des Nox, race pacifiste avancée</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">09</span><div class="ep-info"><div class="ep-title">Brief Candle</div><div class="ep-note">Vie accélérée, belle histoire tragique</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">10</span><div class="ep-info"><div class="ep-title">Thor's Hammer</div><div class="ep-note">Première apparition de Thor (mention)</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">11</span><div class="ep-info"><div class="ep-title">The Torment of Tantalus</div><div class="ep-note">Première porte des étoiles sur Terre</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">12</span><div class="ep-info"><div class="ep-title">Bloodlines</div><div class="ep-note">Teal'c retourne sur Chulak pour sauver sa famille</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">13</span><div class="ep-info"><div class="ep-title">Fire and Water</div><div class="ep-note">Daniel mort/remplacé par alien, bof</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">14</span><div class="ep-info"><div class="ep-title">Hathor</div><div class="ep-note">Déesse Goa'uld en Égypte, épisode nul</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">15</span><div class="ep-info"><div class="ep-title">Singularity</div><div class="ep-note">Cassandra, petite fille sauvée, arc important</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">16</span><div class="ep-info"><div class="ep-title">Cor-ai</div><div class="ep-note">Teal'c jugé pour ses crimes par les Byrsa</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">17</span><div class="ep-info"><div class="ep-title">Enigma</div><div class="ep-note">Tollans sauvés, intro race technologique</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">18</span><div class="ep-info"><div class="ep-title">Solitudes</div><div class="ep-note">Jack/Sam coincés en Antarctique, début arc</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">19</span><div class="ep-info"><div class="ep-title">Tin Man</div><div class="ep-note">Équipe dupliquée en androïdes, sympa</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">20</span><div class="ep-info"><div class="ep-title">There But for the Grace of God</div><div class="ep-note">Réalité parallèle, Daniel découvre danger imminent</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">21</span><div class="ep-info"><div class="ep-title">Politics</div><div class="ep-note">Clip show avant finale, discussions politiques</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">22</span><div class="ep-info"><div class="ep-title">Within the Serpent's Grasp</div><div class="ep-note">FINALE - SG-1 désobéit, attaque Goa'uld imminente !</div></div><span class="ep-badge badge-must">Essentiel</span></div>
        </div></div>
        
        <div class="season"><h2 class="season-title">Saison 2 (1998-1999) - 22 épisodes</h2><div class="episodes">
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">01-02</span><div class="ep-info"><div class="ep-title">The Serpent's Lair / In the Line of Duty</div><div class="ep-note">Suite attaque Terre, sauvetage, mort Kawalsky</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">03</span><div class="ep-info"><div class="ep-title">Prisoners</div><div class="ep-note">Planète prison, introduction Linea "La Peste"</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">04</span><div class="ep-info"><div class="ep-title">The Gamekeeper</div><div class="ep-note">Réalité virtuelle souvenirs passés, moyen</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">05</span><div class="ep-info"><div class="ep-title">Need</div><div class="ep-note">Daniel accro au sarcophage Goa'uld</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">06</span><div class="ep-info"><div class="ep-title">Thor's Chariot</div><div class="ep-note">Retour Thor, vrai contact Asgard, enlèvement</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">07</span><div class="ep-info"><div class="ep-title">Message in a Bottle</div><div class="ep-note">Alien possession O'Neill, filler</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">08</span><div class="ep-info"><div class="ep-title">Family</div><div class="ep-note">Teal'c sauve son fils Rya'c de l'empoisonnement</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">09</span><div class="ep-info"><div class="ep-title">Secrets</div><div class="ep-note">Apophis cherche son fils, Heru'ur attaque</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">10</span><div class="ep-info"><div class="ep-title">Bane</div><div class="ep-note">Teal'c infecté par insecte alien, alliance militaire</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">11</span><div class="ep-info"><div class="ep-title">The Tok'ra (Part 1)</div><div class="ep-note">Introduction Tok'ra, résistance Goa'uld</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">12</span><div class="ep-info"><div class="ep-title">The Tok'ra (Part 2)</div><div class="ep-note">Suite, alliance avec Tok'ra, révélations</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">13</span><div class="ep-info"><div class="ep-title">Spirits</div><div class="ep-note">Aliens invisibles type esprits, moyen</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">14</span><div class="ep-info"><div class="ep-title">Touchstone</div><div class="ep-note">Dispositif météo volé, intrigue terre-NID</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">15</span><div class="ep-info"><div class="ep-title">A Matter of Time</div><div class="ep-note">Trou noir menace SGC, temps relatif, intense</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">16</span><div class="ep-info"><div class="ep-title">The Fifth Race</div><div class="ep-note">O'Neill télécharge base Anciens, Asgard aide</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">17</span><div class="ep-info"><div class="ep-title">Serpent's Song</div><div class="ep-note">Apophis capturé et torturé par Sokar</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">18</span><div class="ep-info"><div class="ep-title">Holiday</div><div class="ep-note">Échange corps Daniel/Ma'chello, drôle</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">19</span><div class="ep-info"><div class="ep-title">One False Step</div><div class="ep-note">Aliens innocents, erreur de l'équipe</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">20</span><div class="ep-info"><div class="ep-title">Show and Tell</div><div class="ep-note">Alien invisible révèle danger Réplicateurs</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">21</span><div class="ep-info"><div class="ep-title">Out of Mind</div><div class="ep-note">Clip show, équipe cryogénisée, récap</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">22</span><div class="ep-info"><div class="ep-title">Into the Fire</div><div class="ep-note">FINALE - Hathor torture SG-1, sauvetage</div></div><span class="ep-badge badge-must">Essentiel</span></div>
        </div></div>
        
        <div class="season"><h2 class="season-title">Saison 3 (1999-2000) - 22 épisodes</h2><div class="episodes">
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">01-02</span><div class="ep-info"><div class="ep-title">Into the Fire / Seth</div><div class="ep-note">Suite finale S2, sauvetage par Tok'ra, nouvelle menace</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">03</span><div class="ep-info"><div class="ep-title">Fair Game</div><div class="ep-note">Carter devient premier ministre, protocole Asgard</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">04</span><div class="ep-info"><div class="ep-title">Legacy</div><div class="ep-note">Machello contre Goa'uld, Daniel hérite</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">05</span><div class="ep-info"><div class="ep-title">Learning Curve</div><div class="ep-note">Enfants super intelligents, pas mémorable</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">06</span><div class="ep-info"><div class="ep-title">Point of View</div><div class="ep-note">Réalité alternative Carter/O'Neill mariés</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">07</span><div class="ep-info"><div class="ep-title">Deadman Switch</div><div class="ep-note">Bounty hunter alien capture SG-1, moyen</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">08</span><div class="ep-info"><div class="ep-title">Rules of Engagement</div><div class="ep-note">Recrues soldats piégées par faux dieu</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">09</span><div class="ep-info"><div class="ep-title">Forever in a Day</div><div class="ep-note">Daniel voit Sha're mourir, vision</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">10</span><div class="ep-info"><div class="ep-title">Past and Present</div><div class="ep-note">Linea réapparaît amnésique, filler</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">11</span><div class="ep-info"><div class="ep-title">Jolinar's Memories</div><div class="ep-note">Souvenirs Tok'ra, mission sur Netu</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">12</span><div class="ep-info"><div class="ep-title">The Devil You Know</div><div class="ep-note">Suite, Sokar torture, évasion</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">13</span><div class="ep-info"><div class="ep-title">Foothold</div><div class="ep-note">Aliens envahissent SGC, mimétisme</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">14</span><div class="ep-info"><div class="ep-title">Pretense</div><div class="ep-note">Skaara jugé, récupération scarabée</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">15</span><div class="ep-info"><div class="ep-title">Urgo</div><div class="ep-note">O'Neill avec entité comique dans la tête</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">16</span><div class="ep-info"><div class="ep-title">A Hundred Days</div><div class="ep-note">O'Neill coincé 100 jours sur planète</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">17</span><div class="ep-info"><div class="ep-title">Shades of Grey</div><div class="ep-note">O'Neill joue double jeu avec NID</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">18</span><div class="ep-info"><div class="ep-title">New Ground</div><div class="ep-note">Conflit religieux, évolution interdite</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">19</span><div class="ep-info"><div class="ep-title">Maternal Instinct</div><div class="ep-note">Harcesis (fils Daniel/Sha're) retrouvé</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">20</span><div class="ep-info"><div class="ep-title">Crystal Skull</div><div class="ep-note">Daniel invisible, grand-père réapparaît</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">21</span><div class="ep-info"><div class="ep-title">Nemesis</div><div class="ep-note">Premiers Réplicateurs, vaisseau Asgard</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">22</span><div class="ep-info"><div class="ep-title">Small Victories</div><div class="ep-note">FINALE - Réplicateurs sur Terre, Thor</div></div><span class="ep-badge badge-must">Essentiel</span></div>
        </div></div>

        <div class="season"><h2 class="season-title">Saison 4 (2000-2001) - 22 épisodes</h2><div class="episodes">
            <div class="episode optional" data-type="optional"><span class="ep-num">01</span><div class="ep-info"><div class="ep-title">The Other Side</div><div class="ep-note">Guerre nucléaire, alliance douteuse</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">02</span><div class="ep-info"><div class="ep-title">Upgrades</div><div class="ep-note">Armbands Tok'ra, super-pouvoirs temporaires</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">03</span><div class="ep-info"><div class="ep-title">Crossroads</div><div class="ep-note">Shan'auc veut libérer symbiote de Teal'c</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">04</span><div class="ep-info"><div class="ep-title">Divide and Conquer</div><div class="ep-note">Za'tarc détectés, mind control Goa'uld</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">05</span><div class="ep-info"><div class="ep-title">Window of Opportunity</div><div class="ep-note">Boucle temporelle hilarante avec O'Neill</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">06</span><div class="ep-info"><div class="ep-title">Watergate</div><div class="ep-note">Porte sous-marine, base russe découverte</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">07</span><div class="ep-info"><div class="ep-title">The First Ones</div><div class="ep-note">Daniel capture Unas, origines Goa'uld</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">08</span><div class="ep-info"><div class="ep-title">Scorched Earth</div><div class="ep-note">Terraforming, conflit aliens vs réfugiés</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">09</span><div class="ep-info"><div class="ep-title">Beneath the Surface</div><div class="ep-note">Amnésie, travail forcé, oubli identité</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">10</span><div class="ep-info"><div class="ep-title">Point of No Return</div><div class="ep-note">Fou connaît les Goa'uld, message alien</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">11</span><div class="ep-info"><div class="ep-title">Tangent</div><div class="ep-note">Glider Goa'uld piégé, O'Neill/Teal'c coincés</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">12</span><div class="ep-info"><div class="ep-title">The Serpent's Venom</div><div class="ep-note">Conflit Apophis vs Heru'ur, intrigue Tok'ra</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">13</span><div class="ep-info"><div class="ep-title">Chain Reaction</div><div class="ep-note">Général Hammond démissionne, enquête</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">14</span><div class="ep-info"><div class="ep-title">2010</div><div class="ep-note">Futur 2010, alliance Aschen, dystopie</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">15</span><div class="ep-info"><div class="ep-title">Absolute Power</div><div class="ep-note">Harsesis donne pouvoirs à Daniel, danger</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">16</span><div class="ep-info"><div class="ep-title">The Light</div><div class="ep-info"><div class="ep-note">Drogue addictive, dépendance lumière</div></div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">17</span><div class="ep-info"><div class="ep-title">Entity</div><div class="ep-note">Virus alien prend contrôle Carter, possède</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">18</span><div class="ep-info"><div class="ep-title">Double Jeopardy</div><div class="ep-note">Retour androïdes, planète esclaves</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">19</span><div class="ep-info"><div class="ep-title">Exodus</div><div class="ep-note">Tok'ra évacuent, planète explose</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">20</span><div class="ep-info"><div class="ep-title">Enemies</div><div class="ep-note">Apophis contrôle Réplicateurs, danger</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">21</span><div class="ep-info"><div class="ep-title">The Sentinel</div><div class="ep-note">Armure ancienne, jugement mort</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">22</span><div class="ep-info"><div class="ep-title">Meridian</div><div class="ep-note">FINALE - Daniel meurt, radiation, ascension</div></div><span class="ep-badge badge-must">Essentiel</span></div>
        </div></div>

        <div class="season"><h2 class="season-title">Saison 5 (2001-2002) - 22 épisodes</h2><div class="episodes">
            <div class="episode optional" data-type="optional"><span class="ep-num">01</span><div class="ep-info"><div class="ep-title">Redemption (Part 1)</div><div class="ep-note">Nouveau membre Jonas Quinn, Anubis attaque</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">02</span><div class="ep-info"><div class="ep-title">Redemption (Part 2)</div><div class="ep-note">Suite attaque, sauvetage, Jonas rejoint</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">03</span><div class="ep-info"><div class="ep-title">Descent</div><div class="ep-note">Vaisseau Goa'uld exploré, piège</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">04</span><div class="ep-info"><div class="ep-title">The Fifth Man</div><div class="ep-note">Cinquième membre invisible, alien déguisé</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">05</span><div class="ep-info"><div class="ep-title">The Red Sky</div><div class="ep-note">Étoile modifiée, ciel rouge, religion</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">06</span><div class="ep-info"><div class="ep-title">Rite of Passage</div><div class="ep-note">Cassandra adolescente, pouvoirs naissent</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">07</span><div class="ep-info"><div class="ep-title">Beast of Burden</div><div class="ep-note">Retour Chaka Unas, esclavage Unas</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">08</span><div class="ep-info"><div class="ep-title">The Tomb</div><div class="ep-note">Exploration tombeau, créature libérée</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">09</span><div class="ep-info"><div class="ep-title">Between Two Fires</div><div class="ep-note">Tollan conspiration, sacrifice Omoc</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">10</span><div class="ep-info"><div class="ep-title">2001</div><div class="ep-note">Retour Aschen, prévention futur</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">11</span><div class="ep-info"><div class="ep-title">Desperate Measures</div><div class="ep-note">Carter kidnappée, Goa'uld humain</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">12</span><div class="ep-info"><div class="ep-title">Wormhole X-Treme!</div><div class="ep-note">Série TV parodie Stargate, épisode culte</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">13</span><div class="ep-info"><div class="ep-title">Proving Ground</div><div class="ep-note">Recrues SGC testées, simulation combat</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">14</span><div class="ep-info"><div class="ep-title">48 Hours</div><div class="ep-note">Portée bloquée, Teal'c coincé, alliance</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">15</span><div class="ep-info"><div class="ep-title">Summit</div><div class="ep-note">Daniel infiltré Goa'uld, conspiration</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">16</span><div class="ep-info"><div class="ep-title">Last Stand</div><div class="ep-note">Suite infiltration, Tok'ra en danger</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">17</span><div class="ep-info"><div class="ep-title">Fail Safe</div><div class="ep-note">Astéroïde vers Terre, mission suicide</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">18</span><div class="ep-info"><div class="ep-title">The Warrior</div><div class="ep-note">Jaffa rébellion, nouvelle tactique</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">19</span><div class="ep-info"><div class="ep-title">Menace</div><div class="ep-note">Robots anciens réveillés, danger</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">20</span><div class="ep-info"><div class="ep-title">The Sentinel</div><div class="ep-note">Suite épisode précédent, armure</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">21</span><div class="ep-info"><div class="ep-title">Meridian</div><div class="ep-note">Récap Daniel, perte, deuil équipe</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">22</span><div class="ep-info"><div class="ep-title">Revelations</div><div class="ep-note">FINALE - Thor capturé, Anubis menace</div></div><span class="ep-badge badge-must">Essentiel</span></div>
        </div></div>

        <div class="season"><h2 class="season-title">Saison 6 (2002-2003) - 22 épisodes</h2><div class="episodes">
            <div class="episode optional" data-type="optional"><span class="ep-num">01</span><div class="ep-info"><div class="ep-title">Redemption (Part 1)</div><div class="ep-note">Jonas Quinn rejoint SG-1, Daniel parti</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">02</span><div class="ep-info"><div class="ep-title">Redemption (Part 2)</div><div class="ep-note">Suite attaque Anubis, sauvetage</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">03</span><div class="ep-info"><div class="ep-title">Descent</div><div class="ep-note">Vaisseau Goa'uld exploré</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">04</span><div class="ep-info"><div class="ep-title">Frozen</div><div class="ep-note">Ancienne congelée retrouvée, maladie</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">05</span><div class="ep-info"><div class="ep-title">Nightwalkers</div><div class="ep-note">Ville zombie Goa'uld, enquête</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">06</span><div class="ep-info"><div class="ep-title">Abyss</div><div class="ep-note">O'Neill prisonnier Ba'al, torture</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">07</span><div class="ep-info"><div class="ep-title">Shadow Play</div><div class="ep-note">Jonas retrouve professeur, conspiration</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">08</span><div class="ep-info"><div class="ep-title">The Other Guys</div><div class="ep-note">Scientifiques sauvent SG-1, comique</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">09</span><div class="ep-info"><div class="ep-title">Allegiance</div><div class="ep-note">Jaffa/Tok'ra réfugiés conflit</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">10</span><div class="ep-info"><div class="ep-title">Cure</div><div class="ep-note">Egeria mère Tok'ra retrouvée, trahison</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">11</span><div class="ep-info"><div class="ep-title">Prometheus</div><div class="ep-note">Premier vaisseau Terre volé, journalistes</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">12</span><div class="ep-info"><div class="ep-title">Unnatural Selection</div><div class="ep-note">Réplicateurs évolués, Asgard piégés</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">13</span><div class="ep-info"><div class="ep-title">Sight Unseen</div><div class="ep-note">Créatures invisibles, folie</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">14</span><div class="ep-info"><div class="ep-title">Smoke and Mirrors</div><div class="ep-note">Sénateur attaqué, clone O'Neill</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">15</span><div class="ep-info"><div class="ep-title">Paradise Lost</div><div class="ep-note">Maybourne paradis, O'Neill coincé</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">16</span><div class="ep-info"><div class="ep-title">Metamorphosis</div><div class="ep-note">Nirrti expériences génétiques</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">17</span><div class="ep-info"><div class="ep-title">Disclosure</div><div class="ep-note">Clip show, politique internationale</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">18</span><div class="ep-info"><div class="ep-title">Forsaken</div><div class="ep-note">Transport prisonnier, réfugiés</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">19</span><div class="ep-info"><div class="ep-title">The Changeling</div><div class="ep-note">Teal'c hallucinations, double vie</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">20</span><div class="ep-info"><div class="ep-title">Memento</div><div class="ep-note">Prometheus mémoire perdue, planète</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">21</span><div class="ep-info"><div class="ep-title">Prophecy</div><div class="ep-note">Jonas prophéties, virus Goa'uld</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">22</span><div class="ep-info"><div class="ep-title">Full Circle</div><div class="ep-note">FINALE - Anubis veut œil Ra, Daniel retourne</div></div><span class="ep-badge badge-must">Essentiel</span></div>
        </div></div>

        <div class="season"><h2 class="season-title">Saison 7 (2003-2004) - 22 épisodes</h2><div class="episodes">
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">01-02</span><div class="ep-info"><div class="ep-title">Fallen / Homecoming</div><div class="ep-note">Daniel de retour amnésique, Jonas quitte</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">03</span><div class="ep-info"><div class="ep-title">Fragile Balance</div><div class="ep-note">O'Neill clone 15 ans, comique</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">04</span><div class="ep-info"><div class="ep-title">Orpheus</div><div class="ep-note">Teal'c sauve fils camp Jaffa</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">05</span><div class="ep-info"><div class="ep-title">Revisions</div><div class="ep-note">Dôme protégé, IA contrôle population</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">06</span><div class="ep-info"><div class="ep-title">Lifeboat</div><div class="ep-note">Daniel possédé 12 esprits, schizophrène</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">07</span><div class="ep-info"><div class="ep-title">Enemy Mine</div><div class="ep-note">Conflit mine Unas, négociation</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">08</span><div class="ep-info"><div class="ep-title">Space Race</div><div class="ep-note">Course spatiale Carter, fun</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">09</span><div class="ep-info"><div class="ep-title">Avenger 2.0</div><div class="ep-note">Scientifique veut gloire, virus porte</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">10</span><div class="ep-info"><div class="ep-title">Birthright</div><div class="ep-note">Jaffa femmes libres, résistance</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">11</span><div class="ep-info"><div class="ep-title">Evolution (Part 1)</div><div class="ep-note">Soldats surpuissants, Anubis armée</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">12</span><div class="ep-info"><div class="ep-title">Evolution (Part 2)</div><div class="ep-note">Suite sauvetage, Bra'tac aide</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">13</span><div class="ep-info"><div class="ep-title">Grace</div><div class="ep-note">Carter seule vaisseau, réflexion</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">14</span><div class="ep-info"><div class="ep-title">Fallout</div><div class="ep-note">Jonas retour, planète instable</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">15</span><div class="ep-info"><div class="ep-title">Chimera</div><div class="ep-note">Carter petit ami, espionnage rêve</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">16</span><div class="ep-info"><div class="ep-title">Death Knell</div><div class="ep-note">Alpha site attaqué, rébellion Jaffa</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">17</span><div class="ep-info"><div class="ep-title">Heroes (Part 1)</div><div class="ep-note">Documentaire SGC, équipe filmée</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">18</span><div class="ep-info"><div class="ep-title">Heroes (Part 2)</div><div class="ep-note">Suite, perte tragique, deuil</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">19</span><div class="ep-info"><div class="ep-title">Resurrection</div><div class="ep-note">Expérience Goa'uld créature, rogue</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">20</span><div class="ep-info"><div class="ep-title">Inauguration</div><div class="ep-note">Clip show, nouveau président</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">21</span><div class="ep-info"><div class="ep-title">Lost City (Part 1)</div><div class="ep-note">Recherche Atlantide, O'Neill Ancient</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">22</span><div class="ep-info"><div class="ep-title">Lost City (Part 2)</div><div class="ep-note">FINALE - Bataille Antarctique, Anubis vaincu</div></div><span class="ep-badge badge-must">Essentiel</span></div>
        </div></div>

        <div class="season"><h2 class="season-title">Saison 8 (2004-2005) - 20 épisodes</h2><div class="episodes">
            <div class="episode optional" data-type="optional"><span class="ep-num">01-02</span><div class="ep-info"><div class="ep-title">New Order</div><div class="ep-note">Carter promue, O'Neill général, Replicators</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">03</span><div class="ep-info"><div class="ep-title">Lockdown</div><div class="ep-note">Virus ancien base, possession</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">04</span><div class="ep-info"><div class="ep-title">Zero Hour</div><div class="ep-note">Nouveau général stressé, Ba'al menace</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">05</span><div class="ep-info"><div class="ep-title">Icon</div><div class="ep-note">Guerre civile, Daniel coincé planète</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">06</span><div class="ep-info"><div class="ep-title">Avatar</div><div class="ep-note">Teal'c simulateur réalité virtuelle</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">07</span><div class="ep-info"><div class="ep-title">Affinity</div><div class="ep-note">Teal'c voisin banlieue, jalousie</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">08</span><div class="ep-info"><div class="ep-title">Covenant</div><div class="ep-note">Industrial apprend vérité, menace</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">09</span><div class="ep-info"><div class="ep-title">Sacrifices</div><div class="ep-note">Mariage Rya'c, libération femmes Jaffa</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">10</span><div class="ep-info"><div class="ep-title">Endgame</div><div class="ep-note">Tok'ra volent porte Terre, crise</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">11</span><div class="ep-info"><div class="ep-title">Gemini</div><div class="ep-note">Carter réplicatrice double méchant</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">12</span><div class="ep-info"><div class="ep-title">Prometheus Unbound</div><div class="ep-note">Prometheus attaqué, Vala introduction</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">13</span><div class="ep-info"><div class="ep-title">It's Good to Be King</div><div class="ep-note">Harry Maybourne roi, prophétie</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">14</span><div class="ep-info"><div class="ep-title">Full Alert</div><div class="ep-note">Conspiration Trust, menace interne</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">15</span><div class="ep-info"><div class="ep-title">Citizen Joe</div><div class="ep-note">Homme voit vie O'Neill, comique</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">16</span><div class="ep-info"><div class="ep-title">Reckoning (Part 1)</div><div class="ep-note">Réplicateurs attaquent système Goa'uld</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">17</span><div class="ep-info"><div class="ep-title">Reckoning (Part 2)</div><div class="ep-note">Suite, Dakara arme super weapon</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">18</span><div class="ep-info"><div class="ep-title">Threads</div><div class="ep-note">Daniel ascension, combat Anubis-Oma</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">19-20</span><div class="ep-info"><div class="ep-title">Moebius</div><div class="ep-note">FINALE - Voyage Egypte ancienne, poisson !</div></div><span class="ep-badge badge-must">Essentiel</span></div>
        </div></div>

        <div class="season"><h2 class="season-title">Saison 9 (2005-2006) - 20 épisodes</h2><div class="episodes">
            <div class="episode optional" data-type="optional"><span class="ep-num">01-02</span><div class="ep-info"><div class="ep-title">Avalon</div><div class="ep-note">Mitchell rejoint, nouvelle équipe, Ori introduction</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">03</span><div class="ep-info"><div class="ep-title">Origin</div><div class="ep-note">Religion Ori, convertisseur force</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">04</span><div class="ep-info"><div class="ep-title">The Ties That Bind</div><div class="ep-note">Vala reste enceinte, mystère</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">05</span><div class="ep-info"><div class="ep-title">The Powers That Be</div><div class="ep-note">Vala faux dieu, village menacé</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">06</span><div class="ep-info"><div class="ep-title">Beachhead</div><div class="ep-note">Super porte Ori, Prior puissant</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">07</span><div class="ep-info"><div class="ep-title">Ex Deus Machina</div><div class="ep-note">Ba'al sur Terre, homme d'affaires</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">08</span><div class="ep-info"><div class="ep-title">Babylon</div><div class="ep-note">Mitchell Jaffa réfractaire entraînement</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">09</span><div class="ep-info"><div class="ep-title">Prototype</div><div class="ep-note">Soldat super Goa'uld créé, danger</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">10</span><div class="ep-info"><div class="ep-title">The Fourth Horseman (Part 1)</div><div class="ep-note">Peste Prior, Jaffa résistance</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">11</span><div class="ep-info"><div class="ep-title">The Fourth Horseman (Part 2)</div><div class="ep-note">Suite, Orlin aide, remède</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">12</span><div class="ep-info"><div class="ep-title">Collateral Damage</div><div class="ep-note">Mitchell accusé meurtre, mémoire altérée</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">13</span><div class="ep-info"><div class="ep-title">Ripple Effect</div><div class="ep-note">Multiples SG-1 univers parallèles</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">14</span><div class="ep-info"><div class="ep-title">Stronghold</div><div class="ep-note">Teal'c capture, brainwashing, Bra'tac</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">15</span><div class="ep-info"><div class="ep-title">Ethon</div><div class="ep-note">Satellite arme Ori, planète détruite</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">16</span><div class="ep-info"><div class="ep-title">Off the Grid</div><div class="ep-note">Portes volées, lucian alliance</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">17</span><div class="ep-info"><div class="ep-title">The Scourge</div><div class="ep-note">Inspection internationale, bugs aliens</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">18</span><div class="ep-info"><div class="ep-title">Arthur's Mantle</div><div class="ep-note">Dimension parallèle, arme ancienne</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">19</span><div class="ep-info"><div class="ep-title">Crusade</div><div class="ep-note">Vala contacte depuis Ori galaxy, invasion</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">20</span><div class="ep-info"><div class="ep-title">Camelot</div><div class="ep-note">FINALE - Merlin, battle space Ori</div></div><span class="ep-badge badge-must">Essentiel</span></div>
        </div></div>

        <div class="season"><h2 class="season-title">Saison 10 (2006-2007) - 20 épisodes</h2><div class="episodes">
            <div class="episode optional" data-type="optional"><span class="ep-num">01-02</span><div class="ep-info"><div class="ep-title">Flesh and Blood / Morpheus</div><div class="ep-note">Suite battle Ori, défaite, nouvelle mission</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">03</span><div class="ep-info"><div class="ep-title">The Pegasus Project</div><div class="ep-note">Crossover Atlantis, McKay, réacteur</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">04</span><div class="ep-info"><div class="ep-title">Insiders</div><div class="ep-note">Ba'al clones, imposteur SGC</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">05</span><div class="ep-info"><div class="ep-title">Uninvited</div><div class="ep-note">Bête invisible, relations personnelles</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">06</span><div class="ep-info"><div class="ep-title">200</div><div class="ep-note">100ème épisode, Wormhole X-Treme film, culte</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">07</span><div class="ep-info"><div class="ep-title">Counterstrike</div><div class="ep-note">Jaffa détruisent Dakara, Ori réponse</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">08</span><div class="ep-info"><div class="ep-title">Memento Mori</div><div class="ep-note">Vala amnésique, fugitive Terre</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">09</span><div class="ep-info"><div class="ep-title">Company of Thieves</div><div class="ep-note">Lucian Alliance, Mitchell infiltré</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">10</span><div class="ep-info"><div class="ep-title">The Quest (Part 1)</div><div class="ep-note">Recherche arme Merlin, Daniel leader</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">11</span><div class="ep-info"><div class="ep-title">The Quest (Part 2)</div><div class="ep-note">Suite, arme trouvée, Morgana</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">12</span><div class="ep-info"><div class="ep-title">Line in the Sand</div><div class="ep-note">Arme test, village protégé</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">13</span><div class="ep-info"><div class="ep-title">The Road Not Taken</div><div class="ep-note">Carter réalité parallèle présidente</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">14</span><div class="ep-info"><div class="ep-title">The Shroud</div><div class="ep-note">Daniel récupère, plan contre Ori</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">15</span><div class="ep-info"><div class="ep-title">Bounty</div><div class="ep-note">Mitchell chasseur primes, retrouvailles</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">16</span><div class="ep-info"><div class="ep-title">Bad Guys</div><div class="ep-note">SG-1 prise otage, mauvais gars</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">17</span><div class="ep-info"><div class="ep-title">Talion</div><div class="ep-note">Bra'tac vengeance, explosion Jaffa</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">18</span><div class="ep-info"><div class="ep-title">Family Ties</div><div class="ep-note">Vala père retrouvé, arnaque</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode optional" data-type="optional"><span class="ep-num">19</span><div class="ep-info"><div class="ep-title">Dominion</div><div class="ep-note">Ba'al capture Adria, alliance</div></div><span class="ep-badge badge-skip">Optionnel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">20</span><div class="ep-info"><div class="ep-title">Unending</div><div class="ep-note">FINALE - Time loop 50 ans, fin série</div></div><span class="ep-badge badge-must">Essentiel</span></div>
        </div></div>

        <div class="stats">
            <p>Résumé SG-1 (10 saisons complètes)</p>
            <div class="stats-grid">
                <div class="stat"><div class="stat-num stat-must" id="count-must">0</div><div class="stat-label">À voir absolument</div></div>
                <div class="stat"><div class="stat-num stat-important" id="count-important">0</div><div class="stat-label">Importants</div></div>
                <div class="stat"><div class="stat-num stat-skip" id="count-optional">0</div><div class="stat-label">Optionnels</div></div>
            </div>
            <p style="margin-top: 15px; font-size: 0.85rem; color: #666;">214 épisodes • 1997-2007 • Une légende</p>
        </div>
    </div>
    <script>
        let activeFilters = new Set(['all']);
        function toggleFilter(type) {
            const btn = event.target;
            if (type === 'all') { activeFilters.clear(); activeFilters.add('all'); document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); }
            else { if (activeFilters.has('all')) { activeFilters.delete('all'); document.querySelector('.filter-btn[data-type="all"]').classList.remove('active'); }
                if (activeFilters.has(type)) { activeFilters.delete(type); btn.classList.remove('active'); if (activeFilters.size === 0) { activeFilters.add('all'); document.querySelector('.filter-btn[data-type="all"]').classList.add('active'); }}
                else { activeFilters.add(type); btn.classList.add('active'); }}
            applyFilters();
        }
        function applyFilters() { document.querySelectorAll('.episode').forEach(ep => { if (activeFilters.has('all') || activeFilters.has(ep.dataset.type)) ep.classList.remove('hidden'); else ep.classList.add('hidden'); }); }
        function updateStats() { document.getElementById('count-must').textContent = document.querySelectorAll('.episode.must-watch').length; document.getElementById('count-important').textContent = document.querySelectorAll('.episode.important').length; document.getElementById('count-optional').textContent = document.querySelectorAll('.episode.optional').length; }
        updateStats();
    </script>
</body>
</html>`;

// ============================================
// STARGATE UNIVERSE GUIDE
// ============================================
const UNIVERSE_HTML = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Stargate Universe - Guide</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', system-ui, sans-serif; background: linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 100%); min-height: 100vh; color: #e0e0e0; padding: 20px; }
        .container { max-width: 900px; margin: 0 auto; }
        .nav { margin-bottom: 20px; }
        .nav a { color: #7b68ee; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }
        h1 { text-align: center; font-size: 2rem; margin-bottom: 10px; background: linear-gradient(90deg, #7b68ee, #00d4ff); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .subtitle { text-align: center; color: #888; margin-bottom: 30px; font-size: 0.9rem; }
        .notice { background: rgba(123,104,238,0.1); border: 1px solid rgba(123,104,238,0.3); border-radius: 10px; padding: 15px; margin-bottom: 30px; text-align: center; font-size: 0.9rem; color: #a0a0b0; }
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
    </style>
</head>
<body>
    <div class="container">
        <div class="nav"><a href="/">← Retour au portail</a></div>
        <h1>🌌 Stargate Universe</h1>
        <p class="subtitle">Guide des épisodes - Le Stargate le plus sombre</p>
        <div class="notice">💡 Conseil : SGU est très différent des autres Stargate. Plus sombre, plus mature, avec beaucoup de drames personnels.</div>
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
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">08</span><div class="ep-info"><div class="ep-title">Time</div><div class="ep-note">Boucle temporelle sur planète, épisode excellent</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode important" data-type="important"><span class="ep-num">12</span><div class="ep-info"><div class="ep-title">Divided</div><div class="ep-note">Mutinerie civils vs militaires, tension max</div></div><span class="ep-badge badge-important">Important</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">13</span><div class="ep-info"><div class="ep-title">Faith</div><div class="ep-note">Planète habitable miraculeuse, dilemme moral</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">19-20</span><div class="ep-info"><div class="ep-title">Incursion (Part 1 & 2)</div><div class="ep-note">FINALE - Attaque Lucian sur Destiny, invasion</div></div><span class="ep-badge badge-must">Essentiel</span></div>
        </div></div>
        
        <div class="season"><h2 class="season-title">Saison 2 (2010)</h2><div class="episodes">
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">01-02</span><div class="ep-info"><div class="ep-title">Intervention / Aftermath</div><div class="ep-note">Suite invasion Lucian, nouveaux personnages</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">05</span><div class="ep-info"><div class="ep-title">Cloverdale</div><div class="ep-note">Scott hallucine vie idyllique, super épisode</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">08</span><div class="ep-info"><div class="ep-title">Malice</div><div class="ep-note">Simeon s'évade, vengeance sanglante</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">19</span><div class="ep-info"><div class="ep-title">Blockade</div><div class="ep-note">Destiny piégé par drones, plan audacieux</div></div><span class="ep-badge badge-must">Essentiel</span></div>
            <div class="episode must-watch" data-type="must-watch"><span class="ep-num">20</span><div class="ep-info"><div class="ep-title">Gauntlet</div><div class="ep-note">FINALE - Dernier voyage en statis, fin ouverte</div></div><span class="ep-badge badge-must">Essentiel</span></div>
        </div></div>
        
        <div class="stats">
            <p>Résumé Stargate Universe</p>
            <div class="stats-grid">
                <div class="stat"><div class="stat-num stat-must" id="count-must">0</div><div class="stat-label">À voir absolument</div></div>
                <div class="stat"><div class="stat-num stat-important" id="count-important">0</div><div class="stat-label">Importants</div></div>
                <div class="stat"><div class="stat-num stat-skip" id="count-optional">0</div><div class="stat-label">Optionnels</div></div>
            </div>
            <p style="margin-top: 15px; font-size: 0.85rem; color: #666;">2 saisons • 40 épisodes • Annulé trop tôt</p>
        </div>
    </div>
    <script>
        let activeFilters = new Set(['all']);
        function toggleFilter(type) {
            const btn = event.target;
            if (type === 'all') { activeFilters.clear(); activeFilters.add('all'); document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); }
            else { if (activeFilters.has('all')) { activeFilters.delete('all'); document.querySelector('.filter-btn[data-type="all"]').classList.remove('active'); }
                if (activeFilters.has(type)) { activeFilters.delete(type); btn.classList.remove('active'); if (activeFilters.size === 0) { activeFilters.add('all'); document.querySelector('.filter-btn[data-type="all"]').classList.add('active'); }}
                else { activeFilters.add(type); btn.classList.add('active'); }}
            applyFilters();
        }
        function applyFilters() { document.querySelectorAll('.episode').forEach(ep => { if (activeFilters.has('all') || activeFilters.has(ep.dataset.type)) ep.classList.remove('hidden'); else ep.classList.add('hidden'); }); }
        function updateStats() { document.getElementById('count-must').textContent = document.querySelectorAll('.episode.must-watch').length; document.getElementById('count-important').textContent = document.querySelectorAll('.episode.important').length; document.getElementById('count-optional').textContent = document.querySelectorAll('.episode.optional').length; }
        updateStats();
    </script>
</body>
</html>`;

// ============================================
// CALC SAAS HTML
// ============================================
const CALC_SAAS_HTML = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Calc SaaS - Métriques Business</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        :root {
            --bg-primary: #0f0f1a;
            --bg-secondary: #1a1a2e;
            --bg-card: rgba(255,255,255,0.03);
            --border: rgba(255,255,255,0.08);
            --text-primary: #ffffff;
            --text-secondary: #a0a0b0;
            --accent: #00d4ff;
            --accent-gradient: linear-gradient(135deg, #00d4ff 0%, #7b68ee 100%);
            --success: #00ff88;
            --warning: #ffd700;
            --danger: #ff6b6b;
        }
        body {
            font-family: 'Inter', system-ui, sans-serif;
            background: var(--bg-primary);
            min-height: 100vh;
            color: var(--text-primary);
            line-height: 1.6;
            padding: 20px;
        }
        .container { max-width: 1000px; margin: 0 auto; }
        .nav { margin-bottom: 20px; }
        .nav a { color: var(--accent); text-decoration: none; display: inline-flex; align-items: center; gap: 8px; font-size: 0.9rem; }
        h1 {
            text-align: center;
            font-size: 2.5rem;
            margin-bottom: 10px;
            background: var(--accent-gradient);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .subtitle { text-align: center; color: var(--text-secondary); margin-bottom: 40px; font-size: 1rem; }
        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .card {
            background: var(--bg-card);
            border: 1px solid var(--border);
            border-radius: 16px;
            padding: 25px;
        }
        .card h2 {
            font-size: 1.1rem;
            margin-bottom: 20px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .input-group {
            margin-bottom: 15px;
        }
        .input-group label {
            display: block;
            font-size: 0.85rem;
            color: var(--text-secondary);
            margin-bottom: 8px;
        }
        .input-group input {
            width: 100%;
            padding: 12px 15px;
            background: rgba(255,255,255,0.05);
            border: 1px solid var(--border);
            border-radius: 10px;
            color: var(--text-primary);
            font-size: 1rem;
            outline: none;
            transition: all 0.3s;
        }
        .input-group input:focus {
            border-color: var(--accent);
            box-shadow: 0 0 15px rgba(0,212,255,0.2);
        }
        .result {
            background: linear-gradient(135deg, rgba(0,212,255,0.1) 0%, rgba(123,104,238,0.1) 100%);
            border: 1px solid rgba(0,212,255,0.3);
            border-radius: 12px;
            padding: 20px;
            margin-top: 20px;
            text-align: center;
        }
        .result-value {
            font-size: 2rem;
            font-weight: 700;
            color: var(--accent);
        }
        .result-label {
            font-size: 0.85rem;
            color: var(--text-secondary);
            margin-top: 5px;
        }
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin-top: 30px;
        }
        .metric-card {
            background: var(--bg-card);
            border: 1px solid var(--border);
            border-radius: 12px;
            padding: 20px;
            text-align: center;
        }
        .metric-value {
            font-size: 1.8rem;
            font-weight: 700;
            margin-bottom: 5px;
        }
        .metric-value.good { color: var(--success); }
        .metric-value.warning { color: var(--warning); }
        .metric-value.danger { color: var(--danger); }
        .metric-label {
            font-size: 0.8rem;
            color: var(--text-secondary);
        }
        .btn {
            width: 100%;
            padding: 15px;
            background: var(--accent-gradient);
            border: none;
            border-radius: 10px;
            color: white;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
            margin-top: 10px;
        }
        .btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 30px rgba(0,212,255,0.3);
        }
        .info {
            background: rgba(0,212,255,0.05);
            border-left: 3px solid var(--accent);
            padding: 15px;
            border-radius: 0 10px 10px 0;
            margin-top: 20px;
            font-size: 0.85rem;
            color: var(--text-secondary);
        }
        @media (max-width: 768px) {
            h1 { font-size: 1.8rem; }
            .grid { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="nav"><a href="/">← Retour au portail</a></div>
        <h1>🧮 Calc SaaS</h1>
        <p class="subtitle">Calcule tes métriques business clés en temps réel</p>
        
        <div class="grid">
            <div class="card">
                <h2>💰 Revenus</h2>
                <div class="input-group">
                    <label>Nombre de clients payants</label>
                    <input type="number" id="customers" placeholder="ex: 150" oninput="calculate()">
                </div>
                <div class="input-group">
                    <label>Prix moyen par mois (€)</label>
                    <input type="number" id="price" placeholder="ex: 29" oninput="calculate()">
                </div>
                <div class="result">
                    <div class="result-value" id="mrr">0 €</div>
                    <div class="result-label">MRR (Monthly Recurring Revenue)</div>
                </div>
            </div>
            
            <div class="card">
                <h2>📉 Churn & Retention</h2>
                <div class="input-group">
                    <label>Clients perdus ce mois</label>
                    <input type="number" id="churned" placeholder="ex: 5" oninput="calculate()">
                </div>
                <div class="input-group">
                    <label>Nouveaux clients ce mois</label>
                    <input type="number" id="newCustomers" placeholder="ex: 20" oninput="calculate()">
                </div>
                <div class="result">
                    <div class="result-value" id="churnRate">0%</div>
                    <div class="result-label">Churn Rate mensuel</div>
                </div>
            </div>
            
            <div class="card">
                <h2>💸 Acquisition</h2>
                <div class="input-group">
                    <label>Budget marketing/mois (€)</label>
                    <input type="number" id="marketing" placeholder="ex: 2000" oninput="calculate()">
                </div>
                <div class="input-group">
                    <label>Nouveaux clients/mois</label>
                    <input type="number" id="acquired" placeholder="ex: 20" oninput="calculate()">
                </div>
                <div class="result">
                    <div class="result-value" id="cac">0 €</div>
                    <div class="result-label">CAC (Customer Acquisition Cost)</div>
                </div>
            </div>
            
            <div class="card">
                <h2>💎 Valeur Client</h2>
                <div class="input-group">
                    <label>Churn rate annuel (%)</label>
                    <input type="number" id="annualChurn" placeholder="ex: 5" oninput="calculate()">
                </div>
                <div class="input-group">
                    <label>Prix moyen par mois (€)</label>
                    <input type="number" id="ltvPrice" placeholder="ex: 29" oninput="calculate()">
                </div>
                <div class="result">
                    <div class="result-value" id="ltv">0 €</div>
                    <div class="result-label">LTV (Lifetime Value)</div>
                </div>
            </div>
        </div>
        
        <div class="metrics-grid">
            <div class="metric-card">
                <div class="metric-value" id="arr">0 €</div>
                <div class="metric-label">ARR (Annual Recurring Revenue)</div>
            </div>
            <div class="metric-card">
                <div class="metric-value" id="arpu">0 €</div>
                <div class="metric-label">ARPU (Revenue per User)</div>
            </div>
            <div class="metric-card">
                <div class="metric-value" id="ltvCacRatio">0</div>
                <div class="metric-label">Ratio LTV/CAC</div>
            </div>
            <div class="metric-card">
                <div class="metric-value" id="payback">0 mois</div>
                <div class="metric-label">CAC Payback Period</div>
            </div>
        </div>
        
        <div class="info">
            💡 <strong>Conseils :</strong> Un ratio LTV/CAC > 3 est excellent. Un churn < 5% mensuel est sain. Le payback CAC devrait être < 12 mois.
        </div>
    </div>
    
    <script>
        function calculate() {
            // Récupération des valeurs
            const customers = parseFloat(document.getElementById('customers').value) || 0;
            const price = parseFloat(document.getElementById('price').value) || 0;
            const churned = parseFloat(document.getElementById('churned').value) || 0;
            const newCustomers = parseFloat(document.getElementById('newCustomers').value) || 0;
            const marketing = parseFloat(document.getElementById('marketing').value) || 0;
            const acquired = parseFloat(document.getElementById('acquired').value) || 0;
            const annualChurn = parseFloat(document.getElementById('annualChurn').value) || 0;
            const ltvPrice = parseFloat(document.getElementById('ltvPrice').value) || price;
            
            // Calculs
            const mrr = customers * price;
            const arr = mrr * 12;
            const arpu = customers > 0 ? price : 0;
            const churnRate = customers > 0 ? (churned / customers) * 100 : 0;
            const cac = acquired > 0 ? marketing / acquired : 0;
            const ltv = annualChurn > 0 ? (ltvPrice * 12) / (annualChurn / 100) : 0;
            const ltvCacRatio = cac > 0 ? ltv / cac : 0;
            const payback = arpu > 0 ? cac / arpu : 0;
            
            // Affichage
            document.getElementById('mrr').textContent = mrr.toLocaleString('fr-FR') + ' €';
            document.getElementById('arr').textContent = arr.toLocaleString('fr-FR') + ' €';
            document.getElementById('arpu').textContent = arpu.toLocaleString('fr-FR') + ' €';
            document.getElementById('churnRate').textContent = churnRate.toFixed(1) + '%';
            document.getElementById('cac').textContent = cac.toLocaleString('fr-FR') + ' €';
            document.getElementById('ltv').textContent = ltv.toLocaleString('fr-FR') + ' €';
            
            const ratioEl = document.getElementById('ltvCacRatio');
            ratioEl.textContent = ltvCacRatio.toFixed(1) + 'x';
            ratioEl.className = 'metric-value ' + (ltvCacRatio >= 3 ? 'good' : ltvCacRatio >= 1 ? 'warning' : 'danger');
            
            const paybackEl = document.getElementById('payback');
            paybackEl.textContent = payback.toFixed(1) + ' mois';
            paybackEl.className = 'metric-value ' + (payback <= 12 ? 'good' : payback <= 18 ? 'warning' : 'danger');
        }
    </script>
</body>
</html>`;

// ============================================
// CONFIG API HANDLER
// ============================================
// In-memory storage for demo (reset on worker restart)
const configStore = {};
const versionStore = {};

async function handleConfigAPI(request, path, env) {
    const fileName = path.replace('/api/config/', '').split('/')[0];
    const action = path.split('/').slice(3).join('/');
    
    // Validate filename
    if (!['SOUL.md', 'HEARTBEAT.md'].includes(fileName)) {
        return new Response('Invalid file', { status: 400 });
    }
    
    // Check if persistence is available
    const hasR2 = env.CONFIG_BUCKET !== undefined;
    const hasD1 = env.DB !== undefined;
    
    if (request.method === 'GET') {
        try {
            let content;
            if (hasR2) {
                const object = await env.CONFIG_BUCKET.get(fileName);
                content = object ? await object.text() : getDefaultContent(fileName);
            } else {
                content = configStore[fileName] || getDefaultContent(fileName);
            }
            return new Response(JSON.stringify({ content }), {
                headers: { 'Content-Type': 'application/json' }
            });
        } catch (err) {
            return new Response(JSON.stringify({ error: err.message }), { status: 500 });
        }
    }
    
    if (request.method === 'POST' && !action.includes('versions') && !action.includes('rollback')) {
        try {
            const { content } = await request.json();
            
            if (hasR2) {
                await env.CONFIG_BUCKET.put(fileName, content);
            } else {
                configStore[fileName] = content;
            }
            
            if (hasD1) {
                await env.DB.prepare(
                    'INSERT INTO config_versions (filename, content, created_at) VALUES (?, ?, datetime("now"))'
                ).bind(fileName, content).run();
            } else {
                if (!versionStore[fileName]) versionStore[fileName] = [];
                versionStore[fileName].unshift({
                    id: Date.now().toString(),
                    date: new Date().toISOString(),
                    content: content
                });
            }
            
            return new Response(JSON.stringify({ success: true, persistence: hasR2 ? 'R2' : 'memory' }), {
                headers: { 'Content-Type': 'application/json' }
            });
        } catch (err) {
            return new Response(JSON.stringify({ error: err.message }), { status: 500 });
        }
    }
    
    if (action === 'versions') {
        try {
            let versions;
            if (hasD1) {
                const result = await env.DB.prepare(
                    'SELECT id, created_at as date FROM config_versions WHERE filename = ? ORDER BY created_at DESC LIMIT 20'
                ).bind(fileName).all();
                versions = result.results || [];
            } else {
                versions = versionStore[fileName] || [];
            }
            
            return new Response(JSON.stringify({ versions, persistence: hasD1 ? 'D1' : 'memory' }), {
                headers: { 'Content-Type': 'application/json' }
            });
        } catch (err) {
            return new Response(JSON.stringify({ error: err.message }), { status: 500 });
        }
    }
    
    if (action.startsWith('rollback/')) {
        const versionId = action.replace('rollback/', '');
        try {
            let content;
            
            if (hasD1) {
                const version = await env.DB.prepare(
                    'SELECT content FROM config_versions WHERE id = ? AND filename = ?'
                ).bind(versionId, fileName).first();
                if (!version) return new Response('Version not found', { status: 404 });
                content = version.content;
            } else {
                const version = versionStore[fileName]?.find(v => v.id === versionId);
                if (!version) return new Response('Version not found', { status: 404 });
                content = version.content;
            }
            
            if (hasR2) {
                await env.CONFIG_BUCKET.put(fileName, content);
            } else {
                configStore[fileName] = content;
            }
            
            if (hasD1) {
                await env.DB.prepare(
                    'INSERT INTO config_versions (filename, content, created_at) VALUES (?, ?, datetime("now"))'
                ).bind(fileName, content).run();
            } else {
                versionStore[fileName].unshift({
                    id: Date.now().toString(),
                    date: new Date().toISOString(),
                    content: content
                });
            }
            
            return new Response(JSON.stringify({ success: true }), {
                headers: { 'Content-Type': 'application/json' }
            });
        } catch (err) {
            return new Response(JSON.stringify({ error: err.message }), { status: 500 });
        }
    }
    
    return new Response('Not Found', { status: 404 });
}

function getDefaultContent(fileName) {
    if (fileName === 'SOUL.md') {
        return `# SOUL.md - Qui Je Suis

*Je suis pas un putain de chatbot. Je suis Jiraya...*`;
    }
    if (fileName === 'HEARTBEAT.md') {
        return `# HEARTBEAT.md

## Configuration

### Silence Mode
- **Status:** DÉSACTIVÉ COMPLÈTEMENT`;
    }
    return '';
}

// ============================================
// AUTHENTIFICATION
// ============================================
const AUTH_USER = 'gtko';
const AUTH_PASS = 'gtko1801';

function checkAuth(request) {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader) return false;
    const [scheme, encoded] = authHeader.split(' ');
    if (scheme !== 'Basic' || !encoded) return false;
    const decoded = atob(encoded);
    const [user, pass] = decoded.split(':');
    return user === AUTH_USER && pass === AUTH_PASS;
}

function unauthorizedResponse() {
    return new Response('Unauthorized', {
        status: 401,
        headers: { 'WWW-Authenticate': 'Basic realm="Portail Clawd"', 'Content-Type': 'text/plain' }
    });
}

// ============================================
// ROUTES
// ============================================
export default {
    async fetch(request, env, ctx) {
        if (!checkAuth(request)) return unauthorizedResponse();
        
        const url = new URL(request.url);
        const path = url.pathname;
        
        if (path === '/' || path === '/index.html') {
            return new Response(HTML_CONTENT, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        }
        if (path === '/stargate' || path === '/stargate/') {
            return new Response(STARGATE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        }
        if (path === '/sg1' || path === '/sg1/') {
            return new Response(SG1_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        }
        if (path === '/universe' || path === '/universe/') {
            return new Response(UNIVERSE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        }
        if (path === '/calc-saas' || path === '/calc-saas/') {
            return new Response(CALC_SAAS_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        }
        if (path === '/tictactoe' || path === '/tictactoe/') {
            return new Response(TICTACTOE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        }
        if (path === '/config-editor' || path === '/config-editor/') {
            return new Response(CONFIG_EDITOR_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        }
        
        // API Routes for Config Editor
        if (path.startsWith('/api/config/')) {
            return handleConfigAPI(request, path, env);
        }
        
        return new Response('Not Found', { status: 404 });
    }
};

// ============================================
// TICTACTOE HTML
// ============================================
const TICTACTOE_HTML = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TicTacToe - Clawd Games</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Inter', system-ui, sans-serif;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            color: #fff;
            padding: 20px;
        }
        .nav { position: absolute; top: 20px; left: 20px; }
        .nav a { color: #00d4ff; text-decoration: none; font-size: 0.9rem; }
        h1 {
            font-size: 3rem;
            margin-bottom: 10px;
            background: linear-gradient(90deg, #00d4ff, #7b68ee);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .subtitle { color: #888; margin-bottom: 30px; }
        .game-info {
            display: flex;
            gap: 30px;
            margin-bottom: 20px;
            font-size: 1.2rem;
        }
        .player {
            padding: 10px 20px;
            border-radius: 10px;
            background: rgba(255,255,255,0.05);
            border: 2px solid transparent;
            transition: all 0.3s;
        }
        .player.active {
            border-color: #00d4ff;
            background: rgba(0,212,255,0.1);
            box-shadow: 0 0 20px rgba(0,212,255,0.3);
        }
        .player-x { color: #00d4ff; }
        .player-o { color: #ff6b6b; }
        .board {
            display: grid;
            grid-template-columns: repeat(3, 120px);
            grid-template-rows: repeat(3, 120px);
            gap: 10px;
            margin-bottom: 30px;
        }
        .cell {
            background: rgba(255,255,255,0.05);
            border: 2px solid rgba(255,255,255,0.1);
            border-radius: 15px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 3rem;
            font-weight: 800;
            cursor: pointer;
            transition: all 0.3s;
        }
        .cell:hover:not(.taken) {
            background: rgba(255,255,255,0.1);
            transform: scale(1.05);
        }
        .cell.x { color: #00d4ff; text-shadow: 0 0 20px rgba(0,212,255,0.5); }
        .cell.o { color: #ff6b6b; text-shadow: 0 0 20px rgba(255,107,107,0.5); }
        .cell.winner {
            animation: pulse 1s infinite;
            background: rgba(0,255,136,0.2);
            border-color: #00ff88;
        }
        @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.1); }
        }
        .btn {
            padding: 15px 40px;
            background: linear-gradient(135deg, #00d4ff 0%, #7b68ee 100%);
            border: none;
            border-radius: 10px;
            color: white;
            font-size: 1.1rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
        }
        .btn:hover {
            transform: translateY(-3px);
            box-shadow: 0 10px 30px rgba(0,212,255,0.3);
        }
        .message {
            font-size: 1.5rem;
            margin-bottom: 20px;
            min-height: 40px;
        }
        .message.win { color: #00ff88; }
        .message.draw { color: #ffd700; }
        .scores {
            display: flex;
            gap: 40px;
            margin-top: 20px;
            font-size: 1rem;
            color: #888;
        }
        .score { text-align: center; }
        .score-value { font-size: 1.5rem; font-weight: 700; color: #fff; }
        @media (max-width: 500px) {
            .board { grid-template-columns: repeat(3, 90px); grid-template-rows: repeat(3, 90px); }
            .cell { font-size: 2rem; }
            h1 { font-size: 2rem; }
        }
    </style>
</head>
<body>
    <div class="nav"><a href="/">← Retour au portail</a></div>
    <h1>⭕ TicTacToe ❌</h1>
    <p class="subtitle">3 alignés pour gagner !</p>
    
    <div class="game-info">
        <div class="player player-x active" id="playerX">Joueur X</div>
        <div class="player player-o" id="playerO">Joueur O</div>
    </div>
    
    <div class="message" id="message"></div>
    
    <div class="board" id="board">
        <div class="cell" data-index="0"></div>
        <div class="cell" data-index="1"></div>
        <div class="cell" data-index="2"></div>
        <div class="cell" data-index="3"></div>
        <div class="cell" data-index="4"></div>
        <div class="cell" data-index="5"></div>
        <div class="cell" data-index="6"></div>
        <div class="cell" data-index="7"></div>
        <div class="cell" data-index="8"></div>
    </div>
    
    <button class="btn" onclick="resetGame()">🔄 Nouvelle Partie</button>
    
    <div class="scores">
        <div class="score">
            <div class="score-value" id="scoreX">0</div>
            <div>Victoires X</div>
        </div>
        <div class="score">
            <div class="score-value" id="scoreDraw">0</div>
            <div>Matchs Nuls</div>
        </div>
        <div class="score">
            <div class="score-value" id="scoreO">0</div>
            <div>Victoires O</div>
        </div>
    </div>

    <script>
        let currentPlayer = 'X';
        let gameBoard = ['', '', '', '', '', '', '', '', ''];
        let gameActive = true;
        let scores = { X: 0, O: 0, draw: 0 };
        
        const winningConditions = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        
        document.querySelectorAll('.cell').forEach(cell => {
            cell.addEventListener('click', handleCellClick);
        });
        
        function handleCellClick(e) {
            const clickedCell = e.target;
            const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));
            
            if (gameBoard[clickedCellIndex] !== '' || !gameActive) return;
            
            handleCellPlayed(clickedCell, clickedCellIndex);
            handleResultValidation();
        }
        
        function handleCellPlayed(cell, index) {
            gameBoard[index] = currentPlayer;
            cell.textContent = currentPlayer;
            cell.classList.add(currentPlayer.toLowerCase(), 'taken');
        }
        
        function handleResultValidation() {
            let roundWon = false;
            let winningCombo = [];
            
            for (let i = 0; i < winningConditions.length; i++) {
                const [a, b, c] = winningConditions[i];
                if (gameBoard[a] && gameBoard[a] === gameBoard[b] && gameBoard[a] === gameBoard[c]) {
                    roundWon = true;
                    winningCombo = [a, b, c];
                    break;
                }
            }
            
            if (roundWon) {
                endGame(true, winningCombo);
                return;
            }
            
            if (!gameBoard.includes('')) {
                endGame(false);
                return;
            }
            
            handlePlayerChange();
        }
        
        function handlePlayerChange() {
            currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
            document.getElementById('playerX').classList.toggle('active');
            document.getElementById('playerO').classList.toggle('active');
        }
        
        function endGame(won, combo) {
            gameActive = false;
            const message = document.getElementById('message');
            
            if (won) {
                message.textContent = '🎉 Le Joueur ' + currentPlayer + ' a gagné !';
                message.className = 'message win';
                scores[currentPlayer]++;
                document.getElementById('score' + currentPlayer).textContent = scores[currentPlayer];
                combo.forEach(index => {
                    document.querySelector('[data-index="' + index + '"]').classList.add('winner');
                });
            } else {
                message.textContent = '🤝 Match nul !';
                message.className = 'message draw';
                scores.draw++;
                document.getElementById('scoreDraw').textContent = scores.draw;
            }
        }
        
        function resetGame() {
            gameActive = true;
            currentPlayer = 'X';
            gameBoard = ['', '', '', '', '', '', '', '', ''];
            document.getElementById('message').textContent = '';
            document.getElementById('message').className = 'message';
            document.getElementById('playerX').classList.add('active');
            document.getElementById('playerO').classList.remove('active');
            
            document.querySelectorAll('.cell').forEach(cell => {
                cell.textContent = '';
                cell.className = 'cell';
            });
        }
    </script>
</body>
</html>`;

// ============================================
// CONFIG EDITOR HTML
// ============================================
const CONFIG_EDITOR_HTML = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Config Editor - Clawd</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        :root {
            --bg-primary: #0f0f1a;
            --bg-secondary: #1a1a2e;
            --bg-card: rgba(255,255,255,0.03);
            --border: rgba(255,255,255,0.08);
            --text-primary: #ffffff;
            --text-secondary: #a0a0b0;
            --accent: #00d4ff;
            --accent-gradient: linear-gradient(135deg, #00d4ff 0%, #7b68ee 100%);
            --success: #00ff88;
            --warning: #ffd700;
            --danger: #ff6b6b;
        }
        body {
            font-family: 'Inter', system-ui, sans-serif;
            background: var(--bg-primary);
            min-height: 100vh;
            color: var(--text-primary);
            line-height: 1.6;
        }
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .nav { margin-bottom: 20px; }
        .nav a { color: var(--accent); text-decoration: none; display: inline-flex; align-items: center; gap: 8px; font-size: 0.9rem; }
        h1 {
            text-align: center;
            font-size: 2.5rem;
            margin-bottom: 10px;
            background: var(--accent-gradient);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .subtitle { text-align: center; color: var(--text-secondary); margin-bottom: 30px; }
        .grid {
            display: grid;
            grid-template-columns: 250px 1fr;
            gap: 20px;
        }
        @media (max-width: 768px) {
            .grid { grid-template-columns: 1fr; }
            h1 { font-size: 1.8rem; }
        }
        .sidebar {
            background: var(--bg-card);
            border: 1px solid var(--border);
            border-radius: 16px;
            padding: 20px;
        }
        .file-list { list-style: none; }
        .file-item {
            padding: 12px;
            margin-bottom: 8px;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.3s;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .file-item:hover { background: rgba(255,255,255,0.05); }
        .file-item.active {
            background: rgba(0,212,255,0.1);
            border: 1px solid rgba(0,212,255,0.3);
        }
        .file-icon { font-size: 1.2rem; }
        .file-name { font-weight: 500; }
        .main-content {
            background: var(--bg-card);
            border: 1px solid var(--border);
            border-radius: 16px;
            padding: 20px;
        }
        .editor-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 1px solid var(--border);
        }
        .editor-title { font-size: 1.2rem; font-weight: 600; }
        .btn-group { display: flex; gap: 10px; }
        .btn {
            padding: 10px 20px;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-size: 0.9rem;
            font-weight: 500;
            transition: all 0.3s;
        }
        .btn-primary {
            background: var(--accent-gradient);
            color: white;
        }
        .btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0,212,255,0.3);
        }
        .btn-secondary {
            background: rgba(255,255,255,0.1);
            color: var(--text-primary);
        }
        .btn-secondary:hover { background: rgba(255,255,255,0.15); }
        .editor-area {
            width: 100%;
            min-height: 500px;
            background: rgba(0,0,0,0.3);
            border: 1px solid var(--border);
            border-radius: 10px;
            padding: 15px;
            color: var(--text-primary);
            font-family: 'Monaco', 'Consolas', monospace;
            font-size: 0.9rem;
            line-height: 1.5;
            resize: vertical;
            outline: none;
        }
        .editor-area:focus { border-color: var(--accent); }
        .version-panel {
            margin-top: 20px;
            padding-top: 20px;
            border-top: 1px solid var(--border);
        }
        .version-title {
            font-size: 1rem;
            margin-bottom: 15px;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .version-list {
            max-height: 200px;
            overflow-y: auto;
        }
        .version-item {
            padding: 12px;
            background: rgba(255,255,255,0.03);
            border-radius: 8px;
            margin-bottom: 8px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .version-date { font-size: 0.85rem; color: var(--text-secondary); }
        .version-actions { display: flex; gap: 8px; }
        .btn-small {
            padding: 5px 12px;
            font-size: 0.8rem;
        }
        .status-bar {
            position: fixed;
            bottom: 20px;
            right: 20px;
            padding: 12px 20px;
            background: var(--bg-secondary);
            border: 1px solid var(--border);
            border-radius: 10px;
            display: none;
            align-items: center;
            gap: 10px;
        }
        .status-bar.show { display: flex; }
        .status-success { border-color: var(--success); color: var(--success); }
        .status-error { border-color: var(--danger); color: var(--danger); }
    </style>
</head>
<body>
    <div class="container">
        <div class="nav"><a href="/">← Retour au portail</a></div>
        <h1>⚙️ Config Editor</h1>
        <p class="subtitle">Édite SOUL.md et HEARTBEAT.md avec historique complet</p>
        
        <div class="grid">
            <div class="sidebar">
                <ul class="file-list">
                    <li class="file-item active" onclick="loadFile('SOUL.md')">
                        <span class="file-icon">🧠</span>
                        <span class="file-name">SOUL.md</span>
                    </li>
                    <li class="file-item" onclick="loadFile('HEARTBEAT.md')">
                        <span class="file-icon">💓</span>
                        <span class="file-name">HEARTBEAT.md</span>
                    </li>
                </ul>
            </div>
            
            <div class="main-content">
                <div class="editor-header">
                    <span class="editor-title" id="currentFile">SOUL.md</span>
                    <div class="btn-group">
                        <button class="btn btn-secondary" onclick="loadCurrentFile()">🔄 Recharger</button>
                        <button class="btn btn-primary" onclick="saveFile()">💾 Sauvegarder</button>
                    </div>
                </div>
                
                <textarea class="editor-area" id="editor" placeholder="Chargement..."></textarea>
                
                <div class="version-panel">
                    <h3 class="version-title">📜 Historique des versions</h3>
                    <div class="version-list" id="versionList">
                        <p style="color: var(--text-secondary); text-align: center; padding: 20px;">Chargement de l'historique...</p>
                    </div>
                </div>
            </div>
        </div>
    </div>
    
    <div class="status-bar" id="statusBar">
        <span id="statusIcon">✓</span>
        <span id="statusMessage">Sauvegardé !</span>
    </div>

    <script>
        let currentFile = 'SOUL.md';
        
        async function loadFile(filename) {
            currentFile = filename;
            document.getElementById('currentFile').textContent = filename;
            
            // Update active state
            document.querySelectorAll('.file-item').forEach(item => {
                item.classList.remove('active');
                if (item.textContent.includes(filename)) {
                    item.classList.add('active');
                }
            });
            
            await loadCurrentFile();
            await loadVersions();
        }
        
        async function loadCurrentFile() {
            try {
                const response = await fetch('/api/config/' + currentFile);
                if (response.ok) {
                    const data = await response.json();
                    document.getElementById('editor').value = data.content;
                } else {
                    showStatus('Erreur chargement', 'error');
                }
            } catch (err) {
                showStatus('Erreur réseau', 'error');
            }
        }
        
        async function saveFile() {
            const content = document.getElementById('editor').value;
            try {
                const response = await fetch('/api/config/' + currentFile, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ content })
                });
                if (response.ok) {
                    showStatus('Sauvegardé avec succès !', 'success');
                    await loadVersions();
                } else {
                    showStatus('Erreur sauvegarde', 'error');
                }
            } catch (err) {
                showStatus('Erreur réseau', 'error');
            }
        }
        
        async function loadVersions() {
            try {
                const response = await fetch('/api/config/' + currentFile + '/versions');
                if (response.ok) {
                    const data = await response.json();
                    renderVersions(data.versions);
                }
            } catch (err) {
                document.getElementById('versionList').innerHTML = '<p style="color: var(--danger); text-align: center;">Erreur chargement historique</p>';
            }
        }
        
        function renderVersions(versions) {
            const container = document.getElementById('versionList');
            if (!versions || versions.length === 0) {
                container.innerHTML = '<p style="color: var(--text-secondary); text-align: center;">Aucun historique</p>';
                return;
            }
            
            container.innerHTML = versions.map((v, i) => \`
                <div class="version-item">
                    <div>
                        <div class="version-date">\${new Date(v.date).toLocaleString('fr-FR')}</div>
                    </div>
                    <div class="version-actions">
                        <button class="btn btn-secondary btn-small" onclick="rollback('\${v.id}')">↩️ Restaurer</button>
                    </div>
                </div>
            \`).join('');
        }
        
        async function rollback(versionId) {
            if (!confirm('Restaurer cette version ? Les modifications non sauvegardées seront perdues.')) return;
            
            try {
                const response = await fetch('/api/config/' + currentFile + '/rollback/' + versionId, {
                    method: 'POST'
                });
                if (response.ok) {
                    showStatus('Version restaurée !', 'success');
                    await loadCurrentFile();
                    await loadVersions();
                } else {
                    showStatus('Erreur restauration', 'error');
                }
            } catch (err) {
                showStatus('Erreur réseau', 'error');
            }
        }
        
        function showStatus(message, type) {
            const bar = document.getElementById('statusBar');
            const icon = document.getElementById('statusIcon');
            const msg = document.getElementById('statusMessage');
            
            msg.textContent = message;
            icon.textContent = type === 'success' ? '✓' : '✗';
            bar.className = 'status-bar show ' + (type === 'success' ? 'status-success' : 'status-error');
            
            setTimeout(() => bar.classList.remove('show'), 3000);
        }
        
        // Load initial file
        loadFile('SOUL.md');
    </script>
</body>
</html>`;
