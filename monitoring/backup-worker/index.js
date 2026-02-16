// ============================================
// 💾 BACKUP D1 WORKER
// Automated backups avec R2 + versioning
// ============================================

const BACKUP_CONFIG = {
  schedule: '0 2 * * *',  // 2h du matin tous les jours
  retentionDays: 30,
  compression: true,
  encryption: false,  // Activer pour production sensible
  formats: ['sql', 'json'],
  notifyOnSuccess: false,
  notifyOnFailure: true
};

class BackupManager {
  constructor(env) {
    this.env = env;
    this.r2 = env.BACKUP_BUCKET;
  }
  
  async init() {
    // Créer table de tracking si nécessaire
    if (this.env.DB) {
      await this.env.DB.exec(`
        CREATE TABLE IF NOT EXISTS backups (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          backup_id TEXT UNIQUE NOT NULL,
          database_name TEXT NOT NULL,
          format TEXT NOT NULL,
          size_bytes INTEGER,
          checksum TEXT,
          status TEXT DEFAULT 'running',
          started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          completed_at DATETIME,
          error_message TEXT,
          r2_key TEXT
        );
        
        CREATE INDEX IF NOT EXISTS idx_backups_db ON backups(database_name);
        CREATE INDEX IF NOT EXISTS idx_backups_time ON backups(started_at);
      `);
    }
  }
  
