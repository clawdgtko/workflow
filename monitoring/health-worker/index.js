// ============================================
// 💓 HEALTH CHECK WORKER - Advanced Monitoring
// Endpoints: /health, /ready, /metrics
// ============================================

const SERVICES = [
  { 
    name: 'apps-gtworkspace', 
    url: 'https://apps-gtworkspace.clawdgtko-2a7.workers.dev',
    critical: true,
    timeout: 5000,
    retries: 3
  },
  { 
    name: 'filler-tracker', 
    url: 'https://filler-tracker.clawdgtko-2a7.workers.dev',
    critical: true,
    timeout: 5000,
    retries: 3
  },
  { 
    name: 'connect4-game', 
    url: 'https://connect4-game.clawdgtko-2a7.workers.dev/health',
    critical: false,
    timeout: 3000,
    retries: 2
  },
  { 
    name: 'tictactoe-game', 
    url: 'https://tictactoe-game.clawdgtko-2a7.workers.dev/health',
    critical: false,
    timeout: 3000,
    retries: 2
  }
];

const HEALTH_CONFIG = {
  // Seuils
  thresholds: {
    healthy: 200,      // ms - temps de réponse sain
    degraded: 1000,    // ms - temps de réponse dégradé
    timeout: 5000      // ms - timeout
  },
  
  // Historique pour tendances
  historyRetention: 100,  // points
  
  // Alertes
  alertThreshold: 2,      // échecs consécutifs avant alerte
  autoRecoverThreshold: 2 // succès consécutifs pour recovery
};

class HealthStore {
  constructor(db) {
    this.db = db;
  }
  
  async init() {
    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS health_checks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        service TEXT NOT NULL,
        status TEXT NOT NULL,
        response_time INTEGER,
        status_code INTEGER,
        error TEXT,
        checked_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE INDEX IF NOT EXISTS idx_health_service ON health_checks(service);
      CREATE INDEX IF NOT EXISTS idx_health_time ON health_checks(checked_at);
      
      CREATE TABLE IF NOT EXISTS service_status (
        service TEXT PRIMARY KEY,
        current_status TEXT DEFAULT 'unknown',
        last_check DATETIME,
        consecutive_failures INTEGER DEFAULT 0,
        consecutive_successes INTEGER DEFAULT 0,
        avg_response_time INTEGER DEFAULT 0,
        uptime_24h REAL DEFAULT 100.0
      );
    `);
  }
  
  async recordCheck(service, result) {
    // Insérer check
    await this.db.prepare(`
      INSERT INTO health_checks (service, status, response_time, status_code, error)
      VALUES (?, ?, ?, ?, ?)
    `).bind(
      service,
      result.status,
      result.responseTime,
      result.statusCode,
      result.error || null
    ).run();
    
    // Cleanup anciens checks (> 24h)
    await this.db.prepare(`
      DELETE FROM health_checks 
      WHERE checked_at < datetime('now', '-24 hours')
    `).run();
    
    // Mettre à jour status service
    const current = await this.db.prepare(`
      SELECT * FROM service_status WHERE service = ?
    `).bind(service).first();
    
    if (!current) {
      await this.db.prepare(`
        INSERT INTO service_status (service, current_status, last_check, consecutive_failures, consecutive_successes)
        VALUES (?, ?, datetime('now'), ?, ?)
      `).bind(
        service,
        result.status,
        result.status === 'healthy' ? 0 : 1,
        result.status === 'healthy' ? 1 : 0
      ).run();
    } else {
      const failures = result.status === 'healthy' ? 0 : (current.consecutive_failures + 1);
      const successes = result.status === 'healthy' ? (current.consecutive_successes + 1) : 0;
      
      await this.db.prepare(`
        UPDATE service_status 
        SET current_status = ?, last_check = datetime('now'),
            consecutive_failures = ?, consecutive_successes = ?
        WHERE service = ?
      `).bind(result.status, failures, successes, service).run();
    }
    
    // Calculer uptime 24h
    const uptime = await this.calculateUptime(service);
    await this.db.prepare(`
      UPDATE service_status SET uptime_24h = ? WHERE service = ?
    `).bind(uptime, service).run();
  }
  
  async calculateUptime(service) {
    const result = await this.db.prepare(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'healthy' THEN 1 ELSE 0 END) as healthy
      FROM health_checks
      WHERE service = ? AND checked_at > datetime('now', '-24 hours')
    `).bind(service).first();
    
