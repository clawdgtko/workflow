// ============================================
// 🚨 ALERTING WORKER - Production Alerts
// Multi-canal: Discord + Email + Webhooks
// ============================================

const ALERT_CONFIG = {
  // Seuils d'alerte
  thresholds: {
    errorRate: 5,        // % erreurs/minute
    responseTime: 5000,  // ms
    cpuUsage: 80,        // %
    memoryUsage: 85,     // %
    diskUsage: 90,       // %
    failedRequests: 100  // requêtes échouées/min
  },
  
  // Niveaux de gravité
  severity: {
    CRITICAL: { color: 0xff0000, emoji: '🚨', ttl: 0 },
    HIGH:     { color: 0xff6b35, emoji: '⚠️',  ttl: 300 },
    MEDIUM:   { color: 0xffd700, emoji: '⚡',  ttl: 900 },
    LOW:      { color: 0x00ff88, emoji: 'ℹ️',  ttl: 3600 }
  },
  
  // Escalation
  escalation: {
    enabled: true,
    delays: [5, 15, 30], // minutes entre escalations
    channels: ['discord', 'email', 'sms']
  }
};

// Stockage D1 pour historique et déduplication
class AlertStore {
  constructor(db) {
    this.db = db;
  }
  
  async init() {
    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        alert_id TEXT UNIQUE NOT NULL,
        severity TEXT NOT NULL,
        service TEXT NOT NULL,
        message TEXT NOT NULL,
        metadata TEXT,
        status TEXT DEFAULT 'firing',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        resolved_at DATETIME,
        acknowledged_by TEXT,
        acknowledged_at DATETIME,
        escalation_level INTEGER DEFAULT 0
      );
      
      CREATE INDEX IF NOT EXISTS idx_alerts_status ON alerts(status);
      CREATE INDEX IF NOT EXISTS idx_alerts_service ON alerts(service);
      CREATE INDEX IF NOT EXISTS idx_alerts_created ON alerts(created_at);
      
      CREATE TABLE IF NOT EXISTS alert_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        alert_id TEXT NOT NULL,
        action TEXT NOT NULL,
        actor TEXT,
        details TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);
  }
  
  async createAlert(alert) {
    const alertId = `${alert.service}-${alert.type}-${Date.now()}`;
    
    // Vérifier déduplication (alerte similaire dans les dernières minutes)
    const duplicate = await this.db.prepare(`
      SELECT id FROM alerts 
      WHERE service = ? AND message = ? 
      AND status = 'firing' 
      AND created_at > datetime('now', '-10 minutes')
    `).bind(alert.service, alert.message).first();
    
    if (duplicate) {
      return { id: duplicate.id, deduplicated: true };
    }
    
    await this.db.prepare(`
      INSERT INTO alerts (alert_id, severity, service, message, metadata)
      VALUES (?, ?, ?, ?, ?)
    `).bind(
      alertId,
      alert.severity,
      alert.service,
      alert.message,
      JSON.stringify(alert.metadata || {})
    ).run();
    
    return { id: alertId, deduplicated: false };
  }
  
  async resolveAlert(service, type) {
    const result = await this.db.prepare(`
      UPDATE alerts 
      SET status = 'resolved', resolved_at = datetime('now')
      WHERE service = ? AND message LIKE ? AND status = 'firing'
      RETURNING alert_id
    `).bind(service, `%${type}%`).first();
    
    return result;
  }
  
  async getActiveAlerts(service = null) {
    let sql = `SELECT * FROM alerts WHERE status = 'firing'`;
    if (service) sql += ` AND service = '${service}'`;
    sql += ` ORDER BY created_at DESC`;
    
    return await this.db.prepare(sql).all();
  }
  
  async acknowledgeAlert(alertId, user) {
    await this.db.prepare(`
      UPDATE alerts 
      SET acknowledged_by = ?, acknowledged_at = datetime('now')
      WHERE alert_id = ?
    `).bind(user, alertId).run();
  }
}

// Discord webhook notifier
class DiscordNotifier {
  constructor(webhookUrl) {
    this.webhookUrl = webhookUrl;
  }
  
