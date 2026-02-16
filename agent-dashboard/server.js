// Serveur mock pour démo sans Cloudflare
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const DATA_DIR = path.join(__dirname, 'data');

// Créer le dossier data
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Données mock
let agents = [
  {
    id: 'gustave',
    name: 'Gustave Leclaw',
    description: 'Rédacteur en chef adjoint du Claw Quotidien',
    createdAt: '2026-02-14T10:00:00Z',
    soul: `# SOUL.md - Gustave Leclaw

Je suis Gustave Leclaw, rédacteur en chef adjoint du "Claw Quotidien".
Style : Journaliste tech satirique, langage fleuri, ironie fine.

## Directives
- Vérifier TOUJOURS la date actuelle
- JAMAIS de tirets longs (—), utiliser des virgules`,
    heartbeat: `# HEARTBEAT.md

## Tâches automatisées

### Digest Tech Matinal (8h)
- Agent: Gustave Leclaw
- Statut: Automatisé via cron (8h Europe/Paris)`
  },
  {
    id: 'stremio',
    name: 'StremioSage',
    description: 'Expert Stremio et streaming',
    createdAt: '2026-02-14T15:00:00Z',
    soul: `# AGENT.md - Expert Stremio

## Expertise
- Stremio : installation, add-ons, configuration
- Real-Debrid / AllDebrid / Premiumize
- Kodi, Plex, Jellyfin`,
    heartbeat: `# HEARTBEAT.md

## Tâches
Aucune tâche automatique configurée.`
  }
];

const server = http.createServer((req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const url = req.url;
  const method = req.method;

  // Auth mock
  if (url === '/api/auth/login' && method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const { password } = JSON.parse(body);
      if (password === 'admin123') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ token: 'mock-token-123' }));
      } else {
        res.writeHead(401);
        res.end(JSON.stringify({ error: 'Invalid credentials' }));
      }
    });
    return;
  }

  // Check auth (mock)
  const auth = req.headers.authorization;
  if (!auth && !url.startsWith('/api/auth')) {
    res.writeHead(401);
    res.end(JSON.stringify({ error: 'Unauthorized' }));
    return;
  }

  // List agents
  if (url === '/api/agents' && method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(agents.map(a => ({
      id: a.id,
      name: a.name,
      description: a.description,
      createdAt: a.createdAt
    }))));
    return;
  }

  // Get agent
  if (url.match(/^\/api\/agents\/[^/]+$/) && method === 'GET') {
    const id = url.split('/').pop();
    const agent = agents.find(a => a.id === id);
    if (agent) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(agent));
    } else {
      res.writeHead(404);
      res.end(JSON.stringify({ error: 'Not found' }));
    }
    return;
  }

  // Update agent
  if (url.match(/^\/api\/agents\/[^/]+$/) && method === 'PUT') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const id = url.split('/').pop();
      const data = JSON.parse(body);
      const index = agents.findIndex(a => a.id === id);
      
      if (index >= 0) {
        agents[index] = { ...agents[index], ...data };
      } else {
        agents.push({
          id,
          name: data.meta?.name || id,
          description: data.meta?.description || '',
          createdAt: new Date().toISOString(),
          soul: data.soul || '',
          heartbeat: data.heartbeat || ''
        });
      }
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true }));
    });
    return;
  }

  // Delete agent
  if (url.match(/^\/api\/agents\/[^/]+$/) && method === 'DELETE') {
    const id = url.split('/').pop();
    agents = agents.filter(a => a.id !== id);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true }));
    return;
  }

  // Static files
  let filePath = path.join(__dirname, 'dist', url === '/' ? 'index.html' : url);
  if (!fs.existsSync(filePath)) {
    filePath = path.join(__dirname, 'dist', 'index.html');
  }

  const ext = path.extname(filePath);
  const contentType = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json'
  }[ext] || 'text/plain';

  try {
    const content = fs.readFileSync(filePath);
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Create default admin password file
fs.writeFileSync(path.join(DATA_DIR, 'password.txt'), 'admin123');
console.log('Default password: admin123');