    return result.total > 0 ? (result.healthy / result.total * 100).toFixed(2) : 100;
  }
  
  async getServiceStatus(service) {
    return await this.db.prepare(`
      SELECT * FROM service_status WHERE service = ?
    `).bind(service).first();
  }
  
  async getAllStatus() {
    return await this.db.prepare(`
      SELECT * FROM service_status ORDER BY service
    `).all();
  }
  
  async getMetrics(service, hours = 24) {
    const checks = await this.db.prepare(`
      SELECT * FROM health_checks 
      WHERE service = ? AND checked_at > datetime('now', '-${hours} hours')
      ORDER BY checked_at DESC
    `).bind(service).all();
    
    if (!checks.results?.length) return null;
    
    const times = checks.results.filter(c => c.response_time).map(c => c.response_time);
    
    return {
      total: checks.results.length,
      healthy: checks.results.filter(c => c.status === 'healthy').length,
      degraded: checks.results.filter(c => c.status === 'degraded').length,
      unhealthy: checks.results.filter(c => c.status === 'unhealthy').length,
      avgResponseTime: times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0,
      maxResponseTime: times.length ? Math.max(...times) : 0,
      minResponseTime: times.length ? Math.min(...times) : 0,
      p95: times.length ? calculatePercentile(times, 95) : 0
    };
  }
}