  async send(alert) {
    const config = ALERT_CONFIG.severity[alert.severity] || ALERT_CONFIG.severity.MEDIUM;
    
    const embed = {
      title: `${config.emoji} ${alert.severity}: ${alert.service}`,
      description: alert.message,
      color: config.color,
      timestamp: new Date().toISOString(),
      fields: [],
      footer: { text: `Alert ID: ${alert.id} | claudi-actions` }
    };
    
    // Ajouter métadonnées
    if (alert.metadata) {
      for (const [key, value] of Object.entries(alert.metadata)) {
        if (typeof value === 'object') {
          embed.fields.push({
            name: key,
            value: '```json\n' + JSON.stringify(value, null, 2).substring(0, 1000) + '\n```',
            inline: false
          });
        } else {
          embed.fields.push({
            name: key,
            value: String(value).substring(0, 1000),
            inline: true
          });
        }
      }
    }
    
    // Ajouter liens d'action
    embed.fields.push({
      name: 'Actions',
      value: `[📊 Dashboard](https://apps-gtworkspace.clawdgtko-2a7.workers.dev/status) | [📋 Logs](https://apps-gtworkspace.clawdgtko-2a7.workers.dev/logs) | [🔧 Runbook](https://github.com/gtko/runbooks/blob/main/${alert.service}.md)`,
      inline: false
    });
    
    const payload = {
      username: 'Clawd Alert Manager',
      avatar_url: 'https://cdn.discordapp.com/embed/avatars/0.png',
      embeds: [embed]
    };
    
    const response = await fetch(this.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
      console.error('Discord webhook failed:', await response.text());
      return false;
    }
    
    return true;
  }
  
  async sendRecovery(alert) {
    const embed = {
      title: `✅ RESOLVED: ${alert.service}`,
      description: `Alerte résolue: ${alert.message}`,
      color: 0x00ff88,
      timestamp: new Date().toISOString(),
      footer: { text: `Alert ID: ${alert.id}` }
    };
    
    const payload = {
      username: 'Clawd Alert Manager',
      avatar_url: 'https://cdn.discordapp.com/embed/avatars/0.png',
      embeds: [embed]
    };
    
    await fetch(this.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  }
}

// Email notifier via Resend
class EmailNotifier {
  constructor(apiKey, fromEmail, toEmails) {
    this.apiKey = apiKey;
    this.fromEmail = fromEmail;
    this.toEmails = Array.isArray(toEmails) ? toEmails : [toEmails];
  }
  