  async backupDatabase(dbBinding, dbName, options = {}) {
    const backupId = `${dbName}-${Date.now()}`;
    const startedAt = new Date().toISOString();
    
    // Enregistrer début backup
    await this.trackBackup(backupId, dbName, 'sql', 'running');
    
    try {
      // Export SQL via l'API D1
      const exportUrl = `https://api.cloudflare.com/client/v4/accounts/${this.env.CF_ACCOUNT_ID}/d1/database/${this.getDatabaseId(dbBinding)}/export`;
      
      const response = await fetch(exportUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.env.CF_API_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          outputFormat: 'sql'
        })
      });
      
      if (!response.ok) {
        throw new Error(`Export failed: ${response.status} ${await response.text()}`);
      }
      
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(`Export API error: ${JSON.stringify(result.errors)}`);
      }
      
      // Télécharger le fichier
      const downloadResponse = await fetch(result.result.signedUrl);
      if (!downloadResponse.ok) {
        throw new Error('Failed to download backup');
      }
      
      const sqlContent = await downloadResponse.text();
      
      // Upload vers R2
      const r2Key = `backups/${dbName}/${startedAt.split('T')[0]}/${backupId}.sql`;
      await this.r2.put(r2Key, sqlContent, {
        customMetadata: {
          'database': dbName,
          'backup-id': backupId,
          'created-at': startedAt,
          'format': 'sql'
        }
      });
      
      // Backup JSON aussi (pour restauration facile)
      if (options.includeJson) {
        await this.backupAsJson(dbBinding, dbName, backupId, startedAt);
      }
      
      // Mettre à jour tracking
      await this.updateBackupStatus(backupId, 'completed', {
        sizeBytes: sqlContent.length,
        r2Key
      });
      
      // Nettoyer vieux backups
      await this.cleanupOldBackups(dbName);
      
      return {
        success: true,
        backupId,
        size: sqlContent.length,
        r2Key,
        duration: Date.now() - new Date(startedAt).getTime()
      };
      
    } catch (error) {
      await this.updateBackupStatus(backupId, 'failed', {
        errorMessage: error.message
      });
      
      throw error;
    }
  }
  
  async backupAsJson(dbBinding, dbName, backupId, startedAt) {
    // Cette méthode nécessite une approche différente - on parcourt les tables
    // Pour l'instant, placeholder
    console.log('JSON backup not yet implemented');
  }
  
  async trackBackup(backupId, dbName, format, status) {
    if (!this.env.DB) return;
    
    await this.env.DB.prepare(`
      INSERT INTO backups (backup_id, database_name, format, status)
      VALUES (?, ?, ?, ?)
    `).bind(backupId, dbName, format, status).run();
  }
  
  async updateBackupStatus(backupId, status, details = {}) {
    if (!this.env.DB) return;
    
    await this.env.DB.prepare(`
      UPDATE backups 
      SET status = ?, 
          completed_at = datetime('now'),
          size_bytes = ?,
          r2_key = ?,
          error_message = ?
      WHERE backup_id = ?
    `).bind(
      status,
      details.sizeBytes || null,
      details.r2Key || null,
      details.errorMessage || null,
      backupId
    ).run();
  }
  
  async cleanupOldBackups(dbName) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - BACKUP_CONFIG.retentionDays);
    
    // Lister vieux backups dans R2
    const prefix = `backups/${dbName}/`;
    const objects = await this.r2.list({ prefix });
    
    for (const obj of objects.objects || []) {
      if (obj.uploaded < cutoff) {
        await this.r2.delete(obj.key);
        console.log(`Deleted old backup: ${obj.key}`);
      }
    }
    
    // Cleanup table tracking
    if (this.env.DB) {
      await this.env.DB.prepare(`
        DELETE FROM backups 
        WHERE database_name = ? 
        AND started_at < datetime('now', '-${BACKUP_CONFIG.retentionDays} days')
      `).bind(dbName).run();
    }
  }
  
  async listBackups(dbName = null) {
    if (!this.env.DB) return [];
    
    let sql = 'SELECT * FROM backups ORDER BY started_at DESC';
    if (dbName) {
      sql = 'SELECT * FROM backups WHERE database_name = ? ORDER BY started_at DESC';
      return await this.env.DB.prepare(sql).bind(dbName).all();
    }
    
    return await this.env.DB.prepare(sql).all();
  }
  
  async restoreBackup(backupId, targetDb = null) {
    // Récupérer info backup
    const backup = await this.env.DB?.prepare(`
      SELECT * FROM backups WHERE backup_id = ?
    `).bind(backupId).first();
    
    if (!backup) {
      throw new Error('Backup not found');
    }
    
    // Télécharger depuis R2
    const object = await this.r2.get(backup.r2_key);
    if (!object) {
      throw new Error('Backup file not found in R2');
    }
    
    const sql = await object.text();
    
    // Restaurer (cette partie nécessite l'API D1 admin)
    // Pour l'instant, on retourne le SQL pour restauration manuelle
    return {
      success: true,
      sql,
      instructions: 'Use wrangler d1 execute with the provided SQL'
    };
  }
  
  getDatabaseId(binding) {
    // Mapping binding -> database_id
    const mapping = {
      'DB': this.env.DB_DATABASE_ID,
      'MONITORING_DB': this.env.MONITORING_DB_ID
    };
    return mapping[binding] || this.env.DB_DATABASE_ID;
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    
    const manager = new BackupManager(env);
    await manager.init();
    
    // POST /backup - Lancer backup manuel
    if (path === '/backup' && request.method === 'POST') {
      const body = await request.json();
      const dbName = body.database || 'clawd-monitoring';
      
      try {
        const result = await manager.backupDatabase('DB', dbName, {
          includeJson: body.includeJson
        });
        
        return jsonResponse(result);
      } catch (error) {
        return jsonResponse({ 
          success: false, 
          error: error.message 
        }, 500);
      }
    }
    
    // GET /backups - Lister backups
    if (path === '/backups') {
      const dbName = url.searchParams.get('database');
      const backups = await manager.listBackups(dbName);
      return jsonResponse(backups.results || []);
    }
    
    // GET /restore/:id - Récupérer backup pour restauration
    const restoreMatch = path.match(/^\/restore\/(.+)$/);
    if (restoreMatch) {
      const backupId = restoreMatch[1];
      
      try {
        const result = await manager.restoreBackup(backupId);
        return jsonResponse(result);
      } catch (error) {
        return jsonResponse({ 
          success: false, 
          error: error.message 
        }, 500);
      }
    }
    
    // GET /config - Configuration
    if (path === '/config') {
      return jsonResponse(BACKUP_CONFIG);
    }
    
    // GET / - Dashboard
    if (path === '/') {
      const backups = await manager.listBackups();
      return new Response(renderDashboard(backups.results || []), {
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      });
    }
    
    return new Response('Not Found', { status: 404 });
  },
  
  // Cron job pour backup automatique
  async scheduled(event, env, ctx) {
    const manager = new BackupManager(env);
    await manager.init();
    
    // Liste des bases à backuper
    const databases = [
      { binding: 'DB', name: 'clawd-monitoring' }
    ];
    
    for (const db of databases) {
      try {
        console.log(`Starting backup for ${db.name}...`);
        const result = await manager.backupDatabase(db.binding, db.name);
        console.log(`Backup completed:`, result);
        
        // Notification succès (optionnel)
        if (BACKUP_CONFIG.notifyOnSuccess && env.ALERTS_WORKER_URL) {
          await fetch(`${env.ALERTS_WORKER_URL}/alert`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              severity: 'LOW',
              service: 'backup-worker',
              message: `Backup completed: ${db.name}`,
              metadata: result
            })
          });
        }
        
      } catch (error) {
        console.error(`Backup failed for ${db.name}:`, error);
        
        // Notification échec
        if (BACKUP_CONFIG.notifyOnFailure && env.ALERTS_WORKER_URL) {
          await fetch(`${env.ALERTS_WORKER_URL}/alert`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              severity: 'HIGH',
              service: 'backup-worker',
              message: `Backup failed: ${db.name}`,
              metadata: { error: error.message }
            })
          });
        }
      }
    }
  }
};