async function checkService(service) {
  const start = Date.now();
  let lastError = null;
  
  for (let attempt = 0; attempt < service.retries; attempt++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), service.timeout);
      
      const response = await fetch(service.url, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'User-Agent': 'ClawdHealthCheck/1.0',
          'Accept': 'text/html,application/json'
        }
      });
      
      clearTimeout(timeout);
      
      const responseTime = Date.now() - start;
      
      // Déterminer status basé sur réponse et temps
      let status = 'healthy';
      if (responseTime > HEALTH_CONFIG.thresholds.degraded) {
        status = 'degraded';
      }
      if (!response.ok || responseTime > HEALTH_CONFIG.thresholds.timeout) {
        status = 'unhealthy';
      }
      
      return {
        status,
        responseTime,
        statusCode: response.status,
        attempt: attempt + 1
      };
      
    } catch (error) {
      lastError = error.message;
      if (attempt < service.retries - 1) {
        await new Promise(r => setTimeout(r, 1000 * (attempt + 1))); // backoff
      }
    }
  }
  
  return {
    status: 'unhealthy',
    responseTime: Date.now() - start,
    statusCode: 0,
    error: lastError,
    attempt: service.retries
  };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    
    const store = new HealthStore(env.DB);
    await store.init();
    
    // GET /health - Health check global
    if (path === '/health') {
      const results = await Promise.all(
        SERVICES.map(async (service) => {
          const result = await checkService(service);
          await store.recordCheck(service.name, result);
          return {
            name: service.name,
            ...result,
            critical: service.critical
          };
        })
      );
      
      const criticalFailed = results.filter(r => r.critical && r.status === 'unhealthy').length;
      const anyDegraded = results.some(r => r.status === 'degraded');
      
      let overallStatus = 'healthy';
      let statusCode = 200;
      
      if (criticalFailed > 0) {
        overallStatus = 'critical';
        statusCode = 503;
      } else if (anyDegraded || results.some(r => r.status === 'unhealthy')) {
        overallStatus = 'degraded';
        statusCode = 200; // Still functional
      }
      
      return jsonResponse({
        status: overallStatus,
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        environment: env.ENVIRONMENT || 'production',
        services: results,
        summary: {
          total: results.length,
          healthy: results.filter(r => r.status === 'healthy').length,
          degraded: results.filter(r => r.status === 'degraded').length,
          unhealthy: results.filter(r => r.status === 'unhealthy').length,
          criticalFailed
        }
      }, statusCode);
    }
    
    // GET /ready - Readiness check (pour Kubernetes/Traefik)
    if (path === '/ready') {
      const criticalServices = SERVICES.filter(s => s.critical);
      const results = await Promise.all(
        criticalServices.map(s => checkService(s))
      );
      
      const allReady = results.every(r => r.status !== 'unhealthy');
      
      return jsonResponse({
        ready: allReady,
        timestamp: new Date().toISOString(),
        checks: results.map((r, i) => ({
          service: criticalServices[i].name,
          status: r.status
        }))
      }, allReady ? 200 : 503);
    }
    
    // GET /metrics - Prometheus-compatible metrics
    if (path === '/metrics') {
      const statuses = await store.getAllStatus();
      let metrics = '# Clawd Health Metrics\n';
      
      for (const status of statuses.results || []) {
        metrics += `clawd_service_status{service="${status.service}"} ${status.current_status === 'healthy' ? 1 : 0}\n`;
        metrics += `clawd_service_response_time{service="${status.service}"} ${status.avg_response_time || 0}\n`;
        metrics += `clawd_service_uptime{service="${status.service}"} ${status.uptime_24h || 100}\n`;
      }
      
      return new Response(metrics, {
        headers: { 'Content-Type': 'text/plain' }
      });
    }
    
    // GET /status - Dashboard HTML
    if (path === '/status' || path === '/') {
      const statuses = await store.getAllStatus();
      const allServices = [];
      
      for (const service of SERVICES) {
        const status = statuses.results?.find(s => s.service === service.name);
        const metrics = await store.getMetrics(service.name, 1);
        
        allServices.push({
          ...service,
          ...status,
          metrics
        });
      }
      
      return new Response(renderDashboard(allServices), {
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      });
    }
    
    // GET /api/services/:name - Détails d'un service
    const serviceMatch = path.match(/^\/api\/services\/([^\/]+)$/);
    if (serviceMatch) {
      const serviceName = serviceMatch[1];
      const hours = parseInt(url.searchParams.get('hours')) || 24;
      
      const status = await store.getServiceStatus(serviceName);
      const metrics = await store.getMetrics(serviceName, hours);
      const history = await env.DB.prepare(`
        SELECT * FROM health_checks 
        WHERE service = ? AND checked_at > datetime('now', '-${hours} hours')
        ORDER BY checked_at DESC
        LIMIT 100
      `).bind(serviceName).all();
      
      return jsonResponse({
        service: serviceName,
        status,
        metrics,
        history: history.results || []
      });
    }
    
    return new Response('Not Found', { status: 404 });
  },
  
  // Cron job pour health checks réguliers
  async scheduled(event, env, ctx) {
    const store = new HealthStore(env.DB);
    await store.init();
    
    // Vérifier tous les services
    for (const service of SERVICES) {
      const result = await checkService(service);
      await store.recordCheck(service.name, result);
      
      // Déclencher alerte si nécessaire
      const currentStatus = await store.getServiceStatus(service.name);
      
      if (result.status === 'unhealthy' && currentStatus?.consecutive_failures >= HEALTH_CONFIG.alertThreshold) {
        // Envoyer alerte au service d'alerting
        if (env.ALERTS_WORKER_URL) {
          await fetch(`${env.ALERTS_WORKER_URL}/alert`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              severity: service.critical ? 'CRITICAL' : 'HIGH',
              service: service.name,
              message: `Service ${service.name} is unhealthy`,
              metadata: {
                url: service.url,
                responseTime: result.responseTime,
                statusCode: result.statusCode,
                error: result.error,
                consecutiveFailures: currentStatus.consecutive_failures
              }
            })
          });
        }
      }
      
      // Auto-recovery notification
      if (result.status === 'healthy' && currentStatus?.consecutive_successes >= HEALTH_CONFIG.autoRecoverThreshold) {
        if (env.ALERTS_WORKER_URL) {
          await fetch(`${env.ALERTS_WORKER_URL}/resolve`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              service: service.name,
              type: 'unhealthy'
            })
          });
        }
      }
    }
  }
};

