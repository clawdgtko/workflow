#!/usr/bin/env node
const fs = require('fs').promises;
const path = require('path');
const http = require('http');
const { spawn, exec } = require('child_process');
const NewsScraper = require('./scraper');
const Translator = require('./translator');

const OUTPUT_DIR = path.join(__dirname, 'output');
const DATA_FILE = path.join(OUTPUT_DIR, 'data.json');
const HTML_FILE = path.join(OUTPUT_DIR, 'index.html');

class DailyBriefingBuilder {
  constructor() {
    this.articles = [];
    this.server = null;
    this.tunnelProcess = null;
  }

  async build() {
    console.log('🏗️  Starting Daily Briefing build...\n');
    
    try {
      // 1. Ensure output directory exists
      await fs.mkdir(OUTPUT_DIR, { recursive: true });
      
      // 2. Scrape articles
      console.log('🔍 Step 1: Scraping sources...');
      const scraper = new NewsScraper();
      this.articles = await scraper.scrapeAll();
      
      // 3. Translate to French (using optimized translator)
      console.log('\n🌍 Step 2: Translating to French...');
      const translator = new Translator();
      this.articles = await translator.translateArticles(this.articles);
      
      // Sauvegarder les données traduites
      await fs.writeFile(DATA_FILE, JSON.stringify(this.articles, null, 2));
      
      // 4. Generate HTML
      console.log('\n🎨 Step 3: Generating HTML...');
      await this.generateHTML();
      console.log(`  ✓ HTML generated: ${HTML_FILE}`);
      
      // 5. Start HTTP server
      console.log('\n🌐 Step 4: Starting HTTP server...');
      const port = await this.startServer();
      console.log(`  ✓ Server running on http://localhost:${port}`);
      
      // 6. Start Cloudflare tunnel
      console.log('\n☁️  Step 5: Starting Cloudflare tunnel...');
      const tunnelUrl = await this.startTunnel(port);
      console.log(`  ✓ Tunnel URL: ${tunnelUrl}`);
      
      // 6. Save results
      const results = {
        timestamp: new Date().toISOString(),
        articleCount: this.articles.length,
        localUrl: `http://localhost:${port}`,
        tunnelUrl: tunnelUrl,
        categories: this.getCategoryCounts()
      };
      await fs.writeFile(path.join(OUTPUT_DIR, 'results.json'), JSON.stringify(results, null, 2));
      
      // 7. Print summary
      this.printSummary(tunnelUrl);
      
      return {
        tunnelUrl,
        articleCount: this.articles.length,
        results
      };
      
    } catch (error) {
      console.error('\n❌ Build failed:', error.message);
      throw error;
    }
  }

  getCategoryCounts() {
    const counts = {};
    for (const article of this.articles) {
      counts[article.category] = (counts[article.category] || 0) + 1;
    }
    return counts;
  }

  async generateHTML() {
    const template = await fs.readFile(path.join(__dirname, 'template.html'), 'utf-8');
    
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    const timestamp = now.toLocaleString('fr-FR');
    
    // Group articles by category
    const categories = {};
    for (const article of this.articles) {
      if (!categories[article.category]) {
        categories[article.category] = [];
      }
      categories[article.category].push(article);
    }
    
    // Generate category sections
    let categoriesHTML = '';
    for (const [category, articles] of Object.entries(categories)) {
      categoriesHTML += this.generateCategorySection(category, articles);
    }
    
    // Replace placeholders
    let html = template
      .replace('{{TITLE}}', `Daily Briefing - ${dateStr}`)
      .replace('{{DATE}}', dateStr)
      .replace('{{ARTICLE_COUNT}}', this.articles.length.toString())
      .replace('{{TIMESTAMP}}', timestamp)
      .replace('{{CATEGORIES}}', categoriesHTML);
    
    await fs.writeFile(HTML_FILE, html);
  }

  generateCategorySection(category, articles) {
    let html = `
      <section class="mb-10">
        <h2 class="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
          <span class="text-3xl">${category.split(' ')[0]}</span>
          <span>${category.split(' ')[1] || ''}</span>
          <span class="bg-gray-200 text-gray-700 text-sm px-3 py-1 rounded-full">${articles.length}</span>
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    `;
    
    for (const article of articles) {
      html += this.generateArticleCard(article);
    }
    
    html += `
        </div>
      </section>
    `;
    
    return html;
  }

  generateArticleCard(article) {
    const date = new Date(article.date).toLocaleDateString('fr-FR');
    const hotBadge = article.isHot 
      ? `<span class="hot-badge bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">🔥 HOT</span>` 
      : '';
    const scoreBadge = article.score 
      ? `<span class="bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-1 rounded">⭐ ${article.score.toLocaleString()}</span>` 
      : '';
    
    return `
      <article class="bg-white rounded-xl shadow-md overflow-hidden card-hover border border-gray-100 h-full flex flex-col">
        <div class="p-6 flex-grow">
          <div class="flex items-start justify-between mb-3">
            <span class="text-xs font-semibold text-primary-600 bg-primary-50 px-2 py-1 rounded">${article.source}</span>
            ${hotBadge}
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
            <a href="${article.url}" target="_blank" rel="noopener noreferrer" class="hover:text-primary-600 transition-colors">
              ${article.title}
            </a>
          </h3>
          <p class="text-gray-600 text-sm mb-4 line-clamp-3">${article.summary || 'Pas de description disponible'}</p>
        </div>
        <div class="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
          <div class="flex items-center gap-2">
            ${scoreBadge}
            ${article.comments ? `<span class="text-xs text-gray-500">💬 ${article.comments}</span>` : ''}
          </div>
          <span class="text-xs text-gray-400">${date}</span>
        </div>
      </article>
    `;
  }