function renderDashboard(backups) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#22c55e';
      case 'running': return '#3b82f6';
      case 'failed': return '#ef4444';
      default: return '#666';
    }
  };
  
  const backupsHtml = backups.map(b => `
    <tr>
      <td><span class="status" style="color: ${getStatusColor(b.status)}">●</span></td>
      <td>${b.backup_id}</td>
      <td>${b.database_name}</td>
      <td>${b.format}</td>
      <td>${b.size_bytes ? (b.size_bytes / 1024 / 1024).toFixed(2) + ' MB' : '-'}</td>
      <td>${new Date(b.started_at).toLocaleString()}</td>
      <td>${b.status}</td>
      <td>
        ${b.status === 'completed' 
          ? `<a href="/restore/${b.backup_id}" class="btn">Restore</a>` 
          : '-'}
      </td>
    </tr>
  `).join('');
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Backups - Clawd</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #0a0a0a;
      color: #fff;
      padding: 40px 20px;
    }
    .container { max-width: 1200px; margin: 0 auto; }
    header { margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
    h1 { font-size: 2rem; }
    table {
      width: 100%;
      border-collapse: collapse;
      background: #111;
      border: 1px solid #222;
      border-radius: 8px;
      overflow: hidden;
    }
    th, td { padding: 15px; text-align: left; border-bottom: 1px solid #222; }
    th { background: #0a0a0a; color: #666; font-weight: 500; }
    .status { font-size: 1.5rem; }
    .btn {
      background: #3b82f6;
      color: white;
      padding: 6px 12px;
      border-radius: 4px;
      text-decoration: none;
      font-size: 0.85rem;
    }
    .btn:hover { background: #2563eb; }
    .summary {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
      margin-bottom: 30px;
    }
    .summary-card {
      background: #111;
      border: 1px solid #222;
      border-radius: 8px;
      padding: 20px;
      text-align: center;
    }
    .summary-value { font-size: 2rem; font-weight: 700; }
    .summary-label { color: #666; margin-top: 5px; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>💾 Backups</h1>
      <span style="color: #666;">Daily at 2:00 AM • 30 days retention</span>
    </header>
    
    <div class="summary">
      <div class="summary-card">
        <div class="summary-value" style="color: #22c55e;">${backups.filter(b => b.status === 'completed').length}</div>
        <div class="summary-label">Successful</div>
      </div>
      <div class="summary-card">
        <div class="summary-value" style="color: #ef4444;">${backups.filter(b => b.status === 'failed').length}</div>
        <div class="summary-label">Failed</div>
      </div>
      <div class="summary-card">
        <div class="summary-value">${(backups.filter(b => b.size_bytes).reduce((a, b) => a + (b.size_bytes || 0), 0) / 1024 / 1024).toFixed(1)} MB</div>
        <div class="summary-label">Total Size</div>
      </div>
    </div>
    
    <table>
      <thead>
        <tr>
          <th></th>
          <th>Backup ID</th>
          <th>Database</th>
          <th>Format</th>
          <th>Size</th>
          <th>Created</th>
          <th>Status</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        ${backupsHtml}
      </tbody>
    </table>
  </div>
</body>
</html>`;
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
