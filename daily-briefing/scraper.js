const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs').promises;
const path = require('path');

class NewsScraper {
  constructor() {
    this.articles = [];
    this.sources = {
      reddit: ['MachineLearning', 'artificial', 'programming', 'webdev', 'LocalLLaMA'],
      hackernews: 'https://news.ycombinator.com/',
      github: 'https://github.com/trending',
      techcrunch: 'https://techcrunch.com/category/artificial-intelligence/',
      verge: 'https://www.theverge.com/ai-artificial-intelligence',
      dailydev: 'https://api.daily.dev/graphql'
    };
  }

  async scrapeAll() {
    console.log('🚀 Démarrage du scraping...\n');
    
    await Promise.all([
      this.scrapeReddit(),
      this.scrapeHackerNews(),
      this.scrapeGitHub(),
      this.scrapeTechCrunch(),
      this.scrapeVerge(),
      this.scrapeDailyDev()
    ]);

    // Trier par score
    this.articles.sort((a, b) => (b.score || 0) - (a.score || 0));
    
    console.log(`\n✅ Total articles récupérés: ${this.articles.length}`);
    return this.articles;
  }

  async scrapeReddit() {
    try {
      console.log('📱 Scraping Reddit...');
      for (const subreddit of this.sources.reddit) {
        try {
          const response = await axios.get(`https://www.reddit.com/r/${subreddit}/hot.json?limit=5`, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (compatible; DailyBriefingBot/1.0)'
            },
            timeout: 10000
          });

          const posts = response.data?.data?.children || [];
          for (const post of posts.slice(0, 5)) {
            const data = post.data;
            if (!data || data.stickied) continue;

            const category = this.categorizeReddit(subreddit);
            
            // Créer un résumé descriptif en anglais (sera traduit après)
            let summary = 'Publication populaire sur Reddit';
            if (data.selftext && data.selftext.trim()) {
              summary = data.selftext.substring(0, 300);
              if (data.selftext.length > 300) summary += '...';
            } else if (data.url && !data.url.includes('reddit.com') && !data.url.includes('redd.it')) {
              summary = `Lien externe partagé sur Reddit avec ${data.ups} votes positifs et ${data.num_comments} commentaires`;
            } else if (data.url && data.url.includes('redd.it')) {
              summary = `Publication image avec ${data.ups} votes positifs et ${data.num_comments} commentaires`;
            }

            this.articles.push({
              title: data.title,
              url: data.url,
              source: `Reddit r/${subreddit}`,
              date: new Date(data.created_utc * 1000).toISOString(),
              score: data.ups,
              comments: data.num_comments,
              summary: summary,
              category: category,
              isHot: data.ups > 100
            });
          }
        } catch (e) {
          console.log(`  ⚠️  r/${subreddit}: ${e.message}`);
        }
      }
      console.log(`  ✓ Reddit: ${this.articles.filter(a => a.source.includes('Reddit')).length} articles`);
    } catch (error) {
      console.log('  ❌ Reddit failed:', error.message);
    }
  }

  categorizeReddit(subreddit) {
    const iaSubs = ['MachineLearning', 'artificial', 'LocalLLaMA'];
    const devSubs = ['programming', 'webdev'];
    
    if (iaSubs.includes(subreddit)) return '🤖 IA';
    if (devSubs.includes(subreddit)) return '💻 Dev';
    return '💻 Dev';
  }

  async scrapeHackerNews() {
    try {
      console.log('📰 Scraping Hacker News...');
      const response = await axios.get('https://hacker-news.firebaseio.com/v0/topstories.json', {
        timeout: 10000
      });
      
      const topIds = response.data.slice(0, 5);
      const beforeCount = this.articles.length;

      for (const id of topIds) {
        try {
          const itemResponse = await axios.get(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, {
            timeout: 5000
          });
          const item = itemResponse.data;
          
          if (item && item.title) {
            this.articles.push({
              title: item.title,
              url: item.url || `https://news.ycombinator.com/item?id=${id}`,
              source: 'Hacker News',
              date: new Date(item.time * 1000).toISOString(),
              score: item.score,
              comments: item.descendants || 0,
              summary: `Article tendance sur Hacker News avec ${item.score} points et ${item.descendants || 0} commentaires`,
              category: this.categorizeHN(item.title),
              isHot: item.score > 100
            });
          }
        } catch (e) {
          console.log(`  ⚠️ HN item ${id}: ${e.message}`);
        }
      }
      console.log(`  ✓ Hacker News: ${this.articles.length - beforeCount} articles`);
    } catch (error) {
      console.log('  ❌ HN failed:', error.message);
    }
  }

  categorizeHN(title) {
    const lower = title.toLowerCase();
    const iaKeywords = ['ai', 'llm', 'gpt', 'machine learning', 'neural', 'openai', 'anthropic', 'claude', 'model', 'training'];
    const devKeywords = ['code', 'programming', 'developer', 'software', 'api', 'framework', 'language', 'rust', 'go', 'python', 'javascript'];
    
    if (iaKeywords.some(k => lower.includes(k))) return '🤖 IA';
    if (devKeywords.some(k => lower.includes(k))) return '💻 Dev';
    return '🚀 Startup';
  }

  async scrapeGitHub() {
    try {
      console.log('🐙 Scraping GitHub Trending...');
      const response = await axios.get('https://github.com/trending?since=daily', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 10000
      });

      const $ = cheerio.load(response.data);
      const beforeCount = this.articles.length;

      $('article.Box-row').slice(0, 5).each((i, elem) => {
        try {
          const $elem = $(elem);
          const link = $elem.find('h2 a').attr('href');
          const name = link ? link.replace('/', '') : '';
          const description = $elem.find('p.col-9').text().trim() || 'Dépôt tendance sur GitHub';
          const starsText = $elem.find('[href$="stargazers"]').text().trim();
          const stars = this.parseStars(starsText);
          const language = $elem.find('[itemprop="programmingLanguage"]').text().trim() || 'Inconnu';

          this.articles.push({
            title: name,
            url: `https://github.com${link}`,
            source: 'GitHub Trending',
            date: new Date().toISOString(),
            score: stars,
            summary: `${description} (Langage: ${language})`,
            category: '🔧 Outils',
            isHot: stars > 100
          });
        } catch (e) {
          console.log(`  ⚠️ GitHub item: ${e.message}`);
        }
      });
      console.log(`  ✓ GitHub: ${this.articles.length - beforeCount} articles`);
    } catch (error) {
      console.log('  ❌ GitHub failed:', error.message);
    }
  }

  parseStars(text) {
    if (!text) return 0;
    const clean = text.replace(/,/g, '').replace('k', '000').replace('K', '000');
    const num = parseInt(clean, 10);
    return isNaN(num) ? 0 : num;
  }

  async scrapeTechCrunch() {
    try {
      console.log('💼 Scraping TechCrunch AI...');
      const response = await axios.get(this.sources.techcrunch, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 10000
      });

      const $ = cheerio.load(response.data);
      const beforeCount = this.articles.length;

      $('article').slice(0, 5).each((i, elem) => {
        try {
          const $elem = $(elem);
          const link = $elem.find('a').first().attr('href');
          const title = $elem.find('h2').text().trim() || $elem.find('h3').text().trim();
          const summary = $elem.find('p').first().text().trim().substring(0, 250);

          if (title && link) {
            this.articles.push({
              title: title,
              url: link.startsWith('http') ? link : `https://techcrunch.com${link}`,
              source: 'TechCrunch',
              date: new Date().toISOString(),
              score: 50,
              summary: summary || 'Actualités IA de TechCrunch',
              category: '🤖 IA',
              isHot: false
            });
          }
        } catch (e) {
          console.log(`  ⚠️ TechCrunch item: ${e.message}`);
        }
      });
      console.log(`  ✓ TechCrunch: ${this.articles.length - beforeCount} articles`);
    } catch (error) {
      console.log('  ❌ TechCrunch failed:', error.message);
    }
  }

  async scrapeVerge() {
    try {
      console.log('📱 Scraping The Verge AI...');
      const response = await axios.get(this.sources.verge, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 10000
      });

      const $ = cheerio.load(response.data);
      const beforeCount = this.articles.length;

      $('article, .duet--content--article').slice(0, 5).each((i, elem) => {
        try {
          const $elem = $(elem);
          const link = $elem.find('a[href*="/"]').first().attr('href');
          const title = $elem.find('h2').text().trim() || $elem.find('.font-bold').text().trim();
          const summary = $elem.find('p').first().text().trim().substring(0, 250);

          if (title && link) {
            this.articles.push({
              title: title,
              url: link.startsWith('http') ? link : `https://www.theverge.com${link}`,
              source: 'The Verge',
              date: new Date().toISOString(),
              score: 50,
              summary: summary || 'Actualités IA de The Verge',
              category: '🤖 IA',
              isHot: false
            });
          }
        } catch (e) {
          console.log(`  ⚠️ Verge item: ${e.message}`);
        }
      });

      if (this.articles.filter(a => a.source === 'The Verge').length === 0) {
        $('a[href*="/"]').each((i, elem) => {
          if (i >= 10) return false;
          const $elem = $(elem);
          const href = $elem.attr('href');
          const text = $elem.text().trim();
          
          if (text.length > 20 && text.length < 150 && href && href.includes('/')) {
            this.articles.push({
              title: text,
              url: href.startsWith('http') ? href : `https://www.theverge.com${href}`,
              source: 'The Verge',
              date: new Date().toISOString(),
              score: 50,
              summary: 'Actualités technologies et IA',
              category: '🤖 IA',
              isHot: false
            });
          }
        });
      }

      console.log(`  ✓ The Verge: ${this.articles.length - beforeCount} articles`);
    } catch (error) {
      console.log('  ❌ Verge failed:', error.message);
    }
  }

  async scrapeDailyDev() {
    try {
      console.log('⚡ Scraping Daily.dev...');
      const query = `
        query MostUpvotedFeed($first: Int) {
          page: mostUpvotedFeed(first: $first) {
            edges {
              node {
                id
                title
                url
                score
                source {
                  name
                }
                tags
              }
            }
          }
        }
      `;

      const response = await axios.post(this.sources.dailydev, {
        query: query,
        variables: { first: 5 }
      }, {
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (compatible; DailyBriefingBot/1.0)'
        },
        timeout: 10000
      });

      const beforeCount = this.articles.length;
      const edges = response.data?.data?.page?.edges || [];

      for (const edge of edges) {
        const node = edge.node;
        this.articles.push({
          title: node.title,
          url: node.url,
          source: `Daily.dev (${node.source?.name || 'Unknown'})`,
          date: new Date().toISOString(),
          score: node.score,
          summary: `Publication tendance avec ${node.score} votes positifs. Tags: ${(node.tags || []).join(', ')}`,
          category: this.categorizeDailyDev(node.tags),
          isHot: node.score > 100
        });
      }
      console.log(`  ✓ Daily.dev: ${this.articles.length - beforeCount} articles`);
    } catch (error) {
      console.log('  ❌ Daily.dev failed:', error.message);
      await this.scrapeDailyDevFallback();
    }
  }

  async scrapeDailyDevFallback() {
    try {
      console.log('  🔄 Trying Daily.dev fallback...');
      const response = await axios.get('https://app.daily.dev/', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 10000
      });

      const $ = cheerio.load(response.data);
      const beforeCount = this.articles.length;

      $('article, [data-testid="post-item"]').slice(0, 5).each((i, elem) => {
        try {
          const $elem = $(elem);
          const link = $elem.find('a').attr('href');
          const title = $elem.find('h3, h2, .title').text().trim();

          if (title && link) {
            this.articles.push({
              title: title,
              url: link.startsWith('http') ? link : `https://app.daily.dev${link}`,
              source: 'Daily.dev',
              date: new Date().toISOString(),
              score: 50,
              summary: 'Actualités développeurs tendance',
              category: '💻 Dev',
              isHot: false
            });
          }
        } catch (e) {
          console.log(`  ⚠️ Daily.dev item: ${e.message}`);
        }
      });
      console.log(`  ✓ Daily.dev fallback: ${this.articles.length - beforeCount} articles`);
    } catch (error) {
      console.log('  ❌ Daily.dev fallback failed:', error.message);
    }
  }

  categorizeDailyDev(tags) {
    if (!tags || tags.length === 0) return '💻 Dev';
    
    const iaTags = ['ai', 'machinelearning', 'llm', 'openai', 'gpt', 'neural'];
    const devTags = ['javascript', 'python', 'rust', 'go', 'webdev', 'programming'];
    
    const tagStr = tags.join(',').toLowerCase();
    if (iaTags.some(t => tagStr.includes(t))) return '🤖 IA';
    if (devTags.some(t => tagStr.includes(t))) return '💻 Dev';
    return '💻 Dev';
  }

  async saveData(dataPath) {
    await fs.writeFile(dataPath, JSON.stringify(this.articles, null, 2));
    console.log(`\n💾 Données sauvegardées: ${dataPath}`);
  }

  getByCategory() {
    const categories = {};
    for (const article of this.articles) {
      if (!categories[article.category]) {
        categories[article.category] = [];
      }
      categories[article.category].push(article);
    }
    return categories;
  }

  generateSummary() {
    const categories = this.getByCategory();
    let summary = '';
    
    for (const [category, articles] of Object.entries(categories)) {
      summary += `\n${category}\n`;
      for (const article of articles.slice(0, 5)) {
        summary += `• ${article.title} - ${article.source} | ${article.summary.substring(0, 100)}... | ${article.url}\n`;
      }
    }
    
    return summary;
  }
}

module.exports = NewsScraper;

// Run if called directly
if (require.main === module) {
  const scraper = new NewsScraper();
  scraper.scrapeAll().then(async () => {
    await scraper.saveData('./data.json');
    console.log('\n📋 Résumé:');
    console.log(scraper.generateSummary());
  }).catch(console.error);
}