  async startServer() {
    return new Promise((resolve, reject) => {
      const server = http.createServer(async (req, res) => {
        try {
          let filePath;
          if (req.url === '/' || req.url === '/index.html') {
            filePath = HTML_FILE;
          } else if (req.url === '/data.json') {
            filePath = DATA_FILE;
          } else {
            res.writeHead(404);
            res.end('Not found');
            return;
          }
          
          const content = await fs.readFile(filePath);
          const contentType = filePath.endsWith('.json') ? 'application/json' : 'text/html';
          
          res.writeHead(200, { 'Content-Type': contentType });
          res.end(content);
        } catch (error) {
          res.writeHead(500);
          res.end('Server error');
        }
      });
      
      server.listen(0, '0.0.0.0', () => {
        const port = server.address().port;
        this.server = server;
        resolve(port);
      });
      
      server.on('error', reject);
    });
  }

  async startTunnel(port) {
    return new Promise((resolve, reject) => {
      // Try cloudflared first
      const tunnel = spawn('cloudflared', ['tunnel', '--url', `http://localhost:${port}`], {
        stdio: ['ignore', 'pipe', 'pipe']
      });
      
      this.tunnelProcess = tunnel;
      
      let tunnelUrl = null;
      let timeout = setTimeout(() => {
        if (!tunnelUrl) {
          tunnel.kill();
          // Fallback: try localtunnel
          this.startLocaltunnel(port).then(resolve).catch(reject);
        }
      }, 15000);
      
      tunnel.stdout.on('data', (data) => {
        const output = data.toString();
        console.log('  ' + output.trim());
        
        // Extract URL from cloudflared output
        const match = output.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
        if (match && !tunnelUrl) {
          tunnelUrl = match[0];
          clearTimeout(timeout);
          resolve(tunnelUrl);
        }
      });
      
      tunnel.stderr.on('data', (data) => {
        const output = data.toString();
        // Only log warnings/errors, not the full tunnel URL (logged in stdout)
        if (!output.includes('trycloudflare.com')) {
          console.log('  [tunnel] ' + output.trim());
        }
      });
      
      tunnel.on('error', () => {
        clearTimeout(timeout);
        // Fallback to localtunnel
        this.startLocaltunnel(port).then(resolve).catch(reject);
      });
      
      tunnel.on('close', (code) => {
        if (!tunnelUrl) {
          clearTimeout(timeout);
          this.startLocaltunnel(port).then(resolve).catch(reject);
        }
      });
    });
  }

  async startLocaltunnel(port) {
    console.log('  🔄 Trying localtunnel as fallback...');
    return new Promise((resolve, reject) => {
      const lt = spawn('npx', ['localtunnel', '--port', port.toString()], {
        stdio: ['ignore', 'pipe', 'pipe']
      });
      
      this.tunnelProcess = lt;
      
      let tunnelUrl = null;
      let timeout = setTimeout(() => {
        if (!tunnelUrl) {
          lt.kill();
          reject(new Error('Localtunnel timeout'));
        }
      }, 15000);
      
      lt.stdout.on('data', (data) => {
        const output = data.toString();
        const match = output.match(/https:\/\/[^\s]+\.loca\.lt/);
        if (match && !tunnelUrl) {
          tunnelUrl = match[0];
          clearTimeout(timeout);
          resolve(tunnelUrl);
        }
      });
      
      lt.stderr.on('data', (data) => {
        console.log('  [lt] ' + data.toString().trim());
      });
      
      lt.on('error', (err) => {
        clearTimeout(timeout);
        reject(err);
      });
    });
  }

  printSummary(tunnelUrl) {
    console.log('\n' + '='.repeat(60));
    console.log('✅ DAILY BRIEFING GENERATED SUCCESSFULLY!');
    console.log('='.repeat(60));
    console.log(`\n📊 Statistics:`);
    console.log(`   Total articles: ${this.articles.length}`);
    
    const categories = this.getCategoryCounts();
    for (const [cat, count] of Object.entries(categories)) {
      console.log(`   ${cat}: ${count}`);
    }
    
    console.log(`\n🔗 URLs:`);
    console.log(`   Local:  http://localhost:${this.server?.address()?.port || 'unknown'}`);
    console.log(`   Public: ${tunnelUrl}`);
    
    console.log('\n📁 Files:');
    console.log(`   HTML:  ${HTML_FILE}`);
    console.log(`   Data:  ${DATA_FILE}`);
    console.log('='.repeat(60));
  }

  async cleanup() {
    if (this.tunnelProcess) {
      this.tunnelProcess.kill();
    }
    if (this.server) {
      this.server.close();
    }
  }
}

// Run if called directly
if (require.main === module) {
  const builder = new DailyBriefingBuilder();
  
  // Handle cleanup on exit
  process.on('SIGINT', async () => {
    console.log('\n\n🛑 Shutting down...');
    await builder.cleanup();
    process.exit(0);
  });
  
  builder.build().catch(async (error) => {
    console.error('Build failed:', error);
    await builder.cleanup();
    process.exit(1);
  });
}

module.exports = DailyBriefingBuilder;