  async send(alert) {
    const config = ALERT_CONFIG.severity[alert.severity] || ALERT_CONFIG.severity.MEDIUM;
    
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: -apple-system, sans-serif; line-height: 1.6; color: #333; }
    .header { background: #${config.color.toString(16).padStart(6, '0')}; color: white; padding: 20px; }
    .content { padding: 20px; }
    .metadata { background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0; }
    .footer { padding: 20px; color: #666; font-size: 12px; }
    table { width: 100%; border-collapse: collapse; }
    td { padding: 8px; border-bottom: 1px solid #ddd; }
    .severity-${alert.severity.toLowerCase()} { color: #${config.color.toString(16).padStart(6, '0')}; font-weight: bold; }
  </style>
</head>
<body>
  <div class="header">
    <h1>${config.emoji} ${alert.severity} Alert</h1>
    <p>Service: <strong>${alert.service}</strong></p>
  </div>
  <div class="content">
    <h2>${alert.message}</h2>
    <p class="severity-${alert.severity.toLowerCase()}">Severity: ${alert.severity}</p>
    <p>Time: ${new Date().toISOString()}</p>
    <p>Alert ID: ${alert.id}</p>
    
    ${alert.metadata ? `
    <div class="metadata">
      <h3>Metadata</h3>
      <table>
        ${Object.entries(alert.metadata).map(([k, v]) => `
          <tr><td><strong>${k}</strong></td><td>${typeof v === 'object' ? JSON.stringify(v) : v}</td></tr>
        `).join('')}
      </table>
    </div>
    ` : ''}
    
    <p>
      <a href="https://apps-gtworkspace.clawdgtko-2a7.workers.dev/status">View Dashboard</a> |
      <a href="https://apps-gtworkspace.clawdgtko-2a7.workers.dev/logs">View Logs</a>
    </p>
  </div>
  <div class="footer">
    <p>Clawd Monitoring System</p>
    <p>This is an automated alert. Please do not reply.</p>
  </div>
</body>
</html>`;
    
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: this.fromEmail,
        to: this.toEmails,
        subject: `${config.emoji} [${alert.severity}] ${alert.service}: ${alert.message.substring(0, 50)}...`,
        html: html
      })
    });
    
    if (!response.ok) {
      console.error('Email send failed:', await response.text());
      return false;
    }
    
    return true;
  }
}

// Routeur principal
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    
    // Initialize stores
    const alertStore = new AlertStore(env.DB);
    await alertStore.init();
    
    const discord = env.DISCORD_WEBHOOK_URL ? new DiscordNotifier(env.DISCORD_WEBHOOK_URL) : null;
    const email = env.RESEND_API_KEY ? new EmailNotifier(
      env.RESEND_API_KEY,
      env.ALERT_FROM_EMAIL || 'alerts@clawd.dev',
      env.ALERT_EMAIL_TO?.split(',') || ['ops@clawd.dev']
    ) : null;
    
    // API Endpoints
    
    // POST /alert - Créer une alerte
    if (path === '/alert' && request.method === 'POST') {
      const body = await request.json();
      
      const alert = {
        severity: body.severity || 'MEDIUM',
        service: body.service,
        message: body.message,
        metadata: body.metadata || {},
        channels: body.channels || ['discord', 'email']
      };
      
      // Sauvegarder en D1
      const { id, deduplicated } = await alertStore.createAlert(alert);
      alert.id = id;
      
      if (deduplicated) {
        return jsonResponse({ success: true, id, deduplicated: true });
      }
      
      // Envoyer notifications
      const results = [];
      
      if (discord && alert.channels.includes('discord')) {
        results.push(await discord.send(alert));
      }
      
      if (email && alert.channels.includes('email')) {
        results.push(await email.send(alert));
      }
      
      return jsonResponse({ 
        success: true, 
        id,
        notifications: results.filter(Boolean).length
      });
    }
    
    // POST /resolve - Résoudre une alerte
    if (path === '/resolve' && request.method === 'POST') {
      const body = await request.json();
      const result = await alertStore.resolveAlert(body.service, body.type);
      
      if (result && discord) {
        await discord.sendRecovery({ 
          id: result.alert_id, 
          service: body.service, 
          message: body.message 
        });
      }
      
      return jsonResponse({ success: true, resolved: !!result });
    }
    
    // GET /alerts - Liste des alertes actives
    if (path === '/alerts') {
      const service = url.searchParams.get('service');
      const alerts = await alertStore.getActiveAlerts(service);
      return jsonResponse(alerts);
    }
    
    // POST /ack - Acquitter une alerte
    if (path === '/ack' && request.method === 'POST') {
      const body = await request.json();
      await alertStore.acknowledgeAlert(body.alertId, body.user);
      return jsonResponse({ success: true });
    }
    
    // GET /config - Configuration des seuils
    if (path === '/config') {
      return jsonResponse(ALERT_CONFIG);
    }
    
    // GET /health - Santé du service
    if (path === '/health') {
      return jsonResponse({ 
        status: 'healthy',
        timestamp: Date.now(),
        version: '1.0.0'
      });
    }
    
    return new Response('Not Found', { status: 404 });
  },
  
  // Cron job pour escalation et cleanup
  async scheduled(event, env, ctx) {
    const alertStore = new AlertStore(env.DB);
    await alertStore.init();
    
    // Escalation des alertes non-acquittées
    const escalationAlerts = await env.DB.prepare(`
      SELECT * FROM alerts 
      WHERE status = 'firing' 
      AND acknowledged_at IS NULL
      AND escalation_level < 3
      AND datetime(created_at, '+' || (escalation_level * 5) || ' minutes') < datetime('now')
    `).all();
    
    for (const alert of escalationAlerts.results || []) {
      // Augmenter niveau escalation
      await env.DB.prepare(`
        UPDATE alerts SET escalation_level = escalation_level + 1 WHERE alert_id = ?
      `).bind(alert.alert_id).run();
      
      // Envoyer escalation
      if (env.DISCORD_WEBHOOK_URL) {
        const discord = new DiscordNotifier(env.DISCORD_WEBHOOK_URL);
        await discord.send({
          severity: 'HIGH',
          service: alert.service,
          message: `⬆️ ESCALATION #${alert.escalation_level + 1}: ${alert.message}`,
          id: alert.alert_id,
          metadata: { 
            originalAlert: JSON.parse(alert.metadata || '{}'),
            escalationLevel: alert.escalation_level + 1,
            timeOpen: Math.floor((Date.now() - new Date(alert.created_at).getTime()) / 60000) + ' minutes'
          }
        });
      }
    }
    
    // Cleanup anciennes alertes résolues (> 90 jours)
    await env.DB.prepare(`
      DELETE FROM alerts 
      WHERE status = 'resolved' 
      AND resolved_at < datetime('now', '-90 days')
    `).run();
  }
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
