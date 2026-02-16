// ============================================
// 📊 LOG AGGREGATION WORKER
// Centralized logging with D1 + Logflare
// ============================================

const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
  FATAL: 4
};

const LOG_RETENTION_DAYS = 90;

class LogStore {
  constructor(db) {
    this.db = db;
  }
  
  async init() {
    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        level TEXT NOT NULL,
        service TEXT NOT NULL,
        message TEXT NOT NULL,
        metadata TEXT,
        request_id TEXT,
        user_agent TEXT,
        ip TEXT,
        method TEXT,
        path TEXT,
        status_code INTEGER,
        response_time INTEGER
      );
      
      CREATE INDEX IF NOT EXISTS idx_logs_time ON logs(timestamp);
      CREATE INDEX IF NOT EXISTS idx_logs_level ON logs(level);
      CREATE INDEX IF NOT EXISTS idx_logs_service ON logs(service);
      CREATE INDEX IF NOT EXISTS idx_logs_request ON logs(request_id);
      
      CREATE VIRTUAL TABLE IF NOT EXISTS logs_fts USING fts5(
        message, service, content='logs', content_rowid='id'
      );
      
      CREATE TABLE IF NOT EXISTS log_stats (
        date TEXT PRIMARY KEY,
        total_logs INTEGER DEFAULT 0,
        error_count INTEGER DEFAULT 0,
        warn_count INTEGER DEFAULT 0,
        avg_response_time INTEGER DEFAULT 0
      );
    `);
  }
  
  async write(log) {
    const result = await this.db.prepare(`
      INSERT INTO logs (level, service, message, metadata, request_id, user_agent, ip, method, path, status_code, response_time)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      log.level,
      log.service,
      log.message,
      log.metadata ? JSON.stringify(log.metadata) : null,
      log.requestId || null,
      log.userAgent || null,
      log.ip || null,
      log.method || null,
      log.path || null,
      log.statusCode || null,
      log.responseTime || null
    ).run();
    
    return result;
  }
  
  async query(options = {}) {
    let sql = 'SELECT * FROM logs WHERE 1=1';
    const params = [];
    
    if (options.level) {
      sql += ' AND level = ?';
      params.push(options.level);
    }
    
    if (options.service) {
      sql += ' AND service = ?';
      params.push(options.service);
    }
    
    if (options.from) {
      sql += ' AND timestamp >= ?';
      params.push(options.from);
    }
    
    if (options.to) {
      sql += ' AND timestamp <= ?';
      params.push(options.to);
    }
    
    if (options.requestId) {
      sql += ' AND request_id = ?';
      params.push(options.requestId);
    }
    
    // Full-text search
    if (options.search) {
      sql += ` AND id IN (SELECT rowid FROM logs_fts WHERE logs_fts MATCH ?)`;
      params.push(options.search);
    }
    
    sql += ' ORDER BY timestamp DESC';
    
    const limit = Math.min(options.limit || 100, 1000);
    sql += ` LIMIT ${limit}`;
    
    if (options.offset) {
      sql += ` OFFSET ${options.offset}`;
    }
    
    return await this.db.prepare(sql).bind(...params).all();
  }
  
  async getStats(timeRange = '24 hours') {
    return await this.db.prepare(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN level = 'ERROR' OR level = 'FATAL' THEN 1 ELSE 0 END) as errors,
        SUM(CASE WHEN level = 'WARN' THEN 1 ELSE 0 END) as warnings,
        AVG(response_time) as avg_response_time,
        COUNT(DISTINCT service) as services
      FROM logs 
      WHERE timestamp > datetime('now', '-${timeRange}')
    `).first();
  }
  
  async getServiceStats(timeRange = '24 hours') {
    return await this.db.prepare(`
      SELECT 
        service,
        COUNT(*) as total,
        SUM(CASE WHEN level = 'ERROR' OR level = 'FATAL' THEN 1 ELSE 0 END) as errors,
        AVG(response_time) as avg_response_time
      FROM logs 
      WHERE timestamp > datetime('now', '-${timeRange}')
      GROUP BY service
      ORDER BY total DESC
    `).all();
  }
  
  async cleanup() {
    const result = await this.db.prepare(`
      DELETE FROM logs 
      WHERE timestamp < datetime('now', '-${LOG_RETENTION_DAYS} days')
    `).run();
    
    // Vacuum FTS index
    await this.db.exec(`INSERT INTO logs_fts(logs_fts) VALUES('optimize')`);
    
    return { deleted: result.meta?.changes || 0 };
  }
}

// Logflare integration
class LogflareClient {
  constructor(apiKey, sourceId) {
    this.apiKey = apiKey;
    this.sourceId = sourceId;
  }
  
  async send(log) {
    if (!this.apiKey) return false;
    
    try {
      const response = await fetch('https://api.logflare.app/logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': this.apiKey
        },
        body: JSON.stringify({
          source: this.sourceId,
          log_entry: log.message,
          metadata: {
            level: log.level,
            service: log.service,
            ...log.metadata
          }
        })
      });
      
      return response.ok;
    } catch (e) {
      console.error('Logflare send failed:', e);
      return false;
    }
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    
    const store = new LogStore(env.DB);
    await store.init();
    
    const logflare = env.LOGFLARE_API_KEY ? new LogflareClient(
      env.LOGFLARE_API_KEY,
      env.LOGFLARE_SOURCE_ID
    ) : null;
    
    // POST /log - Ingestion de log
    if (path === '/log' && request.method === 'POST') {
      const body = await request.json();
      
      // Validation
      if (!body.service || !body.message) {
        return jsonResponse({ error: 'service and message required' }, 400);
      }
      
      const log = {
        level: body.level?.toUpperCase() || 'INFO',
        service: body.service,
        message: body.message,
        metadata: body.metadata,
        requestId: body.requestId || request.headers.get('X-Request-ID'),
        userAgent: request.headers.get('User-Agent'),
        ip: request.headers.get('CF-Connecting-IP'),
        method: body.method,
        path: body.path,
        statusCode: body.statusCode,
        responseTime: body.responseTime
      };
      
      // Stockage local
      await store.write(log);
      
      // Envoi async à Logflare
      if (logflare) {
        ctx.waitUntil(logflare.send(log));
      }
      
      return jsonResponse({ success: true });
    }
    
    // POST /batch - Ingestion batch
    if (path === '/batch' && request.method === 'POST') {
      const body = await request.json();
      const logs = Array.isArray(body) ? body : body.logs;
      
      if (!Array.isArray(logs)) {
        return jsonResponse({ error: 'logs array required' }, 400);
      }
      
      const results = [];
      for (const log of logs) {
        try {
          await store.write({
            level: log.level?.toUpperCase() || 'INFO',
            service: log.service,
            message: log.message,
            metadata: log.metadata,
            requestId: log.requestId,
            statusCode: log.statusCode,
            responseTime: log.responseTime
          });
          results.push({ success: true });
        } catch (e) {
          results.push({ success: false, error: e.message });
        }
      }
      
      return jsonResponse({ 
        success: true, 
        processed: results.length,
        errors: results.filter(r => !r.success).length
      });
    }
    
    // GET /query - Recherche de logs
    if (path === '/query') {
      const options = {
        level: url.searchParams.get('level'),
        service: url.searchParams.get('service'),
        from: url.searchParams.get('from'),
        to: url.searchParams.get('to'),
        search: url.searchParams.get('q'),
        requestId: url.searchParams.get('requestId'),
        limit: parseInt(url.searchParams.get('limit')) || 100,
        offset: parseInt(url.searchParams.get('offset')) || 0
      };
      
      const logs = await store.query(options);
      return jsonResponse(logs);
    }
    
    // GET /stats - Statistiques
    if (path === '/stats') {
      const range = url.searchParams.get('range') || '24 hours';
      const stats = await store.getStats(range);
      const services = await store.getServiceStats(range);
      
      return jsonResponse({
        timeRange: range,
        ...stats,
        services: services.results
      });
    }
    
    // GET /logs - Dashboard HTML
    if (path === '/logs' || path === '/') {
      const range = url.searchParams.get('range') || '24 hours';
      const stats = await store.getStats(range);
      const services = await store.getServiceStats(range);
      const recentLogs = await store.query({ limit: 50 });
      
      return new Response(renderDashboard(stats, services.results, recentLogs.results), {
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      });
    }
    
    // GET /export - Export logs
    if (path === '/export') {
      const format = url.searchParams.get('format') || 'json';
      const options = {
        service: url.searchParams.get('service'),
        from: url.searchParams.get('from'),
        to: url.searchParams.get('to'),
        limit: 10000
      };
      
      const logs = await store.query(options);
      
      if (format === 'csv') {
        const csv = convertToCSV(logs.results);
        return new Response(csv, {
          headers: {
            'Content-Type': 'text/csv',
            'Content-Disposition': `attachment; filename="logs-${Date.now()}.csv"`
          }
        });
      }
      
      return jsonResponse(logs.results);
    }
    
    // POST /cleanup - Cleanup manuel (admin only)
    if (path === '/cleanup' && request.method === 'POST') {
      // Vérifier auth (à implémenter avec clé API)
      const result = await store.cleanup();
      return jsonResponse(result);
    }
    
    return new Response('Not Found', { status: 404 });
  },
  
  // Cron job pour cleanup
  async scheduled(event, env, ctx) {
    const store = new LogStore(env.DB);
    await store.init();
    
    // Cleanup quotidien à 3h du matin
    if (event.cron === '0 3 * * *') {
      const result = await store.cleanup();
      console.log('Log cleanup completed:', result);
    }
  }
};

function renderDashboard(stats, services, logs) {
  const getLevelColor = (level) => {
    const colors = {
      DEBUG: '#6b7280',
      INFO: '#3b82f6',
      WARN: '#f59e0b',
      ERROR: '#ef4444',
      FATAL: '#dc2626'
    };
    return colors[level] || '#6b7280';
  };
  
  const logsHtml = logs.map(log => `
    <tr>
      <td style="color: ${getLevelColor(log.level)}">${log.level}</td>
      <td>${log.service}</td>
      <td>${log.message.substring(0, 100)}${log.message.length > 100 ? '...' : ''}</td>
      <td>${new Date(log.timestamp).toLocaleString()}</td>
      <td>${log.response_time ? log.response_time + 'ms' : '-'}</td>
    </tr>
  `).join('');
  
  const servicesHtml = services.map(s => `
    <div class="service-stat">
      <span class="service-name">${s.service}</span>
      <div class="service-bars">
        <div class="bar total" style="width: 100%" title="${s.total} total"></div>
        ${s.errors > 0 ? `<div class="bar error" style="width: ${(s.errors/s.total*100)}%" title="${s.errors} errors"></div>` : ''}
      </div>
      <span class="service-avg">${Math.round(s.avg_response_time)}ms</span>
    </div>
  `).join('');
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Logs - Clawd</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #0a0a0a;
      color: #fff;
      padding: 40px 20px;
    }
    .container { max-width: 1400px; margin: 0 auto; }
    header { margin-bottom: 30px; }
    h1 { font-size: 2rem; margin-bottom: 10px; }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      margin-bottom: 30px;
    }
    .stat-card {
      background: #111;
      border: 1px solid #222;
      border-radius: 8px;
      padding: 20px;
    }
    .stat-value { font-size: 2rem; font-weight: 700; }
    .stat-value.errors { color: #ef4444; }
    .stat-value.warnings { color: #f59e0b; }
    .stat-label { color: #666; font-size: 0.9rem; }
    .panels {
      display: grid;
      grid-template-columns: 1fr 350px;
      gap: 20px;
    }
    .panel {
      background: #111;
      border: 1px solid #222;
      border-radius: 8px;
      padding: 20px;
    }
    .panel h2 { margin-bottom: 20px; font-size: 1.1rem; }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.85rem;
    }
    th, td { padding: 10px; text-align: left; border-bottom: 1px solid #222; }
    th { color: #666; font-weight: 500; }
    .service-stat {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 0;
      border-bottom: 1px solid #222;
    }
    .service-name { width: 120px; font-size: 0.85rem; }
    .service-bars {
      flex: 1;
      height: 6px;
      background: #222;
      border-radius: 3px;
      overflow: hidden;
      position: relative;
    }
    .bar { position: absolute; height: 100%; border-radius: 3px; }
    .bar.total { background: #3b82f6; }
    .bar.error { background: #ef4444; }
    .service-avg { width: 50px; text-align: right; font-size: 0.75rem; color: #666; }
    @media (max-width: 1024px) {
      .panels { grid-template-columns: 1fr; }
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>📊 Log Explorer</h1>
    </header>
    
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-value">${stats.total?.toLocaleString() || 0}</div>
        <div class="stat-label">Total Logs (24h)</div>
      </div>
      <div class="stat-card">
        <div class="stat-value errors">${stats.errors || 0}</div>
        <div class="stat-label">Errors</div>
      </div>
      <div class="stat-card">
        <div class="stat-value warnings">${stats.warnings || 0}</div>
        <div class="stat-label">Warnings</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${Math.round(stats.avg_response_time || 0)}ms</div>
        <div class="stat-label">Avg Response Time</div>
      </div>
    </div>
    
    <div class="panels">
      <div class="panel">
        <h2>Recent Logs</h2>
        <table>
          <thead>
            <tr>
              <th>Level</th>
              <th>Service</th>
              <th>Message</th>
              <th>Time</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            ${logsHtml}
          </tbody>
        </table>
      </div>
      
      <div class="panel">
        <h2>Services</h2>
        ${servicesHtml}
      </div>
    </div>
  </div>
</body>
</html>`;
}

function convertToCSV(logs) {
  const headers = ['timestamp', 'level', 'service', 'message', 'status_code', 'response_time'];
  const rows = logs.map(log => [
    log.timestamp,
    log.level,
    log.service,
    `"${(log.message || '').replace(/"/g, '""')}"`,
    log.status_code || '',
    log.response_time || ''
  ]);
  
  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
