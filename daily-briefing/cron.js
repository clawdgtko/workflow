#!/usr/bin/env node
/**
 * Daily Briefing Cron Script
 * Exécuté quotidiennement à 9h pour générer et envoyer le briefing
 */
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const BRIEFING_DIR = '/home/gtko/.openclaw/workspace/daily-briefing';
const OUTPUT_DIR = path.join(BRIEFING_DIR, 'output');

async function sendTelegramMessage(message) {
  try {
    // Utilisation d'OpenClaw message tool via une commande externe
    // ou envoi direct via l'API Telegram si une clé est configurée
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    
    if (!token || !chatId) {
      console.log('⚠️  Telegram non configuré, message non envoyé:');
      console.log(message);
      return;
    }
    
    const axios = require('axios');
    await axios.post(`https://api.telegram.org/bot${token}/sendMessage`, {
      chat_id: chatId,
      text: message,
      parse_mode: 'HTML',
      disable_web_page_preview: true
    });
    console.log('✅ Message Telegram envoyé');
  } catch (error) {
    console.error('❌ Erreur envoi Telegram:', error.message);
  }
}

async function runDailyBriefing() {
  console.log('🌅 Daily Briefing - ' + new Date().toLocaleString('fr-FR'));
  console.log('='.repeat(60));
  
  try {
    // Exécuter le build
    process.chdir(BRIEFING_DIR);
    execSync('node build.js', { 
      stdio: 'inherit',
      timeout: 180000 
    });
    
    // Lire les résultats
    const resultsPath = path.join(OUTPUT_DIR, 'results.json');
    if (!fs.existsSync(resultsPath)) {
      throw new Error('Fichier results.json non trouvé');
    }
    
    const results = JSON.parse(fs.readFileSync(resultsPath, 'utf-8'));
    
    // Lire les données pour le récap
    const dataPath = path.join(OUTPUT_DIR, 'data.json');
    const articles = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
    
    // Générer le récap
    const recap = generateRecap(articles);
    
    // Message Telegram
    const message = `🌅 <b>Daily Briefing - ${new Date().toLocaleDateString('fr-FR')}</b>\n\n` +
      `📊 <b>${results.articleCount} articles</b> récupérés\n\n` +
      `${recap}\n\n` +
      `🔗 <a href="${results.tunnelUrl}">Voir le briefing complet</a>`;
    
    await sendTelegramMessage(message);
    
    console.log('\n✅ Daily Briefing terminé avec succès');
    
  } catch (error) {
    console.error('\n❌ Erreur:', error.message);
    await sendTelegramMessage(`❌ <b>Erreur Daily Briefing</b>\n\n${error.message}`);
    process.exit(1);
  }
}

function generateRecap(articles) {
  const categories = {};
  for (const article of articles) {
    if (!categories[article.category]) {
      categories[article.category] = [];
    }
    categories[article.category].push(article);
  }
  
  let recap = '';
  for (const [category, items] of Object.entries(categories)) {
    recap += `<b>${category}</b>\n`;
    for (const article of items.slice(0, 3)) {
      const summary = article.summary ? article.summary.substring(0, 80) + '...' : '';
      recap += `• <a href="${article.url}">${article.title.substring(0, 50)}</a>\n`;
    }
    recap += '\n';
  }
  
  return recap;
}

// Exécuter
runDailyBriefing();
