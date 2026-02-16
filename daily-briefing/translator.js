/**
 * Module de traduction pour Daily Briefing
 * Utilise MyMemory API (gratuit, 5000 caractères/jour) avec fallback
 */
const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

class ArticleTranslator {
  constructor() {
    this.cache = new Map();
    this.apiUrl = 'https://api.mymemory.translated.net/get';
    this.email = process.env.MYMEMORY_EMAIL || ''; // Optionnel mais augmente la limite
  }

  async translate(text, from = 'en', to = 'fr') {
    if (!text || text.trim().length === 0) return text;
    if (text.length > 500) text = text.substring(0, 500); // Limite MyMemory
    
    // Vérifier le cache
    const cacheKey = `${text}_${to}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const params = {
        q: text,
        langpair: `${from}|${to}`
      };
      if (this.email) params.de = this.email;

      const response = await axios.get(this.apiUrl, { 
        params,
        timeout: 10000 
      });

      if (response.data && response.data.responseData && response.data.responseData.translatedText) {
        const translated = response.data.responseData.translatedText;
        // Vérifier si la traduction n'est pas la même que l'original (rate limit atteint)
        if (translated !== text || !response.data.responseStatus || response.data.responseStatus === 200) {
          this.cache.set(cacheKey, translated);
          return translated;
        }
      }
      
      throw new Error('Translation failed or rate limited');
    } catch (error) {
      // Fallback: retourner le texte original avec indication
      return text;
    }
  }

  async translateArticle(article) {
    const titleTranslated = await this.translate(article.title);
    const summaryTranslated = await this.translate(article.summary);
    
    return {
      ...article,
      title: titleTranslated,
      summary: summaryTranslated,
      titleOriginal: article.title,
      summaryOriginal: article.summary,
      isTranslated: titleTranslated !== article.title
    };
  }

  async translateArticles(articles, maxArticles = 20) {
    console.log(`\n🌍 Traduction de ${Math.min(articles.length, maxArticles)} articles...`);
    
    const translated = [];
    const toTranslate = articles.slice(0, maxArticles);
    
    for (let i = 0; i < toTranslate.length; i++) {
      process.stdout.write(`  Traduction ${i + 1}/${toTranslate.length}...\r`);
      
      try {
        const translatedArticle = await this.translateArticle(toTranslate[i]);
        translated.push(translatedArticle);
        
        // Délai pour respecter le rate limit
        await new Promise(resolve => setTimeout(resolve, 300));
      } catch (e) {
        // En cas d'échec, garder l'article original
        translated.push(toTranslate[i]);
      }
    }
    
    // Ajouter les articles restants sans traduction
    if (articles.length > maxArticles) {
      translated.push(...articles.slice(maxArticles));
    }
    
    const translatedCount = translated.filter(a => a.isTranslated).length;
    console.log(`\n  ✓ ${translatedCount} articles traduits`);
    
    return translated;
  }
}

// Si exécuté directement
async function main() {
  const dataPath = path.join(__dirname, 'output', 'data.json');
  
  try {
    const data = await fs.readFile(dataPath, 'utf-8');
    const articles = JSON.parse(data);
    
    const translator = new ArticleTranslator();
    const translated = await translator.translateArticles(articles, 20);
    
    await fs.writeFile(dataPath, JSON.stringify(translated, null, 2));
    console.log('\n✅ Articles traduits et sauvegardés!');
  } catch (error) {
    console.error('Erreur:', error.message);
  }
}

if (require.main === module) {
  main();
}

module.exports = ArticleTranslator;