function renderDashboard(services) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy': return '#22c55e';
      case 'degraded': return '#f59e0b';
      case 'unhealthy': return '#ef4444';
      default: return '#888';
    }
  };
  
  const getStatusEmoji = (status) => {
    switch (status) {
      case 'healthy': return '✅';
      case 'degraded': return '⚠️';
      case 'unhealthy': return '❌';
      default: return '⏳';
    }
  };
  
  const servicesHtml = services.map(s => `
    <div class="service-card" style="border-left-color: ${getStatusColor(s.current_status)}">
      <div class="service-header">
        <span class="status-icon">${getStatusEmoji(s.current_status)}</span>
        <h3>${s.name}</h3>
        <span class="status-badge" style="background: ${getStatusColor(s.current_status)}">${s.current_status || 'unknown'}</span>
        ${s.critical ? '<span class="critical-badge">CRITICAL</span>' : ''}
      </div>
      <div class="service-metrics">
        <div class="metric">
          <span class="metric-label">Response Time</span>
          <span class="metric-value">${s.metrics?.avgResponseTime || 0}ms</span>
        </div>
        <div class="metric">
          <span class="metric-label">Uptime (24h)</span>
          <span class="metric-value">${s.uptime_24h || 100}%</span>
        </div>
        <div class="metric">
          <span class="metric-label">P95 Latency</span>
          <span class="metric-value">${s.metrics?.p95 || 0}ms</span>
        </div>
      </div>
      <div class="service-footer">
        <span>Last check: ${s.last_check ? new Date(s.last_check).toLocaleString() : 'never'}</span>
        <a href="/api/services/${s.name}">Details →</a>
      </div>
    </div>
  `).join('');
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>System Status - Clawd</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #0a0a0a;
      color: #fff;
      padding: 40px 20px;
    }
    .container { max-width: 1200px; margin: 0 auto; }
    header { text-align: center; margin-bottom: 40px; }
    h1 { font-size: 2.5rem; margin-bottom: 10px; background: linear-gradient(135deg, #22c55e, #3b82f6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .subtitle { color: #666; }
    .services-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 20px; margin-top: 30px; }
    .service-card {
      background: #111;
      border: 1px solid #222;
      border-radius: 12px;
      padding: 24px;
      border-left: 4px solid;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .service-card:hover { transform: translateY(-2px); box-shadow: 0 10px 40px rgba(0,0,0,0.3); }
    .service-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;
    }
    .service-header h3 { flex: 1; font-size: 1.2rem; }
    .status-icon { font-size: 1.5rem; }
    .status-badge {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }
    .critical-badge {
      background: #ef4444;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 0.65rem;
      font-weight: 700;
    }
    .service-metrics {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 15px;
      margin-bottom: 20px;
      padding: 15px;
      background: #0a0a0a;
      border-radius: 8px;
    }
    .metric { text-align: center; }
    .metric-label { display: block; font-size: 0.75rem; color: #666; margin-bottom: 4px; }
    .metric-value { font-size: 1.1rem; font-weight: 600; color: #fff; }
    .service-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.8rem;
      color: #666;
    }
    .service-footer a { color: #3b82f6; text-decoration: none; }
    .service-footer a:hover { text-decoration: underline; }
    .refresh-bar {
      text-align: center;
      padding: 20px;
      color: #666;
      font-size: 0.85rem;
    }
    @media (max-width: 768px) {
      .services-grid { grid-template-columns: 1fr; }
      h1 { font-size: 1.8rem; }
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>🚀 System Status</h1>
      <p class="subtitle">Real-time health monitoring for all services</p>
    </header>
    <div class="services-grid">
      ${servicesHtml}
    </div>
    <div class="refresh-bar">
      <p>Auto-refresh every 60 seconds • <a href="/metrics">Prometheus Metrics</a> • <a href="/health">JSON API</a></p>
    </div>
  </div>
  <script>
    setInterval(() => location.reload(), 60000);
  </script>
</body>
</html>`;
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

function calculatePercentile(arr, p) {
  const sorted = [...arr].sort((a, b) => a - b);
  const index = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, index)];
}